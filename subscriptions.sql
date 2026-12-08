-- =====================================================================
-- TapNext: SUBSCRIPTIONS ONLY  (run ONCE, after all your older .sql files)
-- Supabase dashboard > SQL Editor > New query > paste > Run
--
-- What changes:
--  * Creating an account is FREE (no Activation Code needed any more).
--  * Linking an NFC card is FREE (the code in the parcel just links the card).
--  * Money is only for the monthly plan: Student or Professional.
--  * People pay on subscribe.html and send their reference number there.
--    You approve it with ONE line and their plan turns on.
-- =====================================================================

-- 0. Make sure everything this file needs exists (safe to run even if
--    plans.sql / subscription.sql / flow.sql were never run)
alter table public.cards add column if not exists paid_until timestamptz;

alter table public.profiles drop constraint if exists profiles_type_check;
update public.profiles set type = 'student' where type = 'personal';
alter table public.profiles add constraint profiles_type_check
  check (type in ('student', 'professional')) not valid;   -- not valid: old rows are left alone

create table if not exists public.subscriptions (
  owner_id    uuid not null references auth.users(id) on delete cascade,
  plan        text not null,
  paid_until  timestamptz,
  primary key (owner_id, plan)
);
alter table public.subscriptions enable row level security;
drop policy if exists "owners read own subscriptions" on public.subscriptions;
create policy "owners read own subscriptions"
  on public.subscriptions for select to authenticated using (owner_id = auth.uid());
revoke insert, update, delete on public.subscriptions from anon, authenticated;

-- 1. Sign-up no longer needs a paid code
drop trigger if exists require_paid_code on auth.users;
drop trigger if exists claim_code_after_signup on auth.users;

-- 2. One subscription row per account per plan (Student AND Professional)
alter table public.subscriptions drop constraint if exists subscriptions_plan_check;
alter table public.subscriptions add constraint subscriptions_plan_check
  check (plan in ('student', 'professional'));

-- Keep everyone who already paid: copy the old per-card Student time over
insert into public.subscriptions (owner_id, plan, paid_until)
select owner_id, 'student', max(paid_until)
  from public.cards
 where owner_id is not null and paid_until is not null
 group by owner_id
on conflict (owner_id, plan) do update
  set paid_until = greatest(public.subscriptions.paid_until, excluded.paid_until);

-- 3. A profile is public only while ITS plan is active
create or replace function public.owner_can_show(p_owner uuid, p_type text)
returns boolean
language sql stable security definer set search_path = public
as $$
  select exists (
    select 1 from public.subscriptions
     where owner_id = p_owner and plan = p_type and paid_until > now())
$$;
revoke all on function public.owner_can_show(uuid, text) from public;
grant execute on function public.owner_can_show(uuid, text) to anon, authenticated;


-- 3b. Public sees a published profile only while its plan is active; card taps follow the same rule
drop policy if exists "published profiles are public" on public.profiles;
create policy "published profiles are public"
  on public.profiles for select to anon, authenticated
  using (published and public.owner_can_show(owner_id, type));

create or replace function public.resolve_card(p_public_id text)
returns text
language sql stable security definer set search_path = public
as $$
  select p.slug from public.cards c join public.profiles p on p.id = c.profile_id
   where c.public_id = p_public_id and p.published and public.owner_can_show(p.owner_id, p.type)
$$;

create or replace function public.card_status(p_public_id text)
returns text
language plpgsql stable security definer set search_path = public
as $$
declare c public.cards%rowtype; s text; pub boolean; t text; o uuid;
begin
  select * into c from public.cards where public_id = p_public_id;
  if not found then return 'unknown'; end if;
  if c.owner_id is null then return 'unclaimed'; end if;
  select p.slug, p.published, p.type, p.owner_id into s, pub, t, o from public.profiles p where p.id = c.profile_id;
  if s is null or not coalesce(pub, false) then return 'empty'; end if;
  if not public.owner_can_show(o, t) then return 'inactive'; end if;
  return 'ok:' || s;
end;
$$;
revoke all on function public.resolve_card(text) from public;
revoke all on function public.card_status(text) from public;
grant execute on function public.resolve_card(text) to anon, authenticated;
grant execute on function public.card_status(text) to anon, authenticated;

-- 4. Anyone signed in can build either profile (visibility is what costs money)
drop policy if exists "owners create own profiles" on public.profiles;
create policy "owners create own profiles"
  on public.profiles for insert to authenticated
  with check (owner_id = auth.uid() and type in ('student', 'professional'));

drop policy if exists "owners update own profiles" on public.profiles;
create policy "owners update own profiles"
  on public.profiles for update to authenticated
  using (owner_id = auth.uid())
  with check (owner_id = auth.uid() and type in ('student', 'professional'));

-- 5. Linking a card is free: no payment, no plan check
create or replace function public.claim_card(p_user uuid, p_code text)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare c public.cards%rowtype;
begin
  select * into c from public.cards where activation_code = upper(trim(p_code)) for update;
  if not found or c.owner_id is not null then
    raise exception 'Invalid or already used code';
  end if;
  update public.cards set owner_id = p_user, activated_at = now() where id = c.id;
  return c.public_id;
end;
$$;
revoke all on function public.claim_card(uuid, text) from public, anon, authenticated;
-- activate_card: signed-in user links a card with the code from the parcel (free)
create or replace function public.activate_card(p_code text)
returns text
language plpgsql security definer set search_path = public
as $$
begin
  if auth.uid() is null then raise exception 'Please sign in first'; end if;
  return public.claim_card(auth.uid(), p_code);
end;
$$;
revoke all on function public.activate_card(text) from public;
grant execute on function public.activate_card(text) to authenticated;

-- 6. Subscription requests: what people send after paying
create table if not exists public.subscription_requests (
  id            uuid primary key default gen_random_uuid(),
  owner_id      uuid not null default auth.uid() references auth.users(id) on delete cascade,
  plan          text not null check (plan in ('student', 'professional')),
  term          text not null default '1m' check (term in ('1m', '3m', '12m')),
  amount        int  check (amount is null or amount between 0 and 100000),
  payer_name    text check (payer_name is null or char_length(payer_name) between 2 and 80),
  reference_no  text not null unique check (char_length(reference_no) between 4 and 40),
  status        text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  created_at    timestamptz not null default now()
);
alter table public.subscription_requests add column if not exists term text not null default '1m' check (term in ('1m', '3m', '12m'));
alter table public.subscription_requests add column if not exists amount int check (amount is null or amount between 0 and 100000);
alter table public.subscription_requests enable row level security;

revoke all on public.subscription_requests from anon, authenticated;
grant select on public.subscription_requests to authenticated;
grant insert (plan, term, amount, payer_name, reference_no) on public.subscription_requests to authenticated;

drop policy if exists "read own requests" on public.subscription_requests;
create policy "read own requests" on public.subscription_requests
  for select to authenticated using (owner_id = auth.uid());
drop policy if exists "send own request" on public.subscription_requests;
create policy "send own request" on public.subscription_requests
  for insert to authenticated with check (owner_id = auth.uid() and status = 'pending');

-- 7. YOUR TOOLS (SQL Editor only)
create or replace function public.admin_approve_sub(p_reference text, p_days int default null)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare r public.subscription_requests%rowtype; v_email text; v_until timestamptz; v_days int;
begin
  select * into r from public.subscription_requests
   where reference_no = trim(p_reference) and status = 'pending' for update;
  if not found then raise exception 'No pending request with that reference number'; end if;

  -- days come from the term they paid for (1 month / 3 months / 1 year) unless you override
  v_days := coalesce(p_days, case r.term when '3m' then 90 when '12m' then 365 else 30 end);

  insert into public.subscriptions (owner_id, plan, paid_until)
  values (r.owner_id, r.plan, now() + make_interval(days => v_days))
  on conflict (owner_id, plan) do update
    set paid_until = greatest(coalesce(public.subscriptions.paid_until, now()), now())
                     + make_interval(days => v_days)
  returning paid_until into v_until;

  update public.subscription_requests set status = 'approved' where id = r.id;
  select email into v_email from auth.users where id = r.owner_id;
  return r.plan || ' (' || r.term || ', P' || coalesce(r.amount::text, '?') || ') active for ' || v_email || ' until ' || to_char(v_until, 'YYYY-MM-DD');
end;
$$;

create or replace function public.admin_reject_sub(p_reference text)
returns text
language sql
security definer
set search_path = public
as $$
  update public.subscription_requests set status = 'rejected'
   where reference_no = trim(p_reference) and status = 'pending'
  returning 'Rejected ' || reference_no
$$;

revoke all on function public.admin_approve_sub(text, int) from public, anon, authenticated;
revoke all on function public.admin_reject_sub(text) from public, anon, authenticated;

-- =====================================================================
-- YOUR ROUTINE
-- 1) New payments:  select r.created_at, u.email, r.plan, r.term, r.amount, r.payer_name, r.reference_no
--                     from subscription_requests r join auth.users u on u.id = r.owner_id
--                    where r.status = 'pending' order by r.created_at;
-- 2) Check the reference number in your GCash / MariBank history.
-- 3) Approve (adds 30 / 90 / 365 days by itself):  select admin_approve_sub('REFERENCE-NUMBER');
-- 4) Fake one:      select admin_reject_sub('REFERENCE-NUMBER');
--
-- You can now delete: send-code.ts, send-verify.ts, email-codes.sql, verify-email.sql
-- and the old payment_requests table is no longer used.
-- =====================================================================

-- =====================================================================
-- TapNext: PAY FIRST, then create ONE account with an Activation Code
-- Run ONCE, after schema.sql, subscription.sql, flow.sql, features.sql, plans.sql
-- Supabase dashboard > SQL Editor > New query > paste > Run
-- This REPLACES the free-month activate_card from features.sql.
-- =====================================================================

-- 1. Each card/code knows its plan and how many days were paid for.
--    paid_days = 0 means NOT PAID: nobody can create an account with it.
alter table public.cards add column if not exists plan text not null default 'student'
  check (plan in ('student', 'professional'));
alter table public.cards add column if not exists paid_days int not null default 0
  check (paid_days >= 0);

-- 2. Internal: attach a paid code to a user (not callable from the website)
create or replace function public.claim_card(p_user uuid, p_code text)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  c public.cards%rowtype;
begin
  select * into c from public.cards where activation_code = upper(trim(p_code)) for update;
  if not found or c.owner_id is not null then
    raise exception 'Invalid or already used code';
  end if;
  if c.paid_days <= 0 then
    raise exception 'This code has not been paid yet';
  end if;
  -- Student and Professional stay separate: one plan per account
  if exists (select 1 from public.cards where owner_id = p_user and plan <> c.plan) then
    raise exception 'This account uses a different plan. Use a % code.',
      (select plan from public.cards where owner_id = p_user limit 1);
  end if;

  if c.plan = 'professional' then
    update public.cards set owner_id = p_user, activated_at = now() where id = c.id;
    insert into public.subscriptions (owner_id, plan, paid_until)
    values (p_user, 'professional', now() + make_interval(days => c.paid_days))
    on conflict (owner_id, plan) do update
      set paid_until = greatest(coalesce(public.subscriptions.paid_until, now()), now())
                       + make_interval(days => c.paid_days);
  else
    update public.cards
       set owner_id = p_user, activated_at = now(),
           paid_until = now() + make_interval(days => c.paid_days)
     where id = c.id;
  end if;
  return c.public_id;
end;
$$;
revoke all on function public.claim_card(uuid, text) from public, anon, authenticated;

-- 3. Signed-in users can add another paid code of THEIR plan
create or replace function public.activate_card(p_code text)
returns text
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null then
    raise exception 'Please sign in first';
  end if;
  return public.claim_card(auth.uid(), p_code);
end;
$$;
revoke all on function public.activate_card(text) from public;
grant execute on function public.activate_card(text) to authenticated;

-- 4. THE GATE: no account can be created without a valid, PAID, unused code.
--    The website sends the code in the sign-up data; this runs on the server,
--    so it cannot be skipped by calling Supabase directly.
create or replace function public.require_paid_code()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_code text := upper(trim(coalesce(new.raw_user_meta_data->>'activation_code', '')));
  v_plan text := coalesce(new.raw_user_meta_data->>'plan', '');
  c public.cards%rowtype;
begin
  select * into c from public.cards where activation_code = v_code;
  if v_code = '' or not found or c.owner_id is not null or c.paid_days <= 0 then
    raise exception 'Invalid, unpaid or already used code';
  end if;
  if v_plan <> '' and v_plan <> c.plan then
    raise exception 'This is a % code', c.plan;
  end if;
  return new;
end;
$$;

create or replace function public.claim_code_after_signup()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  perform public.claim_card(new.id, new.raw_user_meta_data->>'activation_code');
  return new;
end;
$$;

drop trigger if exists require_paid_code on auth.users;
create trigger require_paid_code before insert on auth.users
  for each row execute function public.require_paid_code();
drop trigger if exists claim_code_after_signup on auth.users;
create trigger claim_code_after_signup after insert on auth.users
  for each row execute function public.claim_code_after_signup();

-- 5. Profiles must match the account's plan (student account -> student profile only)
drop policy if exists "owners create own profiles" on public.profiles;
create policy "owners create own profiles"
  on public.profiles for insert to authenticated
  with check (owner_id = auth.uid()
    and exists (select 1 from public.cards c where c.owner_id = auth.uid() and c.plan = type));

drop policy if exists "owners update own profiles" on public.profiles;
create policy "owners update own profiles"
  on public.profiles for update to authenticated
  using (owner_id = auth.uid())
  with check (owner_id = auth.uid()
    and exists (select 1 from public.cards c where c.owner_id = auth.uid() and c.plan = type));

-- 6. YOUR TOOLS (run from the SQL Editor only; the website cannot call these)
-- Make a card + code. p_days = days they paid for. Use 0 to prepare UNPAID cards.
create or replace function public.admin_new_code(
  p_plan text, p_days int default 30, p_count int default 1, p_color text default 'black')
returns table (public_id text, activation_code text, plan text, paid_days int)
language sql
security definer
set search_path = public
as $$
  insert into public.cards (public_id, activation_code, color, plan, paid_days)
  select substr(replace(gen_random_uuid()::text, '-', ''), 1, 8),
         'TN-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 4)) || '-' ||
                  upper(substr(replace(gen_random_uuid()::text, '-', ''), 5, 4)),
         p_color, p_plan, p_days
  from generate_series(1, p_count)
  returning cards.public_id, cards.activation_code, cards.plan, cards.paid_days
$$;

-- Record a payment. Unused code -> marks it paid. Already used -> renews that account.
create or replace function public.admin_pay(p_code text, p_days int default 30)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  c public.cards%rowtype;
begin
  select * into c from public.cards where activation_code = upper(trim(p_code));
  if not found then raise exception 'No such code'; end if;
  if c.owner_id is null then
    update public.cards set paid_days = p_days where id = c.id;
    return 'Marked paid: ' || p_days || ' days. Send the code to the customer.';
  end if;
  if c.plan = 'professional' then
    insert into public.subscriptions (owner_id, plan, paid_until)
    values (c.owner_id, 'professional', now() + make_interval(days => p_days))
    on conflict (owner_id, plan) do update
      set paid_until = greatest(coalesce(public.subscriptions.paid_until, now()), now())
                       + make_interval(days => p_days);
  else
    update public.cards
       set paid_until = greatest(coalesce(paid_until, now()), now()) + make_interval(days => p_days)
     where id = c.id;
  end if;
  return 'Renewed: +' || p_days || ' days';
end;
$$;

revoke all on function public.admin_new_code(text, int, int, text) from public, anon, authenticated;
revoke all on function public.admin_pay(text, int) from public, anon, authenticated;

-- =====================================================================
-- HOW YOU USE IT (copy one line, change the values, Run)
-- =====================================================================
-- New PAID Student code (30 days):     select * from admin_new_code('student', 30);
-- New PAID Professional code:          select * from admin_new_code('professional', 30);
-- 50 unpaid cards for the parcels:     select * from admin_new_code('student', 0, 50);
-- Customer paid for an unused code:    select admin_pay('TN-XXXX-XXXX', 30);
-- Monthly renewal (same line):         select admin_pay('TN-XXXX-XXXX', 30);
-- See everything:                      select activation_code, plan, paid_days, owner_id is not null as used from cards order by created_at desc;
-- Note: users added by hand in Authentication > Users have no code and will be refused.
--       To add yourself, temporarily run: alter table auth.users disable trigger require_paid_code;
--       then re-enable it with: alter table auth.users enable trigger require_paid_code;

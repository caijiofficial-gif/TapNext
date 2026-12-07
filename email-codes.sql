-- =====================================================================
-- TapNext: email the Activation Code automatically when you approve a payment
-- Run ONCE, after payments.sql.  Also needs the send-code function (see send-code.ts).
-- =====================================================================

-- 1. Payment requests must have an email address, and remember the code we issued
alter table public.payment_requests
  add constraint payment_requests_contact_email
  check (contact ~* '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$') not valid;   -- applies to NEW requests
alter table public.payment_requests add column if not exists code text;

-- 2. A code can be reserved for the email that paid for it
alter table public.cards add column if not exists reserved_email text;

-- 3. claim_card now also checks the reserved email (replaces the one in paid-first.sql)
create or replace function public.claim_card(p_user uuid, p_code text)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  c public.cards%rowtype;
  v_email text;
begin
  select * into c from public.cards where activation_code = upper(trim(p_code)) for update;
  if not found or c.owner_id is not null then
    raise exception 'Invalid or already used code';
  end if;
  if c.paid_days <= 0 then
    raise exception 'This code has not been paid yet';
  end if;
  select lower(email) into v_email from auth.users where id = p_user;
  if c.reserved_email is not null and c.reserved_email <> v_email then
    raise exception 'This code was issued to a different email';
  end if;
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

-- 4. Approve: make the code, reserve it for that email, mark approved (this triggers the email)
create or replace function public.admin_approve(p_reference text, p_days int default 30)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  r public.payment_requests%rowtype;
  v_code text;
begin
  select * into r from public.payment_requests
   where reference_no = trim(p_reference) and status = 'pending' for update;
  if not found then raise exception 'No pending request with that reference number'; end if;
  select a.activation_code into v_code from public.admin_new_code(r.plan, p_days) a;
  update public.cards set reserved_email = lower(r.contact) where activation_code = v_code;
  update public.payment_requests set status = 'approved', code = v_code where id = r.id;
  return 'Approved. Code ' || v_code || ' (' || r.plan || ') is being emailed to ' || r.contact
         || '. If it does not arrive, send it by hand.';
end;
$$;
revoke all on function public.admin_approve(text, int) from public, anon, authenticated;

-- 5. Private settings (the secret that lets the database call your email function)
create table if not exists public.private_settings (key text primary key, value text not null);
alter table public.private_settings enable row level security;
revoke all on public.private_settings from anon, authenticated;

-- 6. When a request becomes 'approved', call the send-code function
create extension if not exists pg_net with schema extensions;

create or replace function public.send_code_email()
returns trigger
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_secret text;
begin
  if new.status = 'approved' and old.status is distinct from 'approved' and new.code is not null then
    select value into v_secret from public.private_settings where key = 'send_secret';
    perform net.http_post(
      url     := 'https://jplmkmvvdcfsvtqblghr.supabase.co/functions/v1/send-code',
      headers := jsonb_build_object('Content-Type', 'application/json', 'x-send-secret', coalesce(v_secret, '')),
      body    := jsonb_build_object('email', new.contact, 'code', new.code, 'plan', new.plan, 'name', new.full_name)
    );
  end if;
  return new;
end;
$$;

drop trigger if exists send_code_email on public.payment_requests;
create trigger send_code_email after update of status on public.payment_requests
  for each row execute function public.send_code_email();

-- =====================================================================
-- ONE-TIME SETUP (do after running this file)
-- a) Pick a long random password and save it for the database (replace the text):
--      insert into public.private_settings (key, value) values ('send_secret', 'PUT-A-LONG-RANDOM-TEXT-HERE')
--      on conflict (key) do update set value = excluded.value;
-- b) Create the send-code function and its secrets (steps are in the chat).
-- YOUR ROUTINE: select admin_approve('REFERENCE-NUMBER', 30);   -- the customer gets the email
-- =====================================================================

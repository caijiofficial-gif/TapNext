-- =====================================================================
-- TapNext: payment requests (run ONCE, after paid-first.sql)
-- Customers pay by GCash/MariBank, then send their details on the Activate page.
-- You verify the payment, run ONE line, and send them their code.
-- =====================================================================
create table if not exists public.payment_requests (
  id            uuid primary key default gen_random_uuid(),
  plan          text not null check (plan in ('student', 'professional')),
  full_name     text not null check (char_length(full_name) between 2 and 80),
  contact       text not null check (char_length(contact) between 5 and 120),   -- email or mobile
  reference_no  text not null unique check (char_length(reference_no) between 4 and 40),
  status        text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  created_at    timestamptz not null default now()
);

alter table public.payment_requests enable row level security;

-- Anyone can SEND a request. Nobody can read, change or delete them from the website.
revoke all on public.payment_requests from anon, authenticated;
grant insert (plan, full_name, contact, reference_no) on public.payment_requests to anon, authenticated;
drop policy if exists "anyone can submit a payment request" on public.payment_requests;
create policy "anyone can submit a payment request"
  on public.payment_requests for insert to anon, authenticated
  with check (status = 'pending');

-- Approve a request: makes a paid code for that plan and tells you who to send it to.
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
  update public.payment_requests set status = 'approved' where id = r.id;
  return 'Send code ' || v_code || ' (' || r.plan || ') to ' || r.contact || ' [' || r.full_name || ']';
end;
$$;
revoke all on function public.admin_approve(text, int) from public, anon, authenticated;

-- =====================================================================
-- YOUR ROUTINE
-- 1) See new payments:   select created_at, plan, full_name, contact, reference_no from payment_requests where status = 'pending' order by created_at;
-- 2) Check the reference number in your GCash / MariBank history.
-- 3) Approve it:          select admin_approve('REFERENCE-NUMBER', 30);
--    It returns the code and who to send it to. Send it by email, SMS or Messenger.
-- 4) Reject a fake one:   update payment_requests set status = 'rejected' where reference_no = 'REFERENCE-NUMBER';
-- =====================================================================

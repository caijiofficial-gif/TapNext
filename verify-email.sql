-- =====================================================================
-- TapNext: Gmail verification for "I already paid"  (run ONCE)
-- Supabase dashboard > SQL Editor > New query > paste > Run
-- Run it BEFORE you deploy the new activate.html / activate.js.
-- =====================================================================

-- 1. Where the codes live. RLS is ON with NO policies, so browsers can
--    never read or write this table. Only the functions below and the
--    send-verify edge function (service role) can touch it.
create table if not exists public.email_verifications (
  email        text primary key,
  code_hash    text not null,
  attempts     int  not null default 0,
  expires_at   timestamptz not null,
  verified_at  timestamptz,
  created_at   timestamptz not null default now()
);
alter table public.email_verifications enable row level security;

-- 2. Check a code (5 tries, 10 minute expiry is set by the edge function).
create or replace function public.verify_email_code(p_email text, p_code text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  r       public.email_verifications;
  v_email text := lower(trim(p_email));
  v_hash  text;
begin
  select * into r from public.email_verifications where email = v_email for update;
  if not found then
    return jsonb_build_object('ok', false, 'reason', 'none');
  end if;
  if r.expires_at < now() then
    return jsonb_build_object('ok', false, 'reason', 'expired');
  end if;
  if r.attempts >= 5 then
    return jsonb_build_object('ok', false, 'reason', 'locked');
  end if;

  update public.email_verifications set attempts = attempts + 1 where email = v_email;

  v_hash := encode(sha256(convert_to(v_email || ':' || trim(p_code), 'UTF8')), 'hex');
  if v_hash = r.code_hash then
    update public.email_verifications set verified_at = now() where email = v_email;
    return jsonb_build_object('ok', true);
  end if;
  return jsonb_build_object('ok', false, 'reason', 'wrong', 'left', 5 - (r.attempts + 1));
end;
$$;

revoke all on function public.verify_email_code(text, text) from public;
grant execute on function public.verify_email_code(text, text) to anon, authenticated;

-- 3. Make the database itself refuse payment requests from unverified emails
--    (so nobody can skip the button by calling the API directly).
--    Inserts made from the SQL Editor / service role are NOT blocked.
alter table public.payment_requests
  add column if not exists email_verified_at timestamptz;

create or replace function public.require_verified_email()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v timestamptz;
begin
  if coalesce(auth.role(), '') not in ('anon', 'authenticated') then
    return new;                                   -- you, in the dashboard
  end if;

  select verified_at into v
    from public.email_verifications
   where email = lower(trim(new.contact));

  if v is null or v < now() - interval '30 minutes' then
    raise exception 'email_not_verified';
  end if;

  new.email_verified_at := v;
  return new;
end;
$$;

drop trigger if exists payment_requests_require_verified on public.payment_requests;
create trigger payment_requests_require_verified
  before insert on public.payment_requests
  for each row execute function public.require_verified_email();

-- Handy: see which requests have a confirmed email
-- select created_at, full_name, contact, reference_no, email_verified_at
--   from public.payment_requests order by created_at desc;

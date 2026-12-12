-- TapNext automatic payments. Run ONCE in Supabase > SQL Editor.
-- Run migrate-student-to-personal.sql FIRST (plans are named 'personal' and 'professional').

-- Allow the new plan names
alter table public.subscriptions drop constraint if exists subscriptions_plan_check;
alter table public.subscriptions add constraint subscriptions_plan_check check (plan in ('personal','professional'));
alter table public.profiles drop constraint if exists profiles_type_check;
alter table public.profiles add constraint profiles_type_check check (type in ('personal','professional'));

-- One row per checkout. Customers can read their own; only the edge functions write.
create table if not exists public.payments (
  id           uuid primary key default gen_random_uuid(),
  owner_id     uuid not null references auth.users(id) on delete cascade,
  plan         text not null check (plan in ('personal','professional')),
  term         text not null check (term in ('1m','3m','12m')),
  amount       int  not null,
  checkout_id  text not null unique,
  status       text not null default 'pending' check (status in ('pending','paid')),
  created_at   timestamptz not null default now(),
  paid_at      timestamptz
);
alter table public.payments enable row level security;
revoke all on public.payments from anon, authenticated;
grant select on public.payments to authenticated;
drop policy if exists "read own payments" on public.payments;
create policy "read own payments" on public.payments for select to authenticated using (owner_id = auth.uid());

-- Turns the plan on. Safe to call twice for the same payment (PayMongo may resend).
create or replace function public.apply_payment(p_checkout text)
returns text language plpgsql security definer set search_path = public
as $$
declare r public.payments%rowtype; v_days int; v_until timestamptz;
begin
  select * into r from public.payments where checkout_id = p_checkout for update;
  if not found then raise exception 'Unknown checkout'; end if;
  if r.status = 'paid' then return 'already applied'; end if;
  v_days := case r.term when '3m' then 90 when '12m' then 365 else 30 end;
  insert into public.subscriptions (owner_id, plan, paid_until)
  values (r.owner_id, r.plan, now() + make_interval(days => v_days))
  on conflict (owner_id, plan) do update
    set paid_until = greatest(coalesce(public.subscriptions.paid_until, now()), now()) + make_interval(days => v_days)
  returning paid_until into v_until;
  update public.payments set status = 'paid', paid_at = now() where id = r.id;
  return r.plan || ' active until ' || to_char(v_until, 'YYYY-MM-DD');
end;
$$;
revoke all on function public.apply_payment(text) from public, anon, authenticated;
grant execute on function public.apply_payment(text) to service_role;

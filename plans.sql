-- =====================================================================
-- TapNext: 2 profile types (Student, Professional) + separate Professional plan
-- Run ONCE, after schema.sql, subscription.sql, flow.sql, features.sql
-- Supabase dashboard > SQL Editor > New query > paste > Run
-- NOTE: old 'gamer' and 'athletic' profiles are deleted; 'personal' becomes 'student'.
-- =====================================================================

-- 1. Profile types
alter table public.profiles drop constraint if exists profiles_type_check;
delete from public.profiles where type in ('gamer', 'athletic');
update public.profiles set type = 'student' where type = 'personal';
alter table public.profiles add constraint profiles_type_check check (type in ('student', 'professional'));

-- 2. Separate subscription for the Professional plan (one row per owner per plan)
create table if not exists public.subscriptions (
  owner_id    uuid not null references auth.users(id) on delete cascade,
  plan        text not null check (plan in ('professional')),
  paid_until  timestamptz,
  primary key (owner_id, plan)
);
alter table public.subscriptions enable row level security;
drop policy if exists "owners read own subscriptions" on public.subscriptions;
create policy "owners read own subscriptions"
  on public.subscriptions for select to authenticated
  using (owner_id = auth.uid());
revoke insert, update, delete on public.subscriptions from anon, authenticated;

-- 3. Is this owner allowed to show a profile of this type publicly?
--    student      -> the card's P5/month plan (cards.paid_until)
--    professional -> the separate Professional plan (subscriptions.paid_until)
create or replace function public.owner_can_show(p_owner uuid, p_type text)
returns boolean
language sql stable security definer set search_path = public
as $$
  select case p_type
    when 'professional' then exists (
      select 1 from public.subscriptions
       where owner_id = p_owner and plan = 'professional' and paid_until > now())
    else public.owner_is_active(p_owner)
  end
$$;
revoke all on function public.owner_can_show(uuid, text) from public;
grant execute on function public.owner_can_show(uuid, text) to anon, authenticated;

-- 4. Public can see a published profile only while ITS plan is active
drop policy if exists "published profiles are public" on public.profiles;
create policy "published profiles are public"
  on public.profiles for select to anon, authenticated
  using (published and public.owner_can_show(owner_id, type));

-- 5. Tapping a card follows the same rule
create or replace function public.resolve_card(p_public_id text)
returns text
language sql stable security definer set search_path = public
as $$
  select p.slug
    from public.cards c
    join public.profiles p on p.id = c.profile_id
   where c.public_id = p_public_id
     and p.published
     and public.owner_can_show(p.owner_id, p.type)
$$;

create or replace function public.card_status(p_public_id text)
returns text
language plpgsql stable security definer set search_path = public
as $$
declare
  c public.cards%rowtype; s text; pub boolean; t text; o uuid;
begin
  select * into c from public.cards where public_id = p_public_id;
  if not found then return 'unknown'; end if;
  if c.owner_id is null then return 'unclaimed'; end if;
  select p.slug, p.published, p.type, p.owner_id into s, pub, t, o
    from public.profiles p where p.id = c.profile_id;
  if s is null or not coalesce(pub, false) then return 'empty'; end if;
  if not public.owner_can_show(o, t) then return 'inactive'; end if;
  return 'ok:' || s;
end;
$$;

-- =====================================================================
-- HOW YOU MARK A PROFESSIONAL PAYMENT (after you receive it by GCash/Maribank)
-- Replace the email, then Run. Adds 30 days, stacking on any time left.
-- =====================================================================
-- insert into public.subscriptions (owner_id, plan, paid_until)
-- select id, 'professional', now() + interval '30 days' from auth.users where email = 'customer@email.com'
-- on conflict (owner_id, plan) do update
--   set paid_until = greatest(coalesce(public.subscriptions.paid_until, now()), now()) + interval '30 days';

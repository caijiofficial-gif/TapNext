-- =====================================================================
-- TapNext: free trial + course communities (run ONCE, after subscription.sql)
-- Supabase dashboard > SQL Editor > New query > paste > Run
-- =====================================================================

-- 1. FREE TRIAL: activating a card gives 30 days free.
--    After that the owner pays P5/month as before (you mark payments with
--    the update statement in subscription.sql).
create or replace function public.activate_card(p_code text)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_public_id text;
begin
  if auth.uid() is null then
    raise exception 'Please sign in first';
  end if;

  update public.cards
     set owner_id     = auth.uid(),
         activated_at = now(),
         paid_until   = coalesce(paid_until, now() + interval '30 days')
   where activation_code = upper(trim(p_code))
     and owner_id is null
  returning public_id into v_public_id;

  if v_public_id is null then
    raise exception 'Invalid or already used code';
  end if;

  return v_public_id;
end;
$$;

revoke all on function public.activate_card(text) from public;
grant execute on function public.activate_card(text) to authenticated;

-- 2. COURSE COMMUNITIES: one row per course (e.g. BSIT) with a join link.
--    Anyone can read them; only you can add or change them here in Supabase.
create table if not exists public.communities (
  key         text primary key check (key ~ '^[a-z0-9-]{2,30}$'),   -- e.g. 'bsit'
  label       text not null,                                         -- e.g. 'BSIT'
  invite_url  text not null check (invite_url ~ '^https://'),        -- Discord invite link
  created_at  timestamptz not null default now()
);

alter table public.communities enable row level security;

drop policy if exists "communities are public" on public.communities;
create policy "communities are public"
  on public.communities for select
  to anon, authenticated
  using (true);

-- Add a community (replace the invite link with your real Discord invite):
-- insert into public.communities (key, label, invite_url)
-- values ('bsit', 'BSIT', 'https://discord.gg/YOUR-INVITE');

-- TapNext Professional: visitor contacts and simple stats. Run once in Supabase > SQL Editor.
create table if not exists public.connections (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 80),
  email text not null default '' check (char_length(email) <= 120),
  mobile text not null default '' check (char_length(mobile) <= 30),
  company text not null default '' check (char_length(company) <= 80),
  message text not null default '' check (char_length(message) <= 300),
  consent boolean not null check (consent),
  created_at timestamptz not null default now(),
  check (email <> '' or mobile <> '')
);
create table if not exists public.profile_events (
  id bigint generated always as identity primary key,
  profile_id uuid not null references public.profiles(id) on delete cascade,
  kind text not null check (kind in ('view','save','share')),
  created_at timestamptz not null default now()
);
alter table public.connections enable row level security;
alter table public.profile_events enable row level security;

revoke all on public.connections, public.profile_events from anon, authenticated;
grant insert (profile_id,name,email,mobile,company,message,consent) on public.connections to anon, authenticated;
grant select, delete on public.connections to authenticated;
grant insert (profile_id,kind) on public.profile_events to anon, authenticated;
grant select on public.profile_events to authenticated;

drop policy if exists "send to a public profile" on public.connections;
create policy "send to a public profile" on public.connections for insert to anon, authenticated
  with check (exists (select 1 from public.profiles p where p.id = profile_id and p.published));
drop policy if exists "owner reads" on public.connections;
create policy "owner reads" on public.connections for select to authenticated
  using (exists (select 1 from public.profiles p where p.id = profile_id and p.owner_id = auth.uid()));
drop policy if exists "owner deletes" on public.connections;
create policy "owner deletes" on public.connections for delete to authenticated
  using (exists (select 1 from public.profiles p where p.id = profile_id and p.owner_id = auth.uid()));
drop policy if exists "count a public profile" on public.profile_events;
create policy "count a public profile" on public.profile_events for insert to anon, authenticated
  with check (exists (select 1 from public.profiles p where p.id = profile_id and p.published));
drop policy if exists "owner reads stats" on public.profile_events;
create policy "owner reads stats" on public.profile_events for select to authenticated
  using (exists (select 1 from public.profiles p where p.id = profile_id and p.owner_id = auth.uid()));

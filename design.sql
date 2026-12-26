-- TapNext Personal: design settings, stored apart from profile information. Run once in Supabase > SQL Editor.
create table if not exists public.profile_designs (
  owner_id uuid primary key references auth.users(id) on delete cascade,
  data jsonb not null default '{}'::jsonb check (pg_column_size(data) < 300000),
  updated_at timestamptz not null default now()
);
alter table public.profile_designs enable row level security;
drop policy if exists "design own" on public.profile_designs;
create policy "design own" on public.profile_designs for all to authenticated
using (owner_id = auth.uid()) with check (owner_id = auth.uid());
grant select, insert, update, delete on public.profile_designs to authenticated;

-- Visitors can read the design of a PUBLISHED profile only
create or replace function public.shared_design(p_slug text)
returns jsonb language sql stable security definer set search_path = ''
as $$
  select d.data from public.profile_designs d
  join public.profiles p on p.owner_id = d.owner_id
  where p.slug = p_slug and p.published and p.type <> 'professional'
  limit 1;
$$;
grant execute on function public.shared_design(text) to anon, authenticated;

-- Background pictures, section pictures and short videos (30 MB each)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('design', 'design', true, 31457280, array['image/jpeg','video/mp4','video/webm','video/quicktime'])
on conflict (id) do update set public = true, file_size_limit = 31457280,
  allowed_mime_types = array['image/jpeg','video/mp4','video/webm','video/quicktime'];
drop policy if exists "design files read own" on storage.objects;
drop policy if exists "design files add own" on storage.objects;
create policy "design files read own" on storage.objects for select to authenticated
using (bucket_id = 'design' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "design files add own" on storage.objects for insert to authenticated
with check (bucket_id = 'design' and (storage.foldername(name))[1] = auth.uid()::text);

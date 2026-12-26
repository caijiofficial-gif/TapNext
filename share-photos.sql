-- TapNext: share up to 3 photos. Run once in Supabase > SQL Editor. Safe to run again.

-- 1. A new public storage bucket (JPEG only, 5 MB each)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('shared', 'shared', true, 5242880, array['image/jpeg'])
on conflict (id) do update set public = true, file_size_limit = 5242880, allowed_mime_types = array['image/jpeg'];

-- 2. An owner can only touch 1.jpg, 2.jpg and 3.jpg in their own folder, so 3 is the hard limit
drop policy if exists "shared read own" on storage.objects;
drop policy if exists "shared add own" on storage.objects;
drop policy if exists "shared replace own" on storage.objects;
drop policy if exists "shared delete own" on storage.objects;

create policy "shared read own" on storage.objects for select to authenticated
using (bucket_id = 'shared' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "shared add own" on storage.objects for insert to authenticated
with check (bucket_id = 'shared' and name in (auth.uid()::text || '/1.jpg', auth.uid()::text || '/2.jpg', auth.uid()::text || '/3.jpg'));

create policy "shared replace own" on storage.objects for update to authenticated
using (bucket_id = 'shared' and (storage.foldername(name))[1] = auth.uid()::text)
with check (bucket_id = 'shared' and name in (auth.uid()::text || '/1.jpg', auth.uid()::text || '/2.jpg', auth.uid()::text || '/3.jpg'));

create policy "shared delete own" on storage.objects for delete to authenticated
using (bucket_id = 'shared' and (storage.foldername(name))[1] = auth.uid()::text);

-- 3. Lets a visitor get the photos of a PUBLISHED profile from its link name
create or replace function public.shared_photos(p_slug text)
returns table (path text, updated_at timestamptz)
language sql stable security definer set search_path = ''
as $$
  select o.name, o.updated_at
  from storage.objects o
  where o.bucket_id = 'shared'
    and exists (select 1 from public.profiles p
                where p.slug = p_slug and p.published
                  and (storage.foldername(o.name))[1] = p.owner_id::text)
  order by o.name
  limit 3;
$$;
grant execute on function public.shared_photos(text) to anon, authenticated;

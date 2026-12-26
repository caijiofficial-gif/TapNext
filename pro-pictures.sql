-- TapNext: storage for section pictures. Run once in Supabase > SQL Editor.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('pictures', 'pictures', true, 1048576, array['image/jpeg'])
on conflict (id) do nothing;

drop policy if exists "pictures: owner uploads" on storage.objects;
create policy "pictures: owner uploads" on storage.objects for insert to authenticated
  with check (bucket_id = 'pictures' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "pictures: owner reads" on storage.objects;
create policy "pictures: owner reads" on storage.objects for select to authenticated
  using (bucket_id = 'pictures' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "pictures: owner deletes" on storage.objects;
create policy "pictures: owner deletes" on storage.objects for delete to authenticated
  using (bucket_id = 'pictures' and (storage.foldername(name))[1] = auth.uid()::text);

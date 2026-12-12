-- =====================================================================
-- TapNext: audio uploads (run ONCE)
-- Supabase dashboard > SQL Editor > New query > paste > Run
-- Creates a public "audio" bucket. Visitors can play files; only the signed-in
-- owner can upload or delete files inside their own folder (their user id).
-- Limits: 5 MB per file, audio files only.
-- =====================================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('audio', 'audio', true, 5242880,
        array['audio/mpeg','audio/mp4','audio/x-m4a','audio/m4a','audio/aac','audio/wav','audio/x-wav','audio/ogg','audio/webm'])
on conflict (id) do update
  set public = true,
      file_size_limit = 5242880,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "audio upload own folder" on storage.objects;
create policy "audio upload own folder"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'audio' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "audio delete own files" on storage.objects;
create policy "audio delete own files"
  on storage.objects for delete to authenticated
  using (bucket_id = 'audio' and (storage.foldername(name))[1] = auth.uid()::text);

-- Public files are played through their public link, so no public "list files" policy is added.

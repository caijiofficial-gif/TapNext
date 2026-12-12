-- TapNext: AI Reviewer usage (run ONCE in Supabase > SQL Editor)
-- Counts each student's reviewer uploads so you can cap them per month.
create table if not exists public.study_usage (
  id         uuid primary key default gen_random_uuid(),
  owner_id   uuid not null default auth.uid() references auth.users(id) on delete cascade,
  title      text,
  created_at timestamptz not null default now()
);
alter table public.study_usage enable row level security;
revoke all on public.study_usage from anon, authenticated;
grant select on public.study_usage to authenticated;
drop policy if exists "read own study usage" on public.study_usage;
create policy "read own study usage" on public.study_usage
  for select to authenticated using (owner_id = auth.uid());
-- Only the "study" edge function (service role) can add rows, so the limit cannot be skipped.

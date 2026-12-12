-- Server-side lock: people can only save a profile for a plan they have activated
drop policy if exists "owners create own profiles" on public.profiles;
create policy "owners create own profiles" on public.profiles for insert to authenticated
  with check (owner_id = auth.uid() and exists
    (select 1 from public.subscriptions s where s.owner_id = auth.uid() and s.plan = type));

drop policy if exists "owners update own profiles" on public.profiles;
create policy "owners update own profiles" on public.profiles for update to authenticated
  using (owner_id = auth.uid())
  with check (owner_id = auth.uid() and exists
    (select 1 from public.subscriptions s where s.owner_id = auth.uid() and s.plan = type));

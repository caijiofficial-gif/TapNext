-- First card linked = 1 month of Personal free (stored as 'personal'). Run once in SQL Editor.
create or replace function public.grant_free_month()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  -- only for someone who has never had this plan, so more cards give no extra months
  insert into public.subscriptions (owner_id, plan, paid_until)
  select new.owner_id, 'personal', now() + interval '1 month'
   where not exists (select 1 from public.subscriptions s
                      where s.owner_id = new.owner_id and s.plan = 'personal');
  return new;
end;
$$;
revoke all on function public.grant_free_month() from public, anon, authenticated;

drop trigger if exists cards_free_month on public.cards;
create trigger cards_free_month after update of owner_id on public.cards
  for each row when (old.owner_id is null and new.owner_id is not null)
  execute function public.grant_free_month();

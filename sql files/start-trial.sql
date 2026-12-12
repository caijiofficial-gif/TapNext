-- Start a plan's free days by choice: needs a linked card, once per account per plan
create or replace function public.start_trial(p_plan text)
returns void language plpgsql security definer set search_path = public
as $$
begin
  if auth.uid() is null then raise exception 'Please sign in first'; end if;
  if p_plan not in ('personal', 'professional') then raise exception 'Invalid plan'; end if;
  if not exists (select 1 from public.cards where owner_id = auth.uid()) then
    raise exception 'Link a card first';
  end if;
  insert into public.subscriptions (owner_id, plan, paid_until)
  values (auth.uid(), p_plan, now() + make_interval(days => case p_plan when 'professional' then 15 else 30 end))
  on conflict (owner_id, plan) do nothing;
end;
$$;
revoke all on function public.start_trial(text) from public, anon;
grant execute on function public.start_trial(text) to authenticated;

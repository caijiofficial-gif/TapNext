-- TapNext: free trial when the first card is linked.
-- Personal = 30 days, Professional = 15 days. Once per account per plan.
-- Run ONCE in Supabase > SQL Editor, BEFORE uploading the new activate.html / activate.js.

-- The old trigger only gave Personal 1 month. The function below replaces it.
drop trigger if exists cards_free_month on public.cards;
drop function if exists public.grant_free_month();
drop function if exists public.activate_card(text);

create or replace function public.activate_card(p_code text, p_plan text default 'personal')
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_public_id text;
  v_days int;
begin
  if auth.uid() is null then raise exception 'Please sign in first'; end if;
  if p_plan not in ('personal', 'professional') then raise exception 'Invalid plan'; end if;

  v_public_id := public.claim_card(auth.uid(), p_code);   -- links the card (fails if code is invalid or used)

  v_days := case p_plan when 'professional' then 15 else 30 end;
  insert into public.subscriptions (owner_id, plan, paid_until)
  values (auth.uid(), p_plan, now() + make_interval(days => v_days))
  on conflict (owner_id, plan) do nothing;                -- had this plan before: no second trial

  return v_public_id;
end;
$$;

revoke all on function public.activate_card(text, text) from public;
grant execute on function public.activate_card(text, text) to authenticated;

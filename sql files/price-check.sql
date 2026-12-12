-- Payment warnings that match the prices in subscribe.js. Change both together.
create or replace function public.admin_list_requests(p_status text default 'pending')
returns table (reference_no text, email text, plan text, term text, amount int, payer_name text,
               status text, created_at timestamptz, flags text[])
language plpgsql stable security definer set search_path = public
as $$
begin
  if not public.is_admin() then raise exception 'Not allowed'; end if;
  return query
  select r.reference_no, u.email::text, r.plan, r.term, r.amount, r.payer_name, r.status, r.created_at,
    array_remove(array[
      case when r.amount is null then 'no_amount' end,
      case when r.amount is not null and r.amount < (case r.plan || ':' || r.term
        when 'student:1m' then 19 when 'student:3m' then 45 when 'student:12m' then 169
        when 'professional:1m' then 29 when 'professional:3m' then 75 when 'professional:12m' then 265
        else 2147483647 end) then 'low_amount' end,
      case when r.payer_name is null or btrim(r.payer_name) = '' then 'no_name' end,
      case when u.created_at > r.created_at - interval '1 hour' then 'new_account' end,
      case when (select count(*) from public.subscription_requests x
                  where x.owner_id = r.owner_id and x.status = 'pending') > 2 then 'many_pending' end,
      case when exists (select 1 from public.subscription_requests x
                         where x.owner_id = r.owner_id and x.status = 'rejected') then 'prior_rejected' end
    ], null)
  from public.subscription_requests r join auth.users u on u.id = r.owner_id
  where r.status = p_status order by r.created_at desc limit 200;
end;
$$;


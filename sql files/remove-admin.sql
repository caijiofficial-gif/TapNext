-- TapNext: remove the admin dashboard. Run ONCE in Supabase > SQL Editor.
-- KEEPS admin_approve_sub / admin_reject_sub: you still approve payments from here:
--   select admin_approve_sub('REFERENCE-NUMBER');   select admin_reject_sub('REFERENCE-NUMBER');
-- Pending payments:
--   select r.created_at, u.email, r.plan, r.term, r.amount, r.payer_name, r.reference_no
--     from subscription_requests r join auth.users u on u.id = r.owner_id
--    where r.status = 'pending' order by r.created_at;

drop function if exists public.admin_approve_request(text);
drop function if exists public.admin_reject_request(text);
drop function if exists public.admin_list_requests(text);
drop function if exists public.admin_list_customers();
drop function if exists public.admin_list_log();
drop function if exists public.admin_list_cards(text);
drop function if exists public.admin_create_cards(int, text);
drop function if exists public.admin_stats();
drop function if exists public.is_admin();
drop table if exists public.admin_log;
-- If a function above is "in use" by a policy, Supabase will name it; drop that policy first.
-- Also delete the admin user's role/row if you created an admins table: drop table if exists public.admins;

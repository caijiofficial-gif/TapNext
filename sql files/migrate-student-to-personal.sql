-- Rename plan/type 'student' to 'personal'. Run ONCE in Supabase SQL Editor, BEFORE deploying the new site files.
-- Step 1: look for CHECK constraints that mention 'student' (they would block the update).
--   select conrelid::regclass as tbl, conname, pg_get_constraintdef(oid) from pg_constraint
--   where pg_get_constraintdef(oid) ilike '%student%';
-- If any show up, drop/recreate them to allow 'personal' (and keep 'professional').

begin;
update public.subscriptions         set plan = 'personal' where plan = 'student';
update public.subscription_requests set plan = 'personal' where plan = 'student';
update public.profiles              set type = 'personal' where type = 'student';
commit;

-- Step 2: any SQL function that mentions 'student' (owner_can_show, activate_card, etc.) must be updated too.
--   select proname from pg_proc p join pg_namespace n on n.oid=p.pronamespace
--   where n.nspname='public' and pg_get_functiondef(p.oid) ilike '%student%';
-- Re-create each with 'personal' in place of 'student'. Then re-run free-month.sql (included in this folder).

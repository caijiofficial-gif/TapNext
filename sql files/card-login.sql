create extension if not exists pgcrypto with schema extensions;
create table if not exists public.login_fails (code text not null, at timestamptz not null default now());
alter table public.login_fails enable row level security;
revoke all on public.login_fails from anon, authenticated;

-- Returns the owner's email ONLY when the card code and password are both right
create or replace function public.card_login_email(p_code text, p_password text)
returns text language plpgsql security definer set search_path = public, extensions
as $$
declare v_code text := upper(trim(p_code)); v_email text;
begin
  -- 5 wrong tries locks that code for 15 minutes
  if (select count(*) from public.login_fails where code = v_code and at > now() - interval '15 minutes') >= 5 then
    return null;
  end if;
  select u.email into v_email from public.cards c join auth.users u on u.id = c.owner_id
   where c.activation_code = v_code and u.encrypted_password = crypt(p_password, u.encrypted_password);
  if v_email is null then insert into public.login_fails (code) values (v_code); end if;
  return v_email;
end;
$$;
revoke all on function public.card_login_email(text, text) from public;
grant execute on function public.card_login_email(text, text) to anon, authenticated;

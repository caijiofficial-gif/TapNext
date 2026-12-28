-- TapNext: one card = one profile type. Run once in Supabase > SQL Editor. Safe to run again.
begin;

alter table public.cards add column if not exists card_type text
  check (card_type in ('personal', 'professional'));

-- Cards already pointing to a profile keep that profile's type
update public.cards c set card_type = p.type
  from public.profiles p where p.id = c.profile_id and c.card_type is null;

create or replace function public.enforce_card_type()
returns trigger language plpgsql security definer set search_path = public
as $$
declare v_type text;
begin
  if new.owner_id is null then          -- card was released: it can be activated fresh
    new.card_type := null;
    return new;
  end if;
  if new.profile_id is not null then
    select type into v_type from public.profiles where id = new.profile_id;
    if new.card_type is null then new.card_type := v_type;
    elsif new.card_type <> v_type then
      raise exception 'This card is for a % profile', new.card_type;
    end if;
  end if;
  return new;
end;
$$;
drop trigger if exists cards_one_type on public.cards;
create trigger cards_one_type before insert or update on public.cards
  for each row execute function public.enforce_card_type();

-- Same as your live activate_card, plus it saves the chosen type on the card
create or replace function public.activate_card(p_code text, p_plan text default 'personal')
returns text language plpgsql security definer set search_path = public
as $$
declare v_public_id text; v_days int;
begin
  if auth.uid() is null then raise exception 'Please sign in first'; end if;
  if p_plan not in ('personal', 'professional') then raise exception 'Invalid plan'; end if;

  v_public_id := public.claim_card(auth.uid(), p_code);
  update public.cards set card_type = p_plan where public_id = v_public_id;

  v_days := case p_plan when 'professional' then 15 else 30 end;
  insert into public.subscriptions (owner_id, plan, paid_until)
  values (auth.uid(), p_plan, now() + make_interval(days => v_days))
  on conflict (owner_id, plan) do nothing;

  return v_public_id;
end;
$$;

commit;

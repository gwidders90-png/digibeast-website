-- Newsletter email list for digibeast.com.au
-- The website (anon key) can only call the two functions below.
-- It can never read, list or edit the table directly.

create extension if not exists citext;

create table if not exists public.newsletter_subscribers (
  id               uuid primary key default gen_random_uuid(),
  email            citext not null unique,
  status           text not null default 'subscribed'
                   check (status in ('subscribed', 'unsubscribed')),
  source           text,                       -- page they signed up on
  unsubscribe_token uuid not null unique default gen_random_uuid(),
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  unsubscribed_at  timestamptz
);

alter table public.newsletter_subscribers enable row level security;
-- No policies: anon and authenticated users get no direct access.
revoke all on public.newsletter_subscribers from anon, authenticated;

-- Sign up (or re-subscribe). Returns nothing, so it can't be used
-- to check whether an address is already on the list.
create or replace function public.newsletter_subscribe(p_email text, p_source text default null)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_email text := lower(trim(p_email));
begin
  if v_email is null or length(v_email) > 254
     or v_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then
    raise exception 'invalid email' using errcode = '22023';
  end if;

  insert into newsletter_subscribers (email, source)
  values (v_email, left(p_source, 200))
  on conflict (email) do update
    set status = 'subscribed',
        unsubscribed_at = null,
        updated_at = now()
    where newsletter_subscribers.status = 'unsubscribed';
end;
$$;

-- Unsubscribe with the private token that goes in each email's link.
create or replace function public.newsletter_unsubscribe(p_token uuid)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
begin
  update newsletter_subscribers
     set status = 'unsubscribed', unsubscribed_at = now(), updated_at = now()
   where unsubscribe_token = p_token and status = 'subscribed';
  return found or exists (select 1 from newsletter_subscribers where unsubscribe_token = p_token);
end;
$$;

revoke all on function public.newsletter_subscribe(text, text) from public;
revoke all on function public.newsletter_unsubscribe(uuid) from public;
grant execute on function public.newsletter_subscribe(text, text) to anon, authenticated;
grant execute on function public.newsletter_unsubscribe(uuid) to anon, authenticated;

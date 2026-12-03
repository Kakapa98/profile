-- Stores messages from the contact form. Run in the Supabase SQL Editor AFTER lock-down.sql.
-- Visitors can only add messages. Only admins can read, mark as read or delete them.

begin;

do $$
begin
  if to_regclass('public.blog_admins') is null then
    raise exception 'Run supabase/lock-down.sql first.';
  end if;
end $$;

create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 2 and 100),
  email text not null check (char_length(email) <= 200 and email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  company text not null default '' check (char_length(company) <= 150),
  topic text not null check (topic in ('A job opportunity', 'A freelance project', 'Training or a talk', 'Something else')),
  message text not null check (char_length(btrim(message)) between 10 and 4000),
  created_at timestamptz not null default now()
);

-- Added separately so re-running this file also upgrades an older table.
alter table public.contact_messages add column if not exists is_read boolean not null default false;

alter table public.contact_messages enable row level security;

-- Visitors may set only the form fields, never id or created_at.
revoke all on public.contact_messages from anon, authenticated;
grant insert (name, email, company, topic, message) on public.contact_messages to anon, authenticated;
grant select, delete on public.contact_messages to authenticated;
grant update (is_read) on public.contact_messages to authenticated;

drop policy if exists "Anyone can send a message" on public.contact_messages;
create policy "Anyone can send a message" on public.contact_messages
  for insert to anon, authenticated with check (true);

drop policy if exists "Admins read messages" on public.contact_messages;
create policy "Admins read messages" on public.contact_messages
  for select to authenticated
  using (exists (select 1 from public.blog_admins a where a.user_id = auth.uid()));

drop policy if exists "Admins mark messages" on public.contact_messages;
create policy "Admins mark messages" on public.contact_messages
  for update to authenticated
  using (exists (select 1 from public.blog_admins a where a.user_id = auth.uid()))
  with check (exists (select 1 from public.blog_admins a where a.user_id = auth.uid()));

drop policy if exists "Admins delete messages" on public.contact_messages;
create policy "Admins delete messages" on public.contact_messages
  for delete to authenticated
  using (exists (select 1 from public.blog_admins a where a.user_id = auth.uid()));

-- Basic flood protection: 3 messages per email address and 30 in total per hour.
create or replace function public.limit_contact_messages()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if (select count(*) from contact_messages
        where lower(email) = lower(new.email) and created_at > now() - interval '1 hour') >= 3
     or (select count(*) from contact_messages where created_at > now() - interval '1 hour') >= 30
  then
    raise exception 'Too many messages. Please try again later.';
  end if;
  return new;
end $$;

drop trigger if exists limit_contact_messages on public.contact_messages;
create trigger limit_contact_messages before insert on public.contact_messages
  for each row execute function public.limit_contact_messages();

commit;

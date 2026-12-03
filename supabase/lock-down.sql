-- Restrict blog writes to named admins. Run in the Supabase SQL Editor.
--
-- Before running:
--   1. Authentication > Users > Add user (your email and a NEW password).
--   2. Authentication > Sign In / Providers: turn off new user sign-ups.
--   3. Replace YOUR_ADMIN_EMAIL below with that user's email.

begin;

create table if not exists public.blog_admins (
  user_id uuid primary key references auth.users (id) on delete cascade
);
alter table public.blog_admins enable row level security;

drop policy if exists "Admins can see their own row" on public.blog_admins;
create policy "Admins can see their own row" on public.blog_admins
  for select to authenticated using (user_id = auth.uid());

insert into public.blog_admins (user_id)
  select id from auth.users where email = 'YOUR_ADMIN_EMAIL'
  on conflict do nothing;

do $$
begin
  if not exists (select 1 from public.blog_admins) then
    raise exception 'No admin added. Create the user and replace YOUR_ADMIN_EMAIL first.';
  end if;
end $$;

alter table public.blog_posts enable row level security;

drop policy if exists "Allow all operations for development" on public.blog_posts;
drop policy if exists "Admins manage posts" on public.blog_posts;
create policy "Admins manage posts" on public.blog_posts
  for all to authenticated
  using (exists (select 1 from public.blog_admins a where a.user_id = auth.uid()))
  with check (exists (select 1 from public.blog_admins a where a.user_id = auth.uid()));

drop policy if exists "Public can view published posts" on public.blog_posts;
create policy "Public can view published posts" on public.blog_posts
  for select using (published = true);

commit;

-- Check: this should list only the two policies above. Delete any other permissive one.
select policyname, cmd, roles, qual from pg_policies where tablename = 'blog_posts';

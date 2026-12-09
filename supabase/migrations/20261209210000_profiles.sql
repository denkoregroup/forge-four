-- Accounts: one profile per signed-in person, with a role and an on/off switch.

create type public.app_role as enum ('owner', 'member');

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  role public.app_role not null default 'member',
  active boolean not null default true,
  display_name text,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

-- True for an active owner. Runs as the table owner so policies can ask
-- the question without being blocked by their own rules.
create function public.is_owner()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role = 'owner' and active
  );
$$;

revoke all on function public.is_owner() from public, anon;
grant execute on function public.is_owner() to authenticated;

-- Everyone reads their own profile; owners read all of them.
create policy "read own profile" on public.profiles
  for select to authenticated
  using (id = (select auth.uid()));

create policy "owner reads all profiles" on public.profiles
  for select to authenticated
  using ((select public.is_owner()));

-- Only owners change roles or deactivate people. Members cannot edit their own row.
create policy "owner updates profiles" on public.profiles
  for update to authenticated
  using ((select public.is_owner()))
  with check ((select public.is_owner()));

-- No insert or delete policies: profiles are created by the trigger below
-- and removed along with the sign-in account.

-- Every new sign-in account gets a member profile.
create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id) values (new.id);
  return new;
end;
$$;

revoke all on function public.handle_new_user() from public, anon, authenticated;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

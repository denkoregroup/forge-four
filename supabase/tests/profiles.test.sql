begin;
create extension if not exists pgtap with schema extensions;
select plan(7);

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-0000000000a1', 'owner@example.com'),
  ('00000000-0000-0000-0000-0000000000b2', 'member@example.com');

select is((select count(*)::int from public.profiles), 2, 'a profile is created for each new account');
select is((select role::text from public.profiles where id = '00000000-0000-0000-0000-0000000000b2'), 'member', 'new accounts are members');

update public.profiles set role = 'owner' where id = '00000000-0000-0000-0000-0000000000a1';

set local role authenticated;

select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-0000000000b2"}', true);
select is((select count(*)::int from public.profiles), 1, 'a member sees only their own profile');

update public.profiles set role = 'owner' where id = '00000000-0000-0000-0000-0000000000b2';
select is((select role::text from public.profiles where id = '00000000-0000-0000-0000-0000000000b2'), 'member', 'a member cannot make themselves an owner');

select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-0000000000a1"}', true);
select is((select count(*)::int from public.profiles), 2, 'an owner sees every profile');

update public.profiles set active = false where id = '00000000-0000-0000-0000-0000000000b2';
select is((select active from public.profiles where id = '00000000-0000-0000-0000-0000000000b2'), false, 'an owner can deactivate someone');

reset role;
set local role anon;
select is((select count(*)::int from public.profiles), 0, 'signed-out visitors see no profiles');

select * from finish();
rollback;

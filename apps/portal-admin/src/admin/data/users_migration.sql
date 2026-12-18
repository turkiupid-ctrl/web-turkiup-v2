-- Run this migration in Supabase SQL Editor for an existing users table.
-- The original users table was created before user_code was added.
alter table if exists public.users
  add column if not exists user_code text;

create unique index if not exists users_user_code_key
  on public.users (user_code)
  where user_code is not null;

create sequence if not exists public.users_registration_sequence;

create or replace function public.generate_user_code()
returns trigger
language plpgsql
as $$
declare
  month_number integer;
  global_number bigint;
begin
  select count(*) + 1 into month_number
  from public.users
  where created_at >= date_trunc('month', coalesce(new.created_at, now()))
    and created_at < date_trunc('month', coalesce(new.created_at, now())) + interval '1 month';

  global_number := nextval('public.users_registration_sequence');
  new.user_code := to_char(coalesce(new.created_at, now()), 'YYYYMM')
    || lpad(month_number::text, 5, '0')
    || lpad(global_number::text, 5, '0');
  return new;
end;
$$;

drop trigger if exists users_generate_user_code on public.users;
create trigger users_generate_user_code
before insert on public.users
for each row execute function public.generate_user_code();

-- Fill codes for existing records that do not have one.
update public.users
set user_code = to_char(created_at, 'YYYYMM') || lpad(row_number::text, 5, '0') || lpad(row_number::text, 5, '0')
from (
  select id, row_number() over (order by created_at, id) as row_number
  from public.users
  where user_code is null
) existing
where public.users.id = existing.id;

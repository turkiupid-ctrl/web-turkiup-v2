-- User codes use YYYYMM followed by one five-digit sequential number.
-- Example: 20261200001, 20261000001.

create or replace function public.generate_user_code()
returns trigger
language plpgsql
as $$
declare
  month_start timestamptz;
  month_number bigint;
begin
  month_start := date_trunc('month', coalesce(new.created_at, now()));
  lock table public.users in share row exclusive mode;

  select count(*) + 1 into month_number
  from public.users
  where created_at >= month_start
    and created_at < month_start + interval '1 month';

  new.user_code := to_char(coalesce(new.created_at, now()), 'YYYYMM')
    || lpad(month_number::text, 5, '0');
  return new;
end;
$$;

with numbered as (
  select id,
         row_number() over (
           partition by date_trunc('month', created_at)
           order by created_at, id
         ) as ordinal
  from public.users
)
update public.users as u
set user_code = to_char(u.created_at, 'YYYYMM')
  || lpad(numbered.ordinal::text, 5, '0')
from numbered
where u.id = numbered.id;

-- Keep the five-digit user-code suffix continuous across all registration months.
-- Example: 20261200001, 20261200002, 20261200003, 20261000004.

create or replace function public.generate_user_code()
returns trigger
language plpgsql
as $$
declare
  sequence_number bigint;
begin
  lock table public.users in share row exclusive mode;

  select count(*) + 1 into sequence_number
  from public.users;

  new.user_code := to_char(coalesce(new.created_at, now()), 'YYYYMM')
    || lpad(sequence_number::text, 5, '0');
  return new;
end;
$$;

-- Move existing values out of the unique-code namespace before renumbering.
update public.users
set user_code = 'TMP-' || id::text;

with numbered as (
  select id,
         row_number() over (order by created_at, id) as ordinal
  from public.users
)
update public.users as u
set user_code = to_char(u.created_at, 'YYYYMM')
  || lpad(numbered.ordinal::text, 5, '0')
from numbered
where u.id = numbered.id;

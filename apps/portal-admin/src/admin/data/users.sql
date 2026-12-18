-- Run this in Supabase SQL Editor before using the Admin User page.
create extension if not exists pgcrypto;

create table if not exists public.users (
  id uuid primary key default gen_random_uuid(),
  user_code text unique,
  name text not null,
  gender text,
  phone text not null,
  email text not null unique,
  auth_user_id uuid unique references auth.users(id) on delete set null,
  must_reset_password boolean not null default true,
  country text not null default 'Indonesia',
  address text,
  province text,
  city text,
  district text,
  village text,
  rt text,
  rw text,
  postal_code text,
  school text,
  school_city text,
  education_status text,
  intake text,
  level text,
  source text,
  other_source text,
  status text not null default 'Aktif',
  created_at timestamptz not null default now()
);

alter table public.users add column if not exists user_code text;
alter table public.users add column if not exists auth_user_id uuid unique references auth.users(id) on delete set null;
alter table public.users add column if not exists must_reset_password boolean not null default true;
create unique index if not exists users_user_code_key on public.users (user_code) where user_code is not null;

create sequence if not exists public.users_registration_sequence;

create or replace function public.generate_user_code()
returns trigger
language plpgsql
as $$
declare
  month_start timestamptz;
  month_number integer;
  global_number bigint;
begin
  month_start := date_trunc('month', coalesce(new.created_at, now()));
  select count(*) + 1 into month_number
  from public.users
  where created_at >= month_start
    and created_at < month_start + interval '1 month';

  global_number := nextval('public.users_registration_sequence');
  new.user_code := to_char(coalesce(new.created_at, now()), 'YYYYMM')
    || lpad(month_number::text, 5, '0')
    || lpad(global_number::text, 5, '0');
  return new;
end;
$$;

create or replace trigger users_generate_user_code
before insert on public.users
for each row execute function public.generate_user_code();

alter table public.users enable row level security;

-- Replace these policies with authenticated-admin policies before production.
drop policy if exists "admin users can read users" on public.users;
drop policy if exists "admin users can insert users" on public.users;
drop policy if exists "admin users can update users" on public.users;

create policy "admin users can read users" on public.users for select to anon, authenticated using (true);
create policy "admin users can insert users" on public.users for insert to anon, authenticated with check (true);
create policy "admin users can update users" on public.users for update to anon, authenticated using (true) with check (true);

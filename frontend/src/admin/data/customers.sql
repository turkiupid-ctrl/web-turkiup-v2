-- Run this in Supabase SQL Editor before using the Customer page.
create extension if not exists pgcrypto;

create table if not exists public.customers (
  id uuid primary key default gen_random_uuid(),
  customer_code text unique,
  name text not null,
  phone text not null,
  email text not null unique,
  nationality text not null default 'WNI',
  country text,
  address text not null,
  province text,
  city text,
  district text,
  village text,
  rt_rw text,
  postal_code text,
  source text not null,
  source_other text,
  orders integer not null default 0,
  status text not null default 'Aktif',
  created_at timestamptz not null default now()
);

alter table public.customers enable row level security;
drop policy if exists "admin customers can read customers" on public.customers;
drop policy if exists "admin customers can insert customers" on public.customers;
drop policy if exists "admin customers can update customers" on public.customers;
create policy "admin customers can read customers" on public.customers for select to anon, authenticated using (true);
create policy "admin customers can insert customers" on public.customers for insert to anon, authenticated with check (true);
create policy "admin customers can update customers" on public.customers for update to anon, authenticated using (true) with check (true);

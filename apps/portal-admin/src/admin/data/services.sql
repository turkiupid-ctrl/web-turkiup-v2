-- Supabase schema for Admin > Layanan.
create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  price text not null,
  note text not null default 'Layanan TurkiUp',
  features jsonb not null default '[]'::jsonb,
  status text not null default 'Aktif' check (status in ('Aktif', 'Nonaktif')),
  created_at timestamptz not null default now()
);

alter table public.services enable row level security;

drop policy if exists "admin services can read services" on public.services;
drop policy if exists "admin services can insert services" on public.services;
drop policy if exists "admin services can update services" on public.services;

-- Replace these policies with authenticated-admin policies before production.
create policy "admin services can read services"
  on public.services for select to anon, authenticated using (true);

create policy "admin services can insert services"
  on public.services for insert to anon, authenticated with check (true);

create policy "admin services can update services"
  on public.services for update to anon, authenticated using (true) with check (true);

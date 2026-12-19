create table if not exists public.qris_config (
  id text primary key,
  payload text not null,
  updated_at timestamptz not null default timezone('utc', now())
);

alter table public.qris_config enable row level security;

drop policy if exists "Authenticated users can read QRIS config" on public.qris_config;
create policy "Authenticated users can read QRIS config"
  on public.qris_config for select
  to authenticated
  using (true);

drop policy if exists "Authenticated users can manage QRIS config" on public.qris_config;
create policy "Authenticated users can manage QRIS config"
  on public.qris_config for all
  to authenticated
  using (true)
  with check (true);

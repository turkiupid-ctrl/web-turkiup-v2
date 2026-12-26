-- Tabel riwayat order layanan siswa di Portal Siswa
create table if not exists public.portal_service_orders (
  id uuid primary key default gen_random_uuid(),
  order_code text not null unique,
  user_id uuid not null references auth.users(id) on delete cascade,
  service_id text,
  service_name text not null,
  category text not null default 'Layanan TurkiUp',
  price text not null default '-',
  status text not null default 'Menunggu Pembayaran',
  note text not null default '',
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_portal_service_orders_user_id
  on public.portal_service_orders (user_id, created_at desc);

alter table public.portal_service_orders enable row level security;

drop policy if exists "Users can read own service orders" on public.portal_service_orders;
create policy "Users can read own service orders"
  on public.portal_service_orders for select
  to authenticated
  using (user_id = auth.uid());

drop policy if exists "Users can insert own service orders" on public.portal_service_orders;
create policy "Users can insert own service orders"
  on public.portal_service_orders for insert
  to authenticated
  with check (user_id = auth.uid());

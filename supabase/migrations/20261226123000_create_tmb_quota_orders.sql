-- Tabel order kuota tes minat bakat (QRIS + konfirmasi WhatsApp Admin Keuangan)
create table if not exists public.tmb_quota_orders (
  id uuid primary key default gen_random_uuid(),
  order_code text not null unique,
  user_id uuid not null references auth.users(id) on delete cascade,
  user_name text not null default '',
  user_email text not null default '',
  quota_amount integer not null default 3,
  amount integer not null default 49000,
  status text not null default 'pending' check (status in ('pending', 'confirmed', 'expired', 'cancelled')),
  qris_payload text not null default '',
  admin_phone text not null default '',
  wa_message_id text,
  confirmed_by text not null default '',
  confirmed_at timestamptz,
  expires_at timestamptz not null default (timezone('utc', now()) + interval '15 minutes'),
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_tmb_quota_orders_user_id
  on public.tmb_quota_orders (user_id, created_at desc);

create index if not exists idx_tmb_quota_orders_order_code
  on public.tmb_quota_orders (order_code);

alter table public.tmb_quota_orders enable row level security;

drop policy if exists "Users can read own quota orders" on public.tmb_quota_orders;
create policy "Users can read own quota orders"
  on public.tmb_quota_orders for select
  to authenticated
  using (user_id = auth.uid());

drop policy if exists "Users can insert own quota orders" on public.tmb_quota_orders;
create policy "Users can insert own quota orders"
  on public.tmb_quota_orders for insert
  to authenticated
  with check (user_id = auth.uid());

drop policy if exists "Users can update own quota orders" on public.tmb_quota_orders;
create policy "Users can update own quota orders"
  on public.tmb_quota_orders for update
  to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

alter publication supabase_realtime add table public.tmb_quota_orders;

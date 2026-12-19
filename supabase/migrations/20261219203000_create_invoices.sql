create table if not exists public.invoices (
  id text primary key,
  customer text not null,
  service text not null,
  items jsonb not null default '[]'::jsonb,
  notes text not null default '',
  subtotal numeric not null default 0,
  discount text not null default '',
  dp numeric not null default 0,
  amount numeric not null default 0,
  created_at timestamptz not null default timezone('utc', now()),
  due date,
  status text not null default 'Menunggu',
  payments jsonb not null default '[]'::jsonb
);

alter table public.invoices enable row level security;

drop policy if exists "Authenticated users can read invoices" on public.invoices;
create policy "Authenticated users can read invoices"
  on public.invoices for select to authenticated using (true);

drop policy if exists "Authenticated users can manage invoices" on public.invoices;
create policy "Authenticated users can manage invoices"
  on public.invoices for all to authenticated using (true) with check (true);

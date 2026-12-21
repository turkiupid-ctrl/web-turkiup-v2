create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  invoice_id text not null references public.invoices(id) on delete cascade,
  amount numeric not null default 0,
  payment_date date not null default current_date,
  payment_method text not null default '',
  reference_number text not null default '',
  note text not null default '',
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists payments_invoice_id_idx on public.payments(invoice_id);

insert into public.payments (invoice_id, amount, payment_date)
select i.id, coalesce(nullif(payment->>'amount', '')::numeric, 0), coalesce(nullif(payment->>'date', '')::date, i.created_at::date)
from public.invoices i
cross join lateral jsonb_array_elements(case when jsonb_typeof(i.payments) = 'array' then i.payments else '[]'::jsonb end) payment
where not exists (select 1 from public.payments p where p.invoice_id = i.id);

create table if not exists public.expenses (
  id uuid primary key default gen_random_uuid(),
  expense_number text not null unique,
  category text not null default 'Operasional',
  description text not null default '',
  amount numeric not null default 0,
  expense_date date not null default current_date,
  payment_method text not null default '',
  vendor text not null default '',
  status text not null default 'Berhasil',
  note text not null default '',
  created_at timestamptz not null default timezone('utc', now())
);

alter table public.payments enable row level security;
drop policy if exists "Authenticated users can read payments" on public.payments;
create policy "Authenticated users can read payments" on public.payments for select to authenticated using (true);
drop policy if exists "Authenticated users can manage payments" on public.payments;
create policy "Authenticated users can manage payments" on public.payments for all to authenticated using (true) with check (true);

alter table public.expenses enable row level security;
drop policy if exists "Authenticated users can read expenses" on public.expenses;
create policy "Authenticated users can read expenses" on public.expenses for select to authenticated using (true);
drop policy if exists "Authenticated users can manage expenses" on public.expenses;
create policy "Authenticated users can manage expenses" on public.expenses for all to authenticated using (true) with check (true);

create table if not exists public.invoice_items (
  id uuid primary key default gen_random_uuid(),
  invoice_id text not null references public.invoices(id) on delete cascade,
  detail text not null default '',
  quantity numeric not null default 1,
  price numeric not null default 0,
  discount text not null default '',
  total numeric not null default 0,
  cost numeric not null default 0,
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists invoice_items_invoice_id_idx on public.invoice_items(invoice_id);

insert into public.invoice_items (invoice_id, detail, quantity, price, discount, total)
select
  i.id,
  coalesce(item->>'detail', i.service, ''),
  coalesce(nullif(item->>'quantity', '')::numeric, 1),
  coalesce(nullif(regexp_replace(item->>'price', '[^0-9]', '', 'g'), '')::numeric, 0),
  coalesce(item->>'discount', ''),
  coalesce(nullif(item->>'total', '')::numeric, 0)
from public.invoices i
cross join lateral jsonb_array_elements(case when jsonb_typeof(i.items) = 'array' then i.items else '[]'::jsonb end) item
where not exists (
  select 1 from public.invoice_items ii where ii.invoice_id = i.id
);

alter table public.invoice_items enable row level security;
drop policy if exists "Authenticated users can read invoice items" on public.invoice_items;
create policy "Authenticated users can read invoice items"
  on public.invoice_items for select to authenticated using (true);
drop policy if exists "Authenticated users can manage invoice items" on public.invoice_items;
create policy "Authenticated users can manage invoice items"
  on public.invoice_items for all to authenticated using (true) with check (true);

-- Supabase schema for Admin > Berita (News Management).
create table if not exists public.news (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  category text not null default 'Beasiswa',
  author text not null default 'Tim TurkiUp',
  date date not null default current_date,
  img text not null default '/images/news_ytb.webp',
  excerpt text not null default '',
  body jsonb not null default '[]'::jsonb,
  status text not null default 'Terbit' check (status in ('Terbit', 'Draft')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.news enable row level security;

drop policy if exists "public can read published news" on public.news;
drop policy if exists "admin news can read news" on public.news;
drop policy if exists "admin news can insert news" on public.news;
drop policy if exists "admin news can update news" on public.news;
drop policy if exists "admin news can delete news" on public.news;

-- Replace write policies with authenticated-admin policies before production.
create policy "admin news can read news"
  on public.news for select to anon, authenticated using (true);

create policy "admin news can insert news"
  on public.news for insert to anon, authenticated with check (true);

create policy "admin news can update news"
  on public.news for update to anon, authenticated using (true) with check (true);

create policy "admin news can delete news"
  on public.news for delete to anon, authenticated using (true);

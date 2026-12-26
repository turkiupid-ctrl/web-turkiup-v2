-- Tabel hasil tes minat bakat (RIASEC + Refleksi + Analisis AI)
create table if not exists public.aptitude_test_results (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  test_type text not null default 'riasec',
  holland_code text not null,
  scores jsonb not null,
  answers jsonb not null default '{}'::jsonb,
  reflections jsonb not null,
  analysis jsonb not null,
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_aptitude_test_results_user_id
  on public.aptitude_test_results (user_id, created_at desc);

create index if not exists idx_aptitude_test_results_created_at
  on public.aptitude_test_results (created_at desc);

alter table public.aptitude_test_results enable row level security;

drop policy if exists "Anyone can insert aptitude test results" on public.aptitude_test_results;
create policy "Anyone can insert aptitude test results"
  on public.aptitude_test_results for insert
  to anon, authenticated
  with check (user_id is null or user_id = auth.uid());

drop policy if exists "Users can read own or guest aptitude test results" on public.aptitude_test_results;
create policy "Users can read own or guest aptitude test results"
  on public.aptitude_test_results for select
  to anon, authenticated
  using (user_id is null or user_id = auth.uid());

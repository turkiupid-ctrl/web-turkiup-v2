-- Tabel kuota tes minat bakat per user untuk Portal Siswa
create table if not exists public.tmb_user_quotas (
  user_id uuid primary key references auth.users(id) on delete cascade,
  quota integer not null default 1,
  next_reset_at timestamptz not null default (timezone('utc', now()) + interval '14 days'),
  updated_at timestamptz not null default timezone('utc', now())
);

alter table public.tmb_user_quotas enable row level security;

drop policy if exists "Users can read own quota" on public.tmb_user_quotas;
create policy "Users can read own quota"
  on public.tmb_user_quotas for select
  to authenticated
  using (user_id = auth.uid());

drop policy if exists "Users can insert own quota" on public.tmb_user_quotas;
create policy "Users can insert own quota"
  on public.tmb_user_quotas for insert
  to authenticated
  with check (user_id = auth.uid());

drop policy if exists "Users can update own quota" on public.tmb_user_quotas;
create policy "Users can update own quota"
  on public.tmb_user_quotas for update
  to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

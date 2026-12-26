-- Tabel reminder universitas per siswa di Portal Siswa
create table if not exists public.portal_university_reminders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  campus_id text not null,
  created_at timestamptz not null default timezone('utc', now()),
  constraint portal_university_reminders_user_campus_unique unique (user_id, campus_id)
);

create index if not exists idx_portal_university_reminders_user_id
  on public.portal_university_reminders (user_id, created_at asc);

alter table public.portal_university_reminders enable row level security;

drop policy if exists "Users can read own university reminders" on public.portal_university_reminders;
create policy "Users can read own university reminders"
  on public.portal_university_reminders for select
  to authenticated
  using (user_id = auth.uid());

drop policy if exists "Users can insert own university reminders" on public.portal_university_reminders;
create policy "Users can insert own university reminders"
  on public.portal_university_reminders for insert
  to authenticated
  with check (user_id = auth.uid());

drop policy if exists "Users can delete own university reminders" on public.portal_university_reminders;
create policy "Users can delete own university reminders"
  on public.portal_university_reminders for delete
  to authenticated
  using (user_id = auth.uid());

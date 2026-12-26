-- Tabel log pengiriman notifikasi WhatsApp Reminder Universitas agar tidak mengirim pesan ganda
create table if not exists public.portal_university_reminder_logs (
  id uuid primary key default gen_random_uuid(),
  reminder_id uuid not null references public.portal_university_reminders(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  campus_id text not null,
  schedule_id bigint references public.schedules(id) on delete set null,
  notification_type text not null check (notification_type in ('schedule_added', 'h_14', 'h_7', 'h_3')),
  target_date date,
  phone text not null default '',
  status text not null default 'sent',
  error_message text,
  sent_at timestamptz not null default timezone('utc', now()),
  constraint portal_reminder_logs_unique unique (reminder_id, notification_type, target_date)
);

-- Simpan status awal apakah kampus sudah memiliki jadwal saat reminder dibuat
alter table public.portal_university_reminders
  add column if not exists had_schedule_on_create boolean not null default false;

create index if not exists idx_portal_reminder_logs_reminder_id
  on public.portal_university_reminder_logs (reminder_id, notification_type);

alter table public.portal_university_reminder_logs enable row level security;

drop policy if exists "Users can read own reminder logs" on public.portal_university_reminder_logs;
create policy "Users can read own reminder logs"
  on public.portal_university_reminder_logs for select
  to authenticated
  using (user_id = auth.uid());

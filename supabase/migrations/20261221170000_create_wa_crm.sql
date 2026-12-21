-- WhatsApp CRM tables for TurkiUp Omnichat integration

create table if not exists public.wa_contacts (
  id uuid primary key default gen_random_uuid(),
  phone text not null unique,
  jid text,
  name text not null,
  role text not null default '',
  bio text not null default '',
  labels text[] not null default '{}',
  notes text not null default '',
  is_group boolean not null default false,
  pinned boolean not null default false,
  muted boolean not null default false,
  unread_count integer not null default 0,
  assigned_staff_id bigint references public.staff(id) on delete set null,
  last_message_text text not null default '',
  last_message_at timestamptz not null default timezone('utc', now()),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_wa_contacts_phone on public.wa_contacts(phone);
create index if not exists idx_wa_contacts_last_message_at on public.wa_contacts(last_message_at desc);

create table if not exists public.wa_messages (
  id uuid primary key default gen_random_uuid(),
  contact_id uuid not null references public.wa_contacts(id) on delete cascade,
  external_message_id text,
  direction text not null check (direction in ('inbound', 'outbound')),
  sender_name text not null default '',
  staff_id bigint references public.staff(id) on delete set null,
  type text not null default 'text',
  text text not null default '',
  media_url text,
  template_id text,
  template_variables jsonb,
  reply_to_id uuid references public.wa_messages(id) on delete set null,
  reply_to_preview jsonb,
  reaction text not null default '',
  status text not null default 'sent' check (status in ('pending', 'sent', 'delivered', 'read', 'failed')),
  error_message text,
  raw_payload jsonb,
  deleted_for_everyone boolean not null default false,
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_wa_messages_contact_created on public.wa_messages(contact_id, created_at asc);
create unique index if not exists idx_wa_messages_external_id on public.wa_messages(external_message_id) where external_message_id is not null;

create table if not exists public.wa_templates (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  omnichat_template_id text not null,
  body_preview text not null default '',
  variables text[] not null default '{}',
  created_by bigint references public.staff(id) on delete set null,
  created_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.wa_quick_replies (
  id uuid primary key default gen_random_uuid(),
  shortcut text not null unique,
  title text not null,
  content text not null,
  created_at timestamptz not null default timezone('utc', now())
);

alter table public.wa_contacts enable row level security;
alter table public.wa_messages enable row level security;
alter table public.wa_templates enable row level security;
alter table public.wa_quick_replies enable row level security;

drop policy if exists "Active staff can manage wa_contacts" on public.wa_contacts;
create policy "Active staff can manage wa_contacts"
  on public.wa_contacts for all
  to authenticated
  using (
    exists (
      select 1 from public.staff s
      where s.auth_user_id = auth.uid() and s.is_active = true
    )
  )
  with check (
    exists (
      select 1 from public.staff s
      where s.auth_user_id = auth.uid() and s.is_active = true
    )
  );

drop policy if exists "Active staff can manage wa_messages" on public.wa_messages;
create policy "Active staff can manage wa_messages"
  on public.wa_messages for all
  to authenticated
  using (
    exists (
      select 1 from public.staff s
      where s.auth_user_id = auth.uid() and s.is_active = true
    )
  )
  with check (
    exists (
      select 1 from public.staff s
      where s.auth_user_id = auth.uid() and s.is_active = true
    )
  );

drop policy if exists "Active staff can manage wa_templates" on public.wa_templates;
create policy "Active staff can manage wa_templates"
  on public.wa_templates for all
  to authenticated
  using (
    exists (
      select 1 from public.staff s
      where s.auth_user_id = auth.uid() and s.is_active = true
    )
  )
  with check (
    exists (
      select 1 from public.staff s
      where s.auth_user_id = auth.uid() and s.is_active = true
    )
  );

drop policy if exists "Active staff can manage wa_quick_replies" on public.wa_quick_replies;
create policy "Active staff can manage wa_quick_replies"
  on public.wa_quick_replies for all
  to authenticated
  using (
    exists (
      select 1 from public.staff s
      where s.auth_user_id = auth.uid() and s.is_active = true
    )
  )
  with check (
    exists (
      select 1 from public.staff s
      where s.auth_user_id = auth.uid() and s.is_active = true
    )
  );

-- Seed default quick replies for TurkiUp CRM
insert into public.wa_quick_replies (shortcut, title, content) values
  ('/halo', 'Sapaan Awal', 'Halo Kak! Terima kasih sudah menghubungi TurkiUp. Ada yang bisa kami bantu terkait persiapan kuliah di Turki? 🇹🇷'),
  ('/dokumen', 'Checklist Dokumen', 'Untuk pendaftaran berkas, mohon siapkan scan PDF: Paspor, Ijazah/Raport terakhir, Transkrip Nilai, dan Pas Foto terbaru ya Kak.'),
  ('/tomer', 'Info Kelas TÖMER', 'Kelas bahasa Turki (TÖMER) tersedia online dan offline bersama tutor berpengalaman. Mau kami kirimkan jadwal & rincian biayanya?')
on conflict (shortcut) do nothing;

-- Enable Supabase Realtime for live incoming WhatsApp updates
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'wa_contacts'
  ) then
    alter publication supabase_realtime add table public.wa_contacts;
  end if;
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'wa_messages'
  ) then
    alter publication supabase_realtime add table public.wa_messages;
  end if;
end $$;

create table if not exists public.whatsapp_verifications (
  id uuid primary key default gen_random_uuid(),
  phone text not null,
  code_hash text not null,
  expires_at timestamptz not null,
  attempts integer not null default 0,
  verified_at timestamptz,
  created_at timestamptz not null default timezone('utc', now())
);
create index if not exists whatsapp_verifications_phone_idx on public.whatsapp_verifications(phone, created_at desc);
alter table public.whatsapp_verifications enable row level security;

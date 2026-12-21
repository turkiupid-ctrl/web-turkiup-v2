alter table public.payments add column if not exists status text not null default 'Menunggu verifikasi';
alter table public.payments add column if not exists verified_at timestamptz;
alter table public.payments add column if not exists verified_by text not null default '';
alter table public.payments add column if not exists verification_note text not null default '';
alter table public.payments add column if not exists proof_url text not null default '';
update public.payments set status = 'Menunggu verifikasi' where status is null or status = '';

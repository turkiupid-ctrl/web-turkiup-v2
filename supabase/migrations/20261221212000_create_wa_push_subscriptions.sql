-- Web Push subscriptions for PWA background notifications on mobile & desktop

create table if not exists public.wa_push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  staff_id bigint not null references public.staff(id) on delete cascade,
  endpoint text not null unique,
  p256dh text not null,
  auth text not null,
  user_agent text not null default '',
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_wa_push_staff on public.wa_push_subscriptions(staff_id);

alter table public.wa_push_subscriptions enable row level security;

drop policy if exists "Active staff can manage wa_push_subscriptions" on public.wa_push_subscriptions;
create policy "Active staff can manage wa_push_subscriptions"
  on public.wa_push_subscriptions for all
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

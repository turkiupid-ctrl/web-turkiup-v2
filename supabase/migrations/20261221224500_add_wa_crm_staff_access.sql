-- Table to control which staff members are allowed to access WhatsApp CRM

create table if not exists public.wa_crm_allowed_staff (
  staff_id bigint primary key references public.staff(id) on delete cascade,
  created_at timestamptz not null default timezone('utc', now())
);

alter table public.wa_crm_allowed_staff enable row level security;

drop policy if exists "Active staff can read wa_crm_allowed_staff" on public.wa_crm_allowed_staff;
create policy "Active staff can read wa_crm_allowed_staff"
  on public.wa_crm_allowed_staff for select
  to authenticated
  using (
    exists (
      select 1 from public.staff s
      where s.auth_user_id = auth.uid() and s.is_active = true
    )
  );

drop policy if exists "Super Admin can manage wa_crm_allowed_staff" on public.wa_crm_allowed_staff;
create policy "Super Admin can manage wa_crm_allowed_staff"
  on public.wa_crm_allowed_staff for all
  to authenticated
  using (
    exists (
      select 1 from public.staff s
      where s.auth_user_id = auth.uid()
        and s.is_active = true
        and s.role = 'Super Admin'
    )
  )
  with check (
    exists (
      select 1 from public.staff s
      where s.auth_user_id = auth.uid()
        and s.is_active = true
        and s.role = 'Super Admin'
    )
  );

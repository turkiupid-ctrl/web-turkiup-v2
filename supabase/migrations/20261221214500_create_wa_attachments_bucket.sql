-- Public storage bucket for WhatsApp CRM attachments

insert into storage.buckets (id, name, public)
values ('wa-attachments', 'wa-attachments', true)
on conflict (id) do nothing;

drop policy if exists "Active staff can upload wa-attachments" on storage.objects;
create policy "Active staff can upload wa-attachments"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'wa-attachments'
    and exists (
      select 1 from public.staff s
      where s.auth_user_id = auth.uid() and s.is_active = true
    )
  );

drop policy if exists "Public can read wa-attachments" on storage.objects;
create policy "Public can read wa-attachments"
  on storage.objects for select
  to public
  using (bucket_id = 'wa-attachments');

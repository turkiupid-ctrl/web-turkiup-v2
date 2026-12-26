-- Aktifkan pg_cron & pg_net agar process-university-reminders berjalan otomatis setiap 5 menit
create extension if not exists pg_cron with schema extensions;
create extension if not exists pg_net with schema extensions;

create or replace function public.trigger_process_university_reminders()
returns void
language plpgsql
security definer
set search_path = public, extensions
as $$
begin
  perform net.http_post(
    url := 'https://vjpvqdysljntnopacnen.supabase.co/functions/v1/process-university-reminders',
    headers := '{"Content-Type": "application/json"}'::jsonb,
    body := '{}'::jsonb
  );
end;
$$;

do $$
begin
  if exists (select 1 from cron.job where jobname = 'process-university-reminders-5m') then
    perform cron.unschedule('process-university-reminders-5m');
  end if;
end;
$$;

select cron.schedule(
  'process-university-reminders-5m',
  '*/5 * * * *',
  $$select public.trigger_process_university_reminders();$$
);

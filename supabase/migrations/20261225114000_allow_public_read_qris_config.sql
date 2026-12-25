-- Allow public checkout page to read QRIS configuration

drop policy if exists "Public can read QRIS config" on public.qris_config;
create policy "Public can read QRIS config"
  on public.qris_config for select
  to anon
  using (true);

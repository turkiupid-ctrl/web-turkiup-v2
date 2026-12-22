# TurkiUp WhatsApp CRM (`apps/wa-crm`)

Aplikasi WhatsApp CRM internal TurkiUp berbasis UI [template wa crm.html](./template%20wa%20crm.html), terintegrasi dengan **Omnichat API**, **Supabase Auth (Staff)**, **Supabase Database**, dan **Supabase Realtime**.

## 1. Struktur Integrasi

- **Frontend (`apps/wa-crm`)**: React + Tailwind CSS dengan login staff (`staff.is_active = true`), daftar obrolan real-time, kirim pesan teks & template Omnichat, Quick Reply, label CRM, catatan leads, serta assignment PIC staff.
- **Database (`supabase/migrations/20261221170000_create_wa_crm.sql`)**: Tabel `wa_contacts`, `wa_messages`, `wa_templates`, dan `wa_quick_replies` lengkap dengan RLS staff dan Supabase Realtime.
- **Edge Function Kirim Pesan (`supabase/functions/omnichat-send/index.ts`)**: Memanggil `https://app.omnichat.id/api/whatsapp/send-message` (`method: "text"` dan `method: "template"`) menggunakan secret server-side agar `api_key` tidak terekspos ke browser.
- **Edge Function Webhook Masuk (`supabase/functions/omnichat-webhook/index.ts`)**: Menerima POST JSON `message.received` dari Omnichat, menyimpan kontak & pesan ke Supabase, dan membalas HTTP `200`.

## 2. Konfigurasi Environment

Salin `.env.example` menjadi `.env` di `apps/wa-crm/.env`:

```env
REACT_APP_SUPABASE_URL=https://<project-ref>.supabase.co
REACT_APP_SUPABASE_ANON_KEY=<supabase-anon-key>
REACT_APP_OMNICHAT_DEVICE_LABEL=TurkiUp Main WhatsApp
```

## 3. Deploy Supabase Migration & Edge Functions

1. Jalankan migration `20261221170000_create_wa_crm.sql` ke project Supabase Anda.
2. Set Edge Function Secrets untuk Omnichat:

```bash
supabase secrets set OMNICHAT_API_KEY=<api_key_anda> OMNICHAT_DEVICE_KEY=<device_key_anda>
# Opsional untuk verifikasi tambahan webhook:
supabase secrets set OMNICHAT_WEBHOOK_SECRET=<secret_bebas>
```

3. Deploy kedua Edge Function (perhatikan `--no-verify-jwt` untuk webhook karena Omnichat tidak mengirim JWT Supabase):

```bash
supabase functions deploy omnichat-send
supabase functions deploy omnichat-webhook --no-verify-jwt
```

4. Salin URL Webhook berikut ke pengaturan **Webhook URL** di dashboard Omnichat:

```text
https://<project-ref>.supabase.co/functions/v1/omnichat-webhook
```
(Jika memakai `OMNICHAT_WEBHOOK_SECRET`, tambahkan `?secret=<secret_bebas>` di ujung URL).

## 4. Menjalankan Lokal

```bash
npm --prefix apps/wa-crm start
```

## 5. Mengaktifkan Web Push Notifikasi HP (Saat Aplikasi Ditutup / Layar Terkunci)

1. Jalankan migration [20261221212000_create_wa_push_subscriptions.sql](../../supabase/migrations/20261221212000_create_wa_push_subscriptions.sql) di Supabase SQL Editor.
2. Generate VAPID keys:
   ```powershell
   npx web-push generate-vapid-keys
   ```
3. Simpan `Public Key` ke `apps/wa-crm/.env` sebagai `REACT_APP_VAPID_PUBLIC_KEY`.
4. Simpan `Public Key` dan `Private Key` ke Supabase Edge Function Secrets (`VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT=mailto:admin@turkiup.id`), lalu deploy ulang `omnichat-webhook --no-verify-jwt`.
5. Buka menu **Profil & Webhook → Preferensi → Aktifkan Notifikasi HP / Browser**.

## 6. Penyimpanan Lampiran di Cloudflare R2

1. Deploy worker di `cloudflare-r2-upload/`:
   ```powershell
   cd cloudflare-r2-upload
   npx wrangler deploy
   ```
2. Isi URL worker ke `REACT_APP_R2_UPLOAD_URL` di `apps/wa-crm/.env` dan Vercel Environment Variables (`wa.turkiup.id`).



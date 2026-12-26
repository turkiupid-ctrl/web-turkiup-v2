import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
const corsHeaders = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type" };
const json = (body: Record<string, unknown>, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });
Deno.serve(async (request) => {
  if (request.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (request.method !== "POST") return json({ error: "Method not allowed" }, 405);
  const payload = await request.json().catch(() => null) as Record<string, unknown> | null;
  const email = typeof payload?.email === "string" ? payload.email.trim().toLowerCase() : "";
  const phone = typeof payload?.phone === "string" ? payload.phone.replace(/\D/g, "") : "";
  if (!email || !phone || !/^\d{9,15}$/.test(phone)) return json({ error: "Email atau nomor WhatsApp tidak valid" }, 400);
  const admin = createClient(Deno.env.get("SUPABASE_URL") || "", Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "");
  const { data: verification } = await admin.from("whatsapp_verifications").select("verified_at").eq("phone", phone).not("verified_at", "is", null).order("verified_at", { ascending: false }).limit(1).maybeSingle();
  if (!verification?.verified_at || Date.now() - new Date(verification.verified_at).getTime() > 15 * 60 * 1000) return json({ error: "Verifikasi WhatsApp sudah kedaluwarsa. Silakan verifikasi ulang." }, 400);
  const password = "TurkiUp2026";
  const { data: authResult, error: authError } = await admin.auth.admin.createUser({ email, password, email_confirm: true });
  if (authError || !authResult.user) return json({ error: authError?.message || "Gagal membuat akun" }, 400);
  const profile = { name: payload?.name, gender: payload?.gender, phone: `+${phone}`, email, country: payload?.country || "Indonesia", address: payload?.address, province: payload?.province, city: payload?.city, district: payload?.district, village: payload?.village, rt: payload?.rt, rw: payload?.rw, postal_code: payload?.postal_code, school: payload?.school, school_city: payload?.school_city, education_status: payload?.education_status, intake: payload?.intake, level: payload?.level, source: payload?.source, other_source: payload?.other_source, status: "Aktif", auth_user_id: authResult.user.id, must_reset_password: true };
  const { data: created, error: profileError } = await admin.from("users").insert(profile).select().single();
  if (profileError) { await admin.auth.admin.deleteUser(authResult.user.id); return json({ error: profileError.message }, 400); }
  const apiKey = Deno.env.get("OMNICHAT_API_KEY");
  const deviceKey = Deno.env.get("OMNICHAT_DEVICE_KEY");
  if (apiKey && deviceKey) {
    await fetch(Deno.env.get("OMNICHAT_SEND_URL") || "https://app.omnichat.id/api/whatsapp/send-message", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ api_key: apiKey, device_key: deviceKey, phone, type: "text", text: `Akun TurkiUp Anda berhasil dibuat. Email: ${email}. Password sementara: ${password}. Silakan login dan segera ganti password Anda.` }) });
  }
  return json({ user: created, password, temporary: true });
});


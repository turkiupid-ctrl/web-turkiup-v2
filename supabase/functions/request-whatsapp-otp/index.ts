import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
const corsHeaders = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type" };
const json = (body: Record<string, unknown>, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });
const hash = async (value: string) => { const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value)); return Array.from(new Uint8Array(bytes)).map((byte) => byte.toString(16).padStart(2, "0")).join(""); };
Deno.serve(async (request) => {
  if (request.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (request.method !== "POST") return json({ error: "Method not allowed" }, 405);
  const body = await request.json().catch(() => null) as { action?: string; phone?: string; code?: string } | null;
  const phone = (body?.phone || "").replace(/\D/g, "");
  if (!/^\d{9,15}$/.test(phone)) return json({ error: "Nomor WhatsApp tidak valid" }, 400);
  const admin = createClient(Deno.env.get("SUPABASE_URL") || "", Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "");
  if (body?.action === "verify") {
    const { data: row } = await admin.from("whatsapp_verifications").select("*").eq("phone", phone).is("verified_at", null).gt("expires_at", new Date().toISOString()).order("created_at", { ascending: false }).limit(1).maybeSingle();
    if (!row || row.attempts >= 5) return json({ error: "Kode tidak valid atau sudah kedaluwarsa" }, 400);
    if ((await hash(body.code || "")) !== row.code_hash) { await admin.from("whatsapp_verifications").update({ attempts: row.attempts + 1 }).eq("id", row.id); return json({ error: "Kode verifikasi salah" }, 400); }
    await admin.from("whatsapp_verifications").update({ verified_at: new Date().toISOString() }).eq("id", row.id);
    return json({ verified: true });
  }
  const { data: recent } = await admin.from("whatsapp_verifications").select("created_at").eq("phone", phone).order("created_at", { ascending: false }).limit(1).maybeSingle();
  if (recent && Date.now() - new Date(recent.created_at).getTime() < 60000) return json({ error: "Tunggu 60 detik sebelum mengirim kode lagi" }, 429);
  const code = String(Math.floor(1000 + Math.random() * 9000));
  const apiKey = Deno.env.get("OMNICHAT_API_KEY"); const deviceKey = Deno.env.get("OMNICHAT_DEVICE_KEY");
  if (!apiKey || !deviceKey) return json({ error: "Konfigurasi WhatsApp belum tersedia" }, 500);
  const response = await fetch(Deno.env.get("OMNICHAT_SEND_URL") || "https://app.omnichat.id/api/whatsapp/send-message", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ api_key: apiKey, device_key: deviceKey, phone, type: "text", text: `*${code}* adalah kode verifikasi Akun TurkiUp Anda. Kode ini berlaku selama 5 menit. Demi keamanan akun, jangan bagikan kode ini kepada siapa pun, termasuk pihak TurkiUp.` }) });
  const result = await response.json().catch(() => ({}));
  if (!response.ok || result.status === false) return json({ error: result.message || "Kode WhatsApp gagal dikirim" }, 502);
  await admin.from("whatsapp_verifications").insert({ phone, code_hash: await hash(code), expires_at: new Date(Date.now() + 300000).toISOString() });
  return json({ sent: true });
});


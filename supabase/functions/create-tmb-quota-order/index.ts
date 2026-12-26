import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const json = (body: Record<string, unknown>, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

const DEFAULT_ADMIN_FINANCE_PHONE = "628888056023";
const OMNICHAT_ENDPOINT =
  Deno.env.get("OMNICHAT_SEND_URL") ||
  "https://app.omnichat.id/api/whatsapp/send-message";

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }
  if (request.method !== "POST") {
    return json({ error: "Method not allowed" }, 405);
  }

  const authorization = request.headers.get("Authorization");
  if (!authorization?.startsWith("Bearer ")) {
    return json({ error: "Unauthorized" }, 401);
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
  const token = authorization.replace("Bearer ", "");
  const adminClient = createClient(supabaseUrl, serviceRoleKey);

  const {
    data: { user },
    error: userError,
  } = await adminClient.auth.getUser(token);

  if (userError || !user) {
    return json({ error: "Sesi pengguna tidak valid" }, 401);
  }

  const body = await request.json().catch(() => null) as {
    orderCode?: string;
    quotaAmount?: number;
    amount?: number;
    qrisPayload?: string;
    userName?: string;
  } | null;

  const orderCode = (body?.orderCode || "").trim();
  const quotaAmount = Number(body?.quotaAmount) || 3;
  const amount = Number(body?.amount) || 49000;
  const qrisPayload = (body?.qrisPayload || "").trim();

  if (!orderCode) {
    return json({ error: "orderCode wajib diisi" }, 400);
  }

  const { data: userProfile } = await adminClient
    .from("users")
    .select("name, email, phone")
    .eq("auth_user_id", user.id)
    .maybeSingle();

  const studentName =
    body?.userName?.trim() ||
    userProfile?.name ||
    user.user_metadata?.name ||
    user.email?.split("@")[0] ||
    "Siswa TurkiUp";
  const studentEmail = userProfile?.email || user.email || "-";
  const studentPhone = userProfile?.phone || "-";
  const adminPhone = (
    Deno.env.get("ADMIN_FINANCE_WHATSAPP") || DEFAULT_ADMIN_FINANCE_PHONE
  ).replace(/\D/g, "");

  const expiresAt = new Date(Date.now() + 15 * 60 * 1000).toISOString();

  const { data: orderRow, error: insertError } = await adminClient
    .from("tmb_quota_orders")
    .insert({
      order_code: orderCode,
      user_id: user.id,
      user_name: studentName,
      user_email: studentEmail,
      quota_amount: quotaAmount,
      amount,
      status: "pending",
      qris_payload: qrisPayload,
      admin_phone: adminPhone,
      expires_at: expiresAt,
    })
    .select("*")
    .single();

  if (insertError || !orderRow) {
    return json(
      { error: insertError?.message || "Gagal membuat order kuota tes" },
      500
    );
  }

  const apiKey = Deno.env.get("OMNICHAT_API_KEY");
  const deviceKey = Deno.env.get("OMNICHAT_DEVICE_KEY");
  let waSent = false;
  let waMessageId: string | null = null;
  let waError: string | null = null;

  if (apiKey && deviceKey && adminPhone) {
    const formattedPrice = amount.toLocaleString("id-ID");
    const messageText = [
      `*ORDER KUOTA TES MINAT BAKAT*`,
      `Kode Order: *${orderCode}*`,
      `Nama Siswa: ${studentName}`,
      `Email: ${studentEmail}`,
      `No. WA Siswa: ${studentPhone}`,
      `Paket: +${quotaAmount}x Kuota Tes`,
      `Total QRIS: *Rp ${formattedPrice}*`,
      ``,
      `Balas pesan ini dengan ketik *KONFIRMASI ${orderCode}* (atau balas *KONFIRMASI* / *LUNAS* / *OK* pada pesan ini) jika pembayaran sudah masuk.`,
    ].join("\n");

    try {
      const waResponse = await fetch(OMNICHAT_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          api_key: apiKey,
          device_key: deviceKey,
          phone: adminPhone,
          type: "text",
          text: messageText,
        }),
      });
      const waJson = await waResponse.json().catch(() => ({}));
      waSent = waResponse.ok && waJson?.status !== false;
      waMessageId =
        (typeof waJson?.message_id === "string" && waJson.message_id) ||
        (typeof waJson?.data?.message_id === "string" && waJson.data.message_id) ||
        (typeof waJson?.data?.id === "string" && waJson.data.id) ||
        null;

      if (waMessageId) {
        await adminClient
          .from("tmb_quota_orders")
          .update({ wa_message_id: waMessageId })
          .eq("id", orderRow.id);
      }
      if (!waSent) {
        waError = waJson?.message || "Gagal mengirim notifikasi WA ke admin keuangan";
      }
    } catch (err) {
      waError = err instanceof Error ? err.message : "Gagal menghubungi Omnichat";
    }
  }

  return json({
    order: { ...orderRow, wa_message_id: waMessageId },
    waSent,
    waError,
  });
});

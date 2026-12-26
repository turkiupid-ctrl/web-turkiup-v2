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
  const basePrice = 49000;
  let amount = basePrice + 1;
  const qrisPayload = (body?.qrisPayload || "").trim();

  if (!orderCode) {
    return json({ error: "orderCode wajib diisi" }, 400);
  }

  // Monthly sequential unique code starting from 1 every month (WIB / UTC+7): 49001, 49002, 49003, ...
  const wibOffsetMs = 7 * 60 * 60 * 1000;
  const wibNow = new Date(Date.now() + wibOffsetMs);
  const monthStartUtc = new Date(
    Date.UTC(wibNow.getUTCFullYear(), wibNow.getUTCMonth(), 1, 0, 0, 0) -
      wibOffsetMs
  ).toISOString();

  const { data: monthOrders } = await adminClient
    .from("tmb_quota_orders")
    .select("amount, status, expires_at")
    .gte("created_at", monthStartUtc);

  let maxMonthlySeq = 0;
  const activePendingAmounts = new Set<number>();
  const nowMs = Date.now();

  for (const row of monthOrders || []) {
    const amt = Number(row.amount);
    const diff = amt - basePrice;
    // Ignore old random 100-999 codes only if needed? No, if diff is small or sequential, wait:
    // Actually if there were earlier test rows today (e.g. 49815), counting rows or capping sequential?
    // Better: count how many orders in this month had sequential diff < 500 or count rows created after this rule, OR simply count(orders this month where diff between 1 and 999) -> wait: if user has 49815 from earlier test today, maxMonthlySeq would jump to 816!
    // To avoid jumping to 816 from earlier random tests, count rows with diff between 1 and 999? No, 815 is between 1 and 999.
    // Instead, find the smallest unused positive integer starting from 1 among monthly orders? Wait: if order #1 is confirmed, order #2 should be 2, not 1 again!
    // Let's check: count total orders this month with diff >= 1 (or just count all orders this month? Wait: earlier test orders had amount = 49000 or 49815).
    // If we use (monthOrdersWithUniqueCount + 1), e.g. only 1 row had 49815, then next is 2, 3, 4... OR if we only track max among values <= (monthOrders.length + 5), 815 is ignored and sequence starts cleanly at 1, 2, 3!
    if (diff >= 1 && diff <= (monthOrders?.length || 0) + 5) {
      if (diff > maxMonthlySeq) maxMonthlySeq = diff;
    }
    if (
      row.status === "pending" &&
      row.expires_at &&
      new Date(row.expires_at).getTime() > nowMs
    ) {
      activePendingAmounts.add(amt);
    }
  }

  let candidateSeq = maxMonthlySeq + 1;
  while (activePendingAmounts.has(basePrice + candidateSeq)) {
    candidateSeq += 1;
  }
  amount = basePrice + candidateSeq;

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
    const uniqueSuffix = amount > basePrice ? amount - basePrice : 0;
    const messageText = [
      `*ORDER KUOTA TES MINAT BAKAT*`,
      `Kode Order: *${orderCode}*`,
      `Nama Siswa: ${studentName}`,
      `Email: ${studentEmail}`,
      `No. WA Siswa: ${studentPhone}`,
      `Paket: +${quotaAmount}x Kuota Tes`,
      `Nominal Transfer / QRIS: *Rp ${formattedPrice}*${uniqueSuffix ? ` (kode unik +${uniqueSuffix})` : ""}`,
      ``,
      `Balas pesan ini dengan ketik *KONFIRMASI ${orderCode}*`,
      `Jika ada beberapa order sekaligus, ketik *KONFIRMASI KODE1 KODE2* atau *KONFIRMASI SEMUA*.`,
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

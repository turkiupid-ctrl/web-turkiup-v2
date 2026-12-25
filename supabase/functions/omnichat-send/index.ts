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
    return json(
      { error: `Unauthorized: ${userError?.message || "Invalid session token"}` },
      401,
    );
  }

  const { data: staff, error: staffError } = await adminClient
    .from("staff")
    .select("id, name, role, is_active")
    .eq("auth_user_id", user.id)
    .maybeSingle();

  if (staffError || !staff?.is_active) {
    return json({ error: "Hanya staff aktif yang dapat mengirim pesan" }, 403);
  }

  if (staff.role !== "Super Admin") {
    const { data: allowedRow } = await adminClient
      .from("wa_crm_allowed_staff")
      .select("staff_id")
      .eq("staff_id", staff.id)
      .maybeSingle();
    if (!allowedRow) {
      return json({ error: "Akun staff ini belum diberi akses WhatsApp CRM" }, 403);
    }
  }

  const apiKey = Deno.env.get("OMNICHAT_API_KEY");
  const deviceKey = Deno.env.get("OMNICHAT_DEVICE_KEY");
  if (!apiKey || !deviceKey) {
    return json(
      {
        error:
          "OMNICHAT_API_KEY atau OMNICHAT_DEVICE_KEY belum dikonfigurasi di Supabase Edge Function Secrets.",
      },
      500,
    );
  }

  let body: {
    contactId?: string;
    phone?: string;
    isGroup?: boolean;
    method?: "text" | "template";
    text?: string;
    mediaUrl?: string | null;
    msgType?: string;
    filename?: string;
    mimetype?: string;
    templateId?: string;
    variables?: Record<string, string>;
    replyToId?: string | null;
    replyToPreview?: { author: string; text: string } | null;
  };

  try {
    body = await request.json();
  } catch {
    return json({ error: "Invalid request body" }, 400);
  }

  const method = body.method === "template" ? "template" : "text";
  const text = (body.text ?? "").trim();
  const mediaUrl = (body.mediaUrl ?? "").trim() || null;
  const mediaType =
    body.msgType && ["image", "document", "audio", "video"].includes(body.msgType)
      ? body.msgType
      : null;
  const templateId = (body.templateId ?? "").trim();
  const variables = body.variables ?? {};

  if (method === "text" && !text && !mediaUrl) {
    return json({ error: "Isi pesan atau lampiran tidak boleh kosong" }, 400);
  }
  if (method === "template" && !templateId) {
    return json({ error: "Template ID wajib diisi untuk method template" }, 400);
  }

  let contactId = body.contactId;
  let targetPhone = (body.phone ?? "").trim();
  let isGroup = Boolean(body.isGroup);

  if (contactId) {
    const { data: contact } = await adminClient
      .from("wa_contacts")
      .select("id, phone, is_group")
      .eq("id", contactId)
      .maybeSingle();
    if (!contact) {
      return json({ error: "Kontak tidak ditemukan" }, 404);
    }
    targetPhone = contact.phone;
    isGroup = contact.is_group;
  } else if (targetPhone) {
    isGroup = isGroup || targetPhone.endsWith("@g.us");
    const { data: existing } = await adminClient
      .from("wa_contacts")
      .select("id, phone, is_group")
      .eq("phone", targetPhone)
      .maybeSingle();
    if (existing) {
      contactId = existing.id;
      isGroup = existing.is_group;
    } else {
      const { data: created, error: createErr } = await adminClient
        .from("wa_contacts")
        .insert({
          phone: targetPhone,
          jid: isGroup ? targetPhone : `${targetPhone}@s.whatsapp.net`,
          name: targetPhone,
          is_group: isGroup,
        })
        .select("id")
        .single();
      if (createErr || !created) {
        return json({ error: createErr?.message ?? "Gagal membuat kontak" }, 500);
      }
      contactId = created.id;
    }
  } else {
    return json({ error: "contactId atau phone wajib diisi" }, 400);
  }

  let omnichatPayload: Record<string, unknown>;
  if (method === "template") {
    omnichatPayload = {
      phone: targetPhone,
      device_key: deviceKey,
      api_key: apiKey,
      method: "template",
      template: templateId,
      is_group: isGroup,
      variables,
    };
  } else if (mediaUrl && mediaType) {
    omnichatPayload = {
      phone: targetPhone,
      device_key: deviceKey,
      api_key: apiKey,
      type: mediaType,
      url: mediaUrl,
      is_group: isGroup,
      ...(text ? { caption: text } : {}),
      ...(mediaType === "document"
        ? {
            filename: body.filename || "dokumen",
            mimetype: body.mimetype || "application/pdf",
          }
        : {}),
      ...(mediaType === "audio"
        ? { mimetype: body.mimetype || "audio/mp4" }
        : {}),
    };
  } else {
    omnichatPayload = {
      phone: targetPhone,
      device_key: deviceKey,
      api_key: apiKey,
      method: "text",
      text,
      is_group: isGroup,
    };
  }

  let sendStatus: "sent" | "failed" = "sent";
  let errorMessage: string | null = null;
  let omnichatResponse: Record<string, unknown> = {};

  try {
    const resp = await fetch(OMNICHAT_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(omnichatPayload),
    });

    const respText = await resp.text();
    try {
      omnichatResponse = JSON.parse(respText);
    } catch {
      omnichatResponse = { raw: respText };
    }

    if (!resp.ok || omnichatResponse.status === false) {
      sendStatus = "failed";
      errorMessage =
        (typeof omnichatResponse.message === "string" && omnichatResponse.message) ||
        (typeof omnichatResponse.error === "string" && omnichatResponse.error) ||
        (typeof omnichatResponse.raw === "string" && omnichatResponse.raw.slice(0, 120)) ||
        `HTTP ${resp.status} dari Omnichat`;
    }
  } catch (err) {
    sendStatus = "failed";
    errorMessage = err instanceof Error ? err.message : "Gagal menghubungi Omnichat API";
  }

  const displayText =
    method === "template"
      ? text || `[Template: ${templateId}]`
      : mediaUrl && mediaType
        ? text || body.filename || `[${mediaType.toUpperCase()}]`
        : text;

  const externalMessageId =
    typeof omnichatResponse.message_id === "string" && omnichatResponse.message_id.trim()
      ? omnichatResponse.message_id.trim()
      : null;

  const nowIso = new Date().toISOString();
  const { data: savedMessage, error: insertErr } = await adminClient
    .from("wa_messages")
    .insert({
      contact_id: contactId,
      external_message_id: externalMessageId,
      direction: "outbound",
      sender_name: staff.name || "Staff",
      staff_id: staff.id,
      type: mediaType || method,
      text: displayText,
      media_url: mediaUrl,
      template_id: method === "template" ? templateId : null,
      template_variables: method === "template" ? variables : null,
      reply_to_id: body.replyToId ?? null,
      reply_to_preview: body.replyToPreview ?? null,
      status: sendStatus,
      error_message: errorMessage,
      raw_payload: omnichatResponse,
      created_at: nowIso,
    })
    .select("*")
    .single();

  if (insertErr) {
    return json({ error: insertErr.message }, 500);
  }

  await adminClient
    .from("wa_contacts")
    .update({
      last_message_text: displayText,
      last_message_at: nowIso,
      unread_count: 0,
      updated_at: nowIso,
    })
    .eq("id", contactId);

  if (sendStatus === "failed") {
    return json(
      {
        ok: false,
        error: errorMessage,
        message: savedMessage,
        omnichatResponse,
      },
      502,
    );
  }

  return json({ ok: true, message: savedMessage, omnichatResponse }, 200);
});

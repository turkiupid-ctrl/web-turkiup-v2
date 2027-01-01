import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import webpush from "npm:web-push@3.6.7";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const json = (body: Record<string, unknown>, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

function normalizePhone(rawFrom?: string | null, rawJid?: string | null): {
  phone: string;
  jid: string | null;
  isGroup: boolean;
} {
  const source = (rawFrom || rawJid || "").trim();
  const isGroup =
    source.endsWith("@g.us") ||
    (rawJid ? rawJid.endsWith("@g.us") : false) ||
    source.includes("-");

  if (isGroup) {
    const groupId = source.includes("@g.us") ? source : `${source}@g.us`;
    return { phone: groupId, jid: groupId, isGroup: true };
  }

  const stripped = source.replace(/@s\.whatsapp\.net$/i, "").replace(/[^\d]/g, "");
  const phone = stripped || source;
  const jid = rawJid || (phone ? `${phone}@s.whatsapp.net` : null);
  return { phone, jid, isGroup: false };
}

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }
  if (request.method !== "POST") {
    return json({ error: "Method not allowed" }, 405);
  }

  const expectedSecret = Deno.env.get("OMNICHAT_WEBHOOK_SECRET");
  if (expectedSecret) {
    const url = new URL(request.url);
    const provided =
      url.searchParams.get("secret") || request.headers.get("x-webhook-secret");
    if (provided !== expectedSecret) {
      return json({ error: "Invalid webhook secret" }, 401);
    }
  }

  let payload: Record<string, unknown>;
  try {
    payload = await request.json();
  } catch {
    return json({ error: "Invalid JSON payload" }, 400);
  }

  const expectedDeviceKey = Deno.env.get("OMNICHAT_DEVICE_KEY");
  const incomingDeviceKey =
    typeof payload.device_key === "string" ? payload.device_key.trim() : "";
  if (expectedDeviceKey && incomingDeviceKey && incomingDeviceKey !== expectedDeviceKey) {
    return json({ ok: true, ignored: "device_key mismatch" }, 200);
  }

  const rawFrom =
    typeof payload.from === "string"
      ? payload.from
      : typeof payload.phone === "string"
        ? payload.phone
        : typeof payload.sender === "string"
          ? payload.sender
          : "";
  const rawJid = typeof payload.jid === "string" ? payload.jid : "";
  const { phone, jid, isGroup } = normalizePhone(rawFrom, rawJid);

  if (!phone) {
    return json({ ok: true, ignored: "missing sender phone/jid" }, 200);
  }

  const senderName =
    (typeof payload.from_name === "string" && payload.from_name.trim()) ||
    (typeof payload.name === "string" && payload.name.trim()) ||
    (typeof payload.push_name === "string" && payload.push_name.trim()) ||
    phone;

  const eventName =
    typeof payload.event === "string" ? payload.event.toLowerCase() : "";
  const isRevokeEvent =
    eventName.includes("delete") ||
    eventName.includes("revoke") ||
    payload.deleted === true ||
    payload.type === "revoked" ||
    payload.type === "protocol";

  const isEditEvent =
    eventName.includes("edit") ||
    payload.edited === true ||
    payload.type === "edited";

  const messageText =
    (typeof payload.text === "string" && payload.text) ||
    (typeof payload.message === "string" && payload.message) ||
    "";

  const mediaUrl =
    typeof payload.media_url === "string" && payload.media_url.trim()
      ? payload.media_url.trim()
      : null;

  const msgType =
    typeof payload.type === "string" && payload.type.trim()
      ? payload.type.trim()
      : mediaUrl
        ? "media"
        : "text";

  const externalMessageId =
    typeof payload.message_id === "string" && payload.message_id.trim()
      ? payload.message_id.trim()
      : null;

  const rawTs = typeof payload.timestamp === "number" ? payload.timestamp : null;
  const createdAt = rawTs
    ? new Date(rawTs > 1e12 ? rawTs : rawTs * 1000).toISOString()
    : new Date().toISOString();

  const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
  const adminClient = createClient(supabaseUrl, serviceRoleKey);

  if (isRevokeEvent || (!messageText.trim() && !mediaUrl)) {
    const targetId =
      (typeof payload.revoked_message_id === "string" && payload.revoked_message_id.trim()) ||
      (typeof payload.target_message_id === "string" && payload.target_message_id.trim()) ||
      (typeof payload.deleted_message_id === "string" && payload.deleted_message_id.trim()) ||
      externalMessageId;

    if (targetId) {
      const { data: targetMsg } = await adminClient
        .from("wa_messages")
        .select("id")
        .eq("external_message_id", targetId)
        .maybeSingle();

      if (targetMsg) {
        await adminClient
          .from("wa_messages")
          .update({ deleted_for_everyone: true })
          .eq("id", targetMsg.id);
        return json({ ok: true, handled: "marked_deleted_by_id" }, 200);
      }
    }

    if (isRevokeEvent || msgType === "text") {
      const { data: contact } = await adminClient
        .from("wa_contacts")
        .select("id")
        .eq("phone", phone)
        .maybeSingle();

      if (contact) {
        const { data: latestInbound } = await adminClient
          .from("wa_messages")
          .select("id")
          .eq("contact_id", contact.id)
          .eq("direction", "inbound")
          .eq("deleted_for_everyone", false)
          .order("created_at", { ascending: false })
          .limit(1)
          .maybeSingle();

        if (latestInbound) {
          await adminClient
            .from("wa_messages")
            .update({ deleted_for_everyone: true })
            .eq("id", latestInbound.id);
          return json({ ok: true, handled: "marked_latest_inbound_deleted" }, 200);
        }
      }
    }

    return json({ ok: true, ignored: "empty or unhandled revoke message" }, 200);
  }

  const editTargetId =
    (typeof payload.edited_message_id === "string" && payload.edited_message_id.trim()) ||
    (typeof payload.target_message_id === "string" && payload.target_message_id.trim()) ||
    externalMessageId;

  if (editTargetId) {
    const { data: existingMsg } = await adminClient
      .from("wa_messages")
      .select("id, contact_id, text, raw_payload")
      .eq("external_message_id", editTargetId)
      .maybeSingle();

    if (existingMsg) {
      if (isEditEvent || (messageText && existingMsg.text !== messageText)) {
        const nextRaw = {
          ...(existingMsg.raw_payload && typeof existingMsg.raw_payload === "object"
            ? existingMsg.raw_payload
            : {}),
          edited: true,
          edited_by_sender: true,
          previous_text: existingMsg.text,
          edited_at: new Date().toISOString(),
          edit_payload: payload,
        };

        await adminClient
          .from("wa_messages")
          .update({
            text: messageText,
            raw_payload: nextRaw,
          })
          .eq("id", existingMsg.id);

        await adminClient
          .from("wa_contacts")
          .update({
            last_message_text: messageText,
            updated_at: new Date().toISOString(),
          })
          .eq("id", existingMsg.contact_id);

        return json({ ok: true, handled: "edited_by_sender" }, 200);
      }

      return json({ ok: true, deduplicated: true }, 200);
    }
  }

  const previewText =
    messageText || (mediaUrl ? `[${msgType.toUpperCase()}] Lampiran media` : "[Pesan]");

  const { data: existingContact } = await adminClient
    .from("wa_contacts")
    .select("id, name, unread_count, muted")
    .eq("phone", phone)
    .maybeSingle();

  let contactId: string;
  let isMuted = false;
  if (existingContact) {
    contactId = existingContact.id;
    isMuted = Boolean(existingContact.muted);
    const shouldUpdateName =
      senderName !== phone &&
      (existingContact.name === phone || !existingContact.name);

    await adminClient
      .from("wa_contacts")
      .update({
        ...(jid ? { jid } : {}),
        ...(shouldUpdateName ? { name: senderName } : {}),
        unread_count: (existingContact.unread_count ?? 0) + 1,
        last_message_text: previewText,
        last_message_at: createdAt,
        updated_at: new Date().toISOString(),
      })
      .eq("id", contactId);
  } else {
    const { data: createdContact, error: contactErr } = await adminClient
      .from("wa_contacts")
      .insert({
        phone,
        jid,
        name: senderName,
        is_group: isGroup,
        unread_count: 1,
        last_message_text: previewText,
        last_message_at: createdAt,
      })
      .select("id")
      .single();

    if (contactErr || !createdContact) {
      return json({ error: contactErr?.message ?? "Failed to create contact" }, 500);
    }
    contactId = createdContact.id;
  }

  const { error: msgErr } = await adminClient.from("wa_messages").insert({
    contact_id: contactId,
    external_message_id: externalMessageId,
    direction: "inbound",
    sender_name: senderName,
    type: msgType,
    text: messageText,
    media_url: mediaUrl,
    status: "read",
    raw_payload: payload,
    created_at: createdAt,
  });

  if (msgErr) {
    return json({ error: msgErr.message }, 500);
  }

  // Auto-confirm TMB Quota Order when finance admin replies to the order notification
  const trimmedReply = messageText.trim();
  const defaultAdminPhone = (
    Deno.env.get("ADMIN_FINANCE_WHATSAPP") || "628888056023"
  ).replace(/\D/g, "");

  const isConfirmKeyword =
    /^(konfirmasi|confirm|lunas|ok|oke|acc|setuju|berhasil|sudah|done|verified|verifikasi)\b/i.test(
      trimmedReply
    ) || /\bTMB-[A-Z0-9-]+\b/i.test(trimmedReply);

  if (trimmedReply && isConfirmKeyword) {
    const codeMatches = Array.from(
      new Set(
        (trimmedReply.match(/\bTMB-[A-Z0-9-]+\b/gi) || []).map((c) =>
          c.toUpperCase()
        )
      )
    );
    const isConfirmAll = /\bsemua\b/i.test(trimmedReply);
    const quotedId =
      (typeof payload.quoted_message_id === "string" && payload.quoted_message_id.trim()) ||
      (typeof payload.reply_to_message_id === "string" && payload.reply_to_message_id.trim()) ||
      (typeof payload.context_message_id === "string" && payload.context_message_id.trim()) ||
      null;

    let targetOrders: Array<Record<string, unknown>> = [];
    const isAdminSender =
      phone === defaultAdminPhone || phone.endsWith(defaultAdminPhone);

    if (codeMatches.length > 0) {
      const { data: byCodes } = await adminClient
        .from("tmb_quota_orders")
        .select("*")
        .in("order_code", codeMatches)
        .eq("status", "pending");
      targetOrders = byCodes || [];
    } else if (isConfirmAll && isAdminSender) {
      const { data: allPending } = await adminClient
        .from("tmb_quota_orders")
        .select("*")
        .eq("admin_phone", phone)
        .eq("status", "pending")
        .gt("expires_at", new Date().toISOString())
        .order("created_at", { ascending: true });
      targetOrders = allPending || [];
    } else if (quotedId) {
      const { data: byMsgId } = await adminClient
        .from("tmb_quota_orders")
        .select("*")
        .eq("wa_message_id", quotedId)
        .eq("status", "pending")
        .maybeSingle();
      if (byMsgId) targetOrders = [byMsgId];
    } else if (isAdminSender) {
      const { data: activePending } = await adminClient
        .from("tmb_quota_orders")
        .select("*")
        .eq("admin_phone", phone)
        .eq("status", "pending")
        .gt("expires_at", new Date().toISOString())
        .order("created_at", { ascending: false });

      if (activePending && activePending.length === 1) {
        targetOrders = [activePending[0]];
      } else if (activePending && activePending.length > 1) {
        const apiKey = Deno.env.get("OMNICHAT_API_KEY");
        const deviceKey = Deno.env.get("OMNICHAT_DEVICE_KEY");
        if (apiKey && deviceKey) {
          const listLines = activePending.map(
            (o) =>
              `• *${o.order_code}* — ${o.user_name} (*Rp ${Number(o.amount).toLocaleString("id-ID")}*)`
          );
          await fetch(
            Deno.env.get("OMNICHAT_SEND_URL") ||
              "https://app.omnichat.id/api/whatsapp/send-message",
            {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                api_key: apiKey,
                device_key: deviceKey,
                phone,
                type: "text",
                text: [
                  `Ada *${activePending.length} order* yang sedang menunggu konfirmasi:`,
                  ...listLines,
                  ``,
                  `Balas dengan *KONFIRMASI KODE1 KODE2* atau ketik *KONFIRMASI SEMUA* agar tidak tertukar.`,
                ].join("\n"),
              }),
            }
          ).catch(() => {});
        }
      }
    }

    const confirmedSummaries: string[] = [];

    for (const targetOrder of targetOrders) {
      const targetUserId = String(targetOrder.user_id);
      const quotaAdd = Number(targetOrder.quota_amount) || 3;
      const orderCode = String(targetOrder.order_code);

      const { data: updatedOrder } = await adminClient
        .from("tmb_quota_orders")
        .update({
          status: "confirmed",
          confirmed_by: `WhatsApp Admin (${phone})`,
          confirmed_at: new Date().toISOString(),
        })
        .eq("id", targetOrder.id)
        .eq("status", "pending")
        .select("id")
        .maybeSingle();

      if (updatedOrder) {
        const { data: existingQuota } = await adminClient
          .from("tmb_user_quotas")
          .select("quota")
          .eq("user_id", targetUserId)
          .maybeSingle();

        const nextQuota = (existingQuota?.quota ?? 1) + quotaAdd;
        if (existingQuota) {
          await adminClient
            .from("tmb_user_quotas")
            .update({ quota: nextQuota, updated_at: new Date().toISOString() })
            .eq("user_id", targetUserId);
        } else {
          await adminClient.from("tmb_user_quotas").insert({
            user_id: targetUserId,
            quota: nextQuota,
            next_reset_at: new Date(Date.now() + 14 * 86400000).toISOString(),
          });
        }

        confirmedSummaries.push(
          `• *${orderCode}* (${targetOrder.user_name}) — Rp ${Number(targetOrder.amount).toLocaleString("id-ID")} (+${quotaAdd}x)`
        );
      }
    }

    if (confirmedSummaries.length > 0) {
      const apiKey = Deno.env.get("OMNICHAT_API_KEY");
      const deviceKey = Deno.env.get("OMNICHAT_DEVICE_KEY");
      if (apiKey && deviceKey) {
        await fetch(
          Deno.env.get("OMNICHAT_SEND_URL") ||
            "https://app.omnichat.id/api/whatsapp/send-message",
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              api_key: apiKey,
              device_key: deviceKey,
              phone,
              type: "text",
              text: [
                `Konfirmasi berhasil untuk *${confirmedSummaries.length} order*:`,
                ...confirmedSummaries,
                `Kuota tes sudah otomatis aktif di Portal Siswa.`,
              ].join("\n"),
            }),
          }
        ).catch(() => {});
      }
    }
  }

  const vapidPublicKey = (Deno.env.get("VAPID_PUBLIC_KEY") || "").trim();
  const vapidPrivateKey = (Deno.env.get("VAPID_PRIVATE_KEY") || "").trim();
  const vapidSubject = (Deno.env.get("VAPID_SUBJECT") || "mailto:admin@turkiup.id").trim();

  if (!isMuted && vapidPublicKey && vapidPrivateKey) {
    try {
      webpush.setVapidDetails(vapidSubject, vapidPublicKey, vapidPrivateKey);
      const { data: subs } = await adminClient
        .from("wa_push_subscriptions")
        .select("id, endpoint, p256dh, auth");

      if (subs && subs.length > 0) {
        const pushPayload = JSON.stringify({
          title: senderName,
          body: previewText,
          url: `/?chat=${contactId}`,
          tag: `wa-chat-${contactId}`,
        });

        await Promise.allSettled(
          subs.map(async (sub) => {
            try {
              await webpush.sendNotification(
                {
                  endpoint: sub.endpoint,
                  keys: { p256dh: sub.p256dh, auth: sub.auth },
                },
                pushPayload,
                {
                  TTL: 86400,
                  urgency: "high",
                },
              );
            } catch (pushErr: unknown) {
              const statusCode =
                typeof pushErr === "object" && pushErr !== null && "statusCode" in pushErr
                  ? Number((pushErr as { statusCode?: number }).statusCode)
                  : 0;
              if (statusCode === 401 || statusCode === 403 || statusCode === 404 || statusCode === 410) {
                await adminClient
                  .from("wa_push_subscriptions")
                  .delete()
                  .eq("id", sub.id);
              } else {
                console.error("Web Push sendNotification error:", statusCode, pushErr);
              }
            }
          }),
        );
      }
    } catch (err) {
      console.error("Web Push dispatch error:", err);
    }
  }

  return json({ ok: true }, 200);
});

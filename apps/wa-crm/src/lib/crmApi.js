import { supabase } from "./supabaseClient";

export const LABEL_STYLES = {
  Penting: "bg-orange text-white",
  Mentor: "bg-lime text-navy",
  Beasiswa: "bg-navy text-lime",
  "Follow Up": "border border-orange bg-orange/10 text-orange",
  Selesai: "border border-line bg-mint text-navy",
};

export const DEFAULT_LABELS = [
  "Penting",
  "Mentor",
  "Beasiswa",
  "Follow Up",
  "Selesai",
];

export const EMOJIS = [
  "😊", "😂", "😍", "🥰", "😎", "🙏", "👍",
  "🔥", "🎉", "✨", "❤️", "💚", "🇹🇷", "🇮🇩",
  "📚", "✈️", "☕", "📝", "💡", "✅", "🚀",
  "🙌", "🤝", "🤔", "😅", "🤩", "📍", "🎓",
];

export const REACTION_SET = ["👍", "❤️", "😂", "😮", "😢", "🙏", "😊"];

export function getInitials(name) {
  if (!name) return "WA";
  const cleaned = String(name).trim();
  const words = cleaned.split(/\s+/).filter(Boolean);
  if (words.length === 1) return cleaned.slice(0, 2).toUpperCase();
  return words
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
}

export function normalizePhoneInput(raw) {
  const val = String(raw || "").trim();
  if (val.endsWith("@g.us")) return val;
  let digits = val.replace(/[^\d]/g, "");
  if (digits.startsWith("0")) {
    digits = "62" + digits.slice(1);
  }
  return digits || val;
}

export function formatTime(isoString) {
  if (!isoString) return "";
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleTimeString("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

export function formatDateLabel(isoString) {
  if (!isoString) return "Hari ini";
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "Hari ini";

  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const target = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const diffDays = Math.round((today - target) / 86400000);

  if (diffDays === 0) return "Hari ini";
  if (diffDays === 1) return "Kemarin";
  return date.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export async function fetchContacts() {
  const { data, error } = await supabase
    .from("wa_contacts")
    .select("*")
    .order("pinned", { ascending: false })
    .order("last_message_at", { ascending: false });
  if (error) throw error;
  return data || [];
}

export async function fetchMessages(contactId) {
  const { data, error } = await supabase
    .from("wa_messages")
    .select("*")
    .eq("contact_id", contactId)
    .order("created_at", { ascending: true });
  if (error) throw error;
  return data || [];
}

export async function markContactRead(contactId) {
  const { error } = await supabase
    .from("wa_contacts")
    .update({ unread_count: 0 })
    .eq("id", contactId);
  if (error) throw error;
}

export async function updateContact(contactId, patch) {
  const { data, error } = await supabase
    .from("wa_contacts")
    .update({ ...patch, updated_at: new Date().toISOString() })
    .eq("id", contactId)
    .select("*")
    .single();
  if (error) throw error;
  return data;
}

export async function upsertContact({ phone, name, role = "", isGroup = false }) {
  const normalized = normalizePhoneInput(phone);
  const groupFlag = isGroup || normalized.endsWith("@g.us");

  const { data: existing } = await supabase
    .from("wa_contacts")
    .select("*")
    .eq("phone", normalized)
    .maybeSingle();

  if (existing) {
    return existing;
  }

  const { data, error } = await supabase
    .from("wa_contacts")
    .insert({
      phone: normalized,
      jid: groupFlag ? normalized : `${normalized}@s.whatsapp.net`,
      name: name?.trim() || normalized,
      role: role?.trim() || "",
      is_group: groupFlag,
    })
    .select("*")
    .single();
  if (error) throw error;
  return data;
}

export async function uploadAttachment(contactId, file) {
  const r2UploadUrl = process.env.REACT_APP_R2_UPLOAD_URL;

  if (r2UploadUrl) {
    const {
      data: { session },
    } = await supabase.auth.getSession();
    const token = session?.access_token;
    if (!token) {
      throw new Error("Sesi login tidak ditemukan untuk upload ke Cloudflare R2.");
    }

    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
    const response = await fetch(r2UploadUrl, {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": file.type || "application/octet-stream",
        "X-File-Name": safeName,
        "X-Upload-Folder": `wa-crm/${contactId}`,
      },
      body: file,
    });

    const result = await response.json().catch(() => ({}));
    if (!response.ok || !result.publicUrl) {
      throw new Error(result.error || "Gagal mengupload lampiran ke Cloudflare R2");
    }
    return result.publicUrl;
  }

  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
  const filePath = `${contactId}/${Date.now()}-${safeName}`;

  const { error: uploadError } = await supabase.storage
    .from("wa-attachments")
    .upload(filePath, file, { upsert: false });

  if (uploadError) {
    throw new Error(
      `Gagal upload lampiran: ${uploadError.message}. Konfigurasikan REACT_APP_R2_UPLOAD_URL atau bucket wa-attachments.`
    );
  }

  const { data } = supabase.storage.from("wa-attachments").getPublicUrl(filePath);
  return data.publicUrl;
}

export async function sendOmnichatMessage({
  contactId,
  phone,
  isGroup,
  method = "text",
  text = "",
  mediaUrl = null,
  msgType = null,
  filename = null,
  mimetype = null,
  templateId = "",
  variables = {},
  replyToId = null,
  replyToPreview = null,
}) {
  const {
    data: { session: currentSession },
  } = await supabase.auth.getSession();

  let accessToken = currentSession?.access_token;
  if (!accessToken || (currentSession?.expires_at && currentSession.expires_at * 1000 < Date.now() + 30000)) {
    const { data: refreshed } = await supabase.auth.refreshSession();
    accessToken = refreshed?.session?.access_token || accessToken;
  }

  if (!accessToken) {
    throw new Error("Sesi login tidak ditemukan. Silakan keluar lalu masuk kembali.");
  }

  const { data, error } = await supabase.functions.invoke("omnichat-send", {
    headers: { Authorization: `Bearer ${accessToken}` },
    body: {
      contactId,
      phone,
      isGroup,
      method,
      text,
      mediaUrl,
      msgType,
      filename,
      mimetype,
      templateId,
      variables,
      replyToId,
      replyToPreview,
    },
  });

  if (error) {
    let detailedMessage = error.message || "Gagal memanggil omnichat-send";
    try {
      if (error.context && typeof error.context.json === "function") {
        const errBody = await error.context.json();
        if (errBody?.error || errBody?.message) {
          detailedMessage = errBody.error || errBody.message;
        }
      }
    } catch {
      // Fallback to default message
    }
    if (String(detailedMessage).toLowerCase().includes("auth session missing")) {
      detailedMessage =
        "Sesi login sudah tidak aktif di server. Silakan klik 'Keluar dari Akun Staff' di menu Profil lalu login ulang.";
    }
    throw new Error(detailedMessage);
  }
  if (data && data.ok === false) {
    throw new Error(data.error || "Omnichat gagal mengirim pesan");
  }
  return data;
}

export async function updateMessageReaction(messageId, reaction) {
  const { data, error } = await supabase
    .from("wa_messages")
    .update({ reaction })
    .eq("id", messageId)
    .select("*")
    .single();
  if (error) throw error;
  return data;
}

export async function editMessageText(messageId, text, existingRawPayload = null) {
  const nextRawPayload = {
    ...(existingRawPayload && typeof existingRawPayload === "object"
      ? existingRawPayload
      : {}),
    edited: true,
    edited_at: new Date().toISOString(),
  };

  const { data, error } = await supabase
    .from("wa_messages")
    .update({ text, raw_payload: nextRawPayload })
    .eq("id", messageId)
    .select("*")
    .single();
  if (error) throw error;
  return data;
}

export async function softDeleteMessage(messageId) {
  const { data, error } = await supabase
    .from("wa_messages")
    .update({
      deleted_for_everyone: true,
      text: "Pesan ini telah dihapus",
      reaction: "",
    })
    .eq("id", messageId)
    .select("*")
    .single();
  if (error) throw error;
  return data;
}

export async function fetchTemplates() {
  const { data, error } = await supabase
    .from("wa_templates")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data || [];
}

export async function createTemplate({ name, omnichatTemplateId, bodyPreview, variables }) {
  const { data, error } = await supabase
    .from("wa_templates")
    .insert({
      name: name.trim(),
      omnichat_template_id: omnichatTemplateId.trim(),
      body_preview: bodyPreview.trim(),
      variables,
    })
    .select("*")
    .single();
  if (error) throw error;
  return data;
}

export async function deleteTemplate(id) {
  const { error } = await supabase.from("wa_templates").delete().eq("id", id);
  if (error) throw error;
}

export async function fetchQuickReplies() {
  const { data, error } = await supabase
    .from("wa_quick_replies")
    .select("*")
    .order("shortcut", { ascending: true });
  if (error) throw error;
  return data || [];
}

export async function createQuickReply({ shortcut, title, content }) {
  const normalizedShortcut = shortcut.trim().startsWith("/")
    ? shortcut.trim()
    : `/${shortcut.trim()}`;
  const { data, error } = await supabase
    .from("wa_quick_replies")
    .insert({
      shortcut: normalizedShortcut,
      title: title.trim(),
      content: content.trim(),
    })
    .select("*")
    .single();
  if (error) throw error;
  return data;
}

export async function deleteQuickReply(id) {
  const { error } = await supabase.from("wa_quick_replies").delete().eq("id", id);
  if (error) throw error;
}

export async function fetchStaffList() {
  const { data, error } = await supabase
    .from("staff")
    .select("id, name, email, role, is_active")
    .eq("is_active", true)
    .order("name", { ascending: true });
  if (error) throw error;
  return data || [];
}

export async function fetchAllowedStaffIds() {
  const { data, error } = await supabase
    .from("wa_crm_allowed_staff")
    .select("staff_id");
  if (error) throw error;
  return (data || []).map((row) => row.staff_id);
}

export async function setStaffCrmAccess(staffId, allowed) {
  if (allowed) {
    const { error } = await supabase
      .from("wa_crm_allowed_staff")
      .upsert({ staff_id: staffId }, { onConflict: "staff_id" });
    if (error) throw error;
  } else {
    const { error } = await supabase
      .from("wa_crm_allowed_staff")
      .delete()
      .eq("staff_id", staffId);
    if (error) throw error;
  }
}

export async function fetchDirectoryRecords(sourceType) {
  const tableMap = {
    customer: "customers",
    user: "users",
    peserta: "participants",
  };
  const table = tableMap[sourceType];
  if (!table) return [];

  const { data, error } = await supabase
    .from(table)
    .select("*")
    .order("created_at", { ascending: false })
    .limit(200);

  if (error) throw error;

  return (data || []).map((row) => {
    const rawPhone =
      row.phone || row.whatsapp || row.no_wa || row.phone_number || "";
    const normalizedPhone = rawPhone ? normalizePhoneInput(rawPhone) : "";
    const code =
      row.customer_code || row.user_code || row.participant_code || row.code || "";
    const displayName = row.name || row.full_name || row.email || code || "-";
    const roleLabel =
      sourceType === "customer"
        ? `Customer${code ? ` · ${code}` : ""}`
        : sourceType === "user"
          ? `User${code ? ` · ${code}` : ""}`
          : `Peserta${code ? ` · ${code}` : ""}`;

    return {
      id: row.id,
      name: displayName,
      code,
      email: row.email || "",
      phone: normalizedPhone,
      rawPhone,
      role: roleLabel,
    };
  });
}

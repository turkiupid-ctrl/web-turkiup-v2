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

// Waktu Indonesia Barat (UTC+7)
const WIB_OFFSET_MS = 7 * 60 * 60 * 1000;

function toWibParts(dateInput: Date | string) {
  const utcMs = new Date(dateInput).getTime();
  const wibDate = new Date(utcMs + WIB_OFFSET_MS);
  const year = wibDate.getUTCFullYear();
  const month = String(wibDate.getUTCMonth() + 1).padStart(2, "0");
  const day = String(wibDate.getUTCDate()).padStart(2, "0");
  return {
    dateStr: `${year}-${month}-${day}`,
    minutesOfDay: wibDate.getUTCHours() * 60 + wibDate.getUTCMinutes(),
  };
}

function diffDaysWib(fromDateStr: string, toDateStr: string): number {
  const [y1, m1, d1] = fromDateStr.split("-").map(Number);
  const [y2, m2, d2] = toDateStr.split("-").map(Number);
  const t1 = Date.UTC(y1, m1 - 1, d1);
  const t2 = Date.UTC(y2, m2 - 1, d2);
  return Math.round((t2 - t1) / 86400000);
}

function formatDateId(dateStr: string | null): string {
  if (!dateStr) return "-";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function normalizeWaPhone(rawPhone?: string | null): string {
  const digits = String(rawPhone || "").replace(/\D/g, "");
  if (!digits) return "";
  if (digits.startsWith("0")) return `62${digits.slice(1)}`;
  return digits;
}

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
  const apiKey = Deno.env.get("OMNICHAT_API_KEY");
  const deviceKey = Deno.env.get("OMNICHAT_DEVICE_KEY");

  if (!supabaseUrl || !serviceRoleKey || !apiKey || !deviceKey) {
    return json({ error: "Konfigurasi Supabase atau Omnichat belum lengkap" }, 500);
  }

  const adminClient = createClient(supabaseUrl, serviceRoleKey);
  const now = new Date();
  const nowWib = toWibParts(now);

  const [
    { data: reminders, error: remError },
    { data: schedules, error: schError },
    { data: universities, error: uniError },
    { data: users, error: usrError },
    { data: existingLogs },
  ] = await Promise.all([
    adminClient.from("portal_university_reminders").select("*"),
    adminClient
      .from("schedules")
      .select("id, university_id, intake, start_date, end_date, announcement_date, status, created_at, updated_at")
      .order("end_date", { ascending: true }),
    adminClient.from("universities").select("id, title, name, slug"),
    adminClient.from("users").select("auth_user_id, name, phone"),
    adminClient
      .from("portal_university_reminder_logs")
      .select("reminder_id, notification_type, target_date"),
  ]);

  if (remError || schError || uniError || usrError) {
    return json(
      {
        error:
          remError?.message ||
          schError?.message ||
          uniError?.message ||
          usrError?.message ||
          "Gagal memuat data reminder",
      },
      500
    );
  }

  const universityMap = new Map(
    (universities || []).map((u) => [String(u.id), u])
  );
  const userMap = new Map(
    (users || []).map((u) => [String(u.auth_user_id), u])
  );
  const scheduleByUni = new Map<string, Record<string, unknown>>();
  for (const s of schedules || []) {
    const key = String(s.university_id);
    if (!scheduleByUni.has(key)) {
      scheduleByUni.set(key, s);
    }
  }

  const sentSet = new Set(
    (existingLogs || []).map(
      (l) => `${l.reminder_id}:${l.notification_type}:${l.target_date || ""}`
    )
  );

  let sentCount = 0;
  const results: Array<Record<string, unknown>> = [];

  for (const reminder of reminders || []) {
    const campusId = String(reminder.campus_id);
    const schedule = scheduleByUni.get(campusId);
    if (!schedule) continue;

    const university = universityMap.get(campusId);
    const campusName =
      university?.title || university?.name || `Universitas #${campusId}`;
    const user = userMap.get(String(reminder.user_id));
    const phone = normalizeWaPhone(user?.phone);
    if (!phone) continue;

    const studentName = (user?.name || "Teman TurkiUp").split(" ")[0];
    const openDateStr = schedule.start_date ? String(schedule.start_date).slice(0, 10) : null;
    const closeDateStr = schedule.end_date ? String(schedule.end_date).slice(0, 10) : null;

    const createdWib = toWibParts(reminder.created_at);

    // 1. Notifikasi ketika admin baru menambahkan jadwal: dikirim H+1 setelah jadwal diupdate, pada jam & menit saat siswa mengaktifkan reminder
    if (!reminder.had_schedule_on_create) {
      const logKey = `${reminder.id}:schedule_added:`;
      const scheduleTimestamp = schedule.updated_at || schedule.created_at;
      const scheduleWib = scheduleTimestamp ? toWibParts(String(scheduleTimestamp)) : null;
      const daysSinceScheduleUpdate = scheduleWib
        ? diffDaysWib(scheduleWib.dateStr, nowWib.dateStr)
        : 1;
      const isScheduleAddedReady =
        daysSinceScheduleUpdate > 1 ||
        (daysSinceScheduleUpdate === 1 && nowWib.minutesOfDay >= createdWib.minutesOfDay);

      if (!sentSet.has(logKey) && isScheduleAddedReady) {
        const msgText = [
          `*Update Jadwal Pendaftaran — TurkiUp*`,
          `Halo ${studentName}! Jadwal pendaftaran untuk *${campusName}* baru saja ditambahkan oleh admin.`,
          `• Buka: ${formatDateId(openDateStr)}`,
          `• Tutup: *${formatDateId(closeDateStr)}*`,
          ``,
          `Kamu akan menerima pengingat otomatis kembali pada H-14, H-7, dan H-3 sebelum pendaftaran ditutup.`,
        ].join("\n");

        const waRes = await fetch(OMNICHAT_ENDPOINT, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            api_key: apiKey,
            device_key: deviceKey,
            phone,
            type: "text",
            text: msgText,
          }),
        });
        const waJson = await waRes.json().catch(() => ({}));
        const ok = waRes.ok && waJson?.status !== false;

        await adminClient.from("portal_university_reminder_logs").insert({
          reminder_id: reminder.id,
          user_id: reminder.user_id,
          campus_id: campusId,
          schedule_id: Number(schedule.id),
          notification_type: "schedule_added",
          target_date: closeDateStr,
          phone,
          status: ok ? "sent" : "failed",
          error_message: ok ? null : waJson?.message || "Gagal mengirim WA",
        });

        await adminClient
          .from("portal_university_reminders")
          .update({ had_schedule_on_create: true })
          .eq("id", reminder.id);

        sentSet.add(logKey);
        if (ok) sentCount += 1;
        results.push({ reminderId: reminder.id, type: "schedule_added", ok });
      }
    }

    // 2. Notifikasi H-14, H-7, H-3 sesuai jam user pertama kali mengaktifkan reminder
    if (!closeDateStr) continue;
    const daysRemaining = diffDaysWib(nowWib.dateStr, closeDateStr);
    const milestoneMap: Record<number, "h_14" | "h_7" | "h_3"> = {
      14: "h_14",
      7: "h_7",
      3: "h_3",
    };
    const notifType = milestoneMap[daysRemaining];
    if (!notifType) continue;

    // Kirim jika jam & menit saat ini sudah melewati (atau sama dengan) jam user mengklik reminder
    if (nowWib.minutesOfDay < createdWib.minutesOfDay) {
      continue;
    }

    const milestoneKey = `${reminder.id}:${notifType}:${closeDateStr}`;
    if (sentSet.has(milestoneKey)) continue;

    const msgText = [
      `*Pengingat Pendaftaran H-${daysRemaining} — TurkiUp*`,
      `Halo ${studentName}, pendaftaran *${campusName}* akan ditutup dalam *${daysRemaining} hari lagi* (Deadline: *${formatDateId(closeDateStr)}*).`,
      ``,
      `Pastikan dokumen pendaftaranmu sudah siap dan cek detail lengkapnya di Portal Siswa TurkiUp.`,
    ].join("\n");

    const waRes = await fetch(OMNICHAT_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        api_key: apiKey,
        device_key: deviceKey,
        phone,
        type: "text",
        text: msgText,
      }),
    });
    const waJson = await waRes.json().catch(() => ({}));
    const ok = waRes.ok && waJson?.status !== false;

    await adminClient.from("portal_university_reminder_logs").insert({
      reminder_id: reminder.id,
      user_id: reminder.user_id,
      campus_id: campusId,
      schedule_id: Number(schedule.id),
      notification_type: notifType,
      target_date: closeDateStr,
      phone,
      status: ok ? "sent" : "failed",
      error_message: ok ? null : waJson?.message || "Gagal mengirim WA",
    });

    sentSet.add(milestoneKey);
    if (ok) sentCount += 1;
    results.push({ reminderId: reminder.id, type: notifType, ok });
  }

  return json({
    checkedAt: now.toISOString(),
    wibDate: nowWib.dateStr,
    sentCount,
    results,
  });
});

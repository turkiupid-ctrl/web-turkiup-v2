import { supabase } from "./supabaseClient";

function urlBase64ToUint8Array(base64String) {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

export function isPushSupported() {
  return (
    typeof window !== "undefined" &&
    "Notification" in window &&
    "serviceWorker" in navigator
  );
}

export async function registerServiceWorker() {
  if (!("serviceWorker" in navigator)) return null;
  try {
    const registration = await navigator.serviceWorker.register("/sw.js");
    return registration;
  } catch {
    return null;
  }
}

export async function showSystemNotification({ title, body, tag }) {
  if (!isPushSupported() || Notification.permission !== "granted") return;

  try {
    const registration = await navigator.serviceWorker.getRegistration();
    if (registration) {
      await registration.showNotification(title, {
        body,
        icon: "/icon-192.png",
        badge: "/icon-192.png",
        tag: tag || "wa-crm-msg",
        renotify: true,
        vibrate: [200, 100, 200],
        silent: false,
      });
      return;
    }
  } catch {
    // Fallback to Notification constructor
  }

  try {
    new Notification(title, {
      body,
      icon: "/icon-192.png",
      tag: tag || "wa-crm-msg",
    });
  } catch {
    // Ignore if blocked
  }
}

export async function enableWebPush(staffId) {
  if (!isPushSupported()) {
    throw new Error("Browser/perangkat ini tidak mendukung notifikasi sistem.");
  }

  const permission = await Notification.requestPermission();
  if (permission !== "granted") {
    throw new Error("Izin notifikasi ditolak. Aktifkan izin notifikasi di pengaturan browser/HP.");
  }

  const registration = await registerServiceWorker();
  const vapidPublicKey = (process.env.REACT_APP_VAPID_PUBLIC_KEY || "").trim();

  if (!registration || !("PushManager" in window) || !vapidPublicKey) {
    return { mode: "local-only" };
  }

  const applicationServerKey = urlBase64ToUint8Array(vapidPublicKey);
  if (applicationServerKey.length !== 65 || applicationServerKey[0] !== 4) {
    throw new Error(
      "REACT_APP_VAPID_PUBLIC_KEY tidak valid (harus Public Key 65-byte ~87 karakter, bukan Private Key 43 karakter)."
    );
  }

  await navigator.serviceWorker.ready;
  let subscription = await registration.pushManager.getSubscription();
  if (subscription) {
    const existingKeyBuffer = subscription.options?.applicationServerKey;
    const existingKey = existingKeyBuffer ? new Uint8Array(existingKeyBuffer) : null;
    const keyMismatch =
      !existingKey ||
      existingKey.length !== applicationServerKey.length ||
      existingKey.some((byte, idx) => byte !== applicationServerKey[idx]);
    if (keyMismatch) {
      await subscription.unsubscribe();
      subscription = null;
    }
  }
  if (!subscription) {
    try {
      subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey,
      });
    } catch (subErr) {
      const msg = subErr instanceof Error ? subErr.message : String(subErr);
      const lower = msg.toLowerCase();
      if (lower.includes("permission denied")) {
        throw new Error(
          "Push ditolak browser: pastikan tidak memakai mode Incognito, izin Notifikasi di ikon gembok address bar bernilai Allow, dan layanan push browser (FCM/Google Services) aktif."
        );
      }
      if (lower.includes("push service error")) {
        throw new Error(
          "Gagal mendaftar ke layanan Push HP (FCM): pastikan tidak memakai DNS/AdBlocker pemblokir FCM, Google Play Services aktif, dan coba bersihkan cache/site data browser untuk wa.turkiup.id lalu sinkronkan ulang."
        );
      }
      throw subErr;
    }
  }

  const jsonSub = subscription.toJSON();
  const endpoint = jsonSub.endpoint;
  const p256dh = jsonSub.keys?.p256dh || "";
  const auth = jsonSub.keys?.auth || "";

  if (!endpoint || !p256dh || !auth) {
    throw new Error("Data push subscription tidak lengkap.");
  }

  const { error } = await supabase.from("wa_push_subscriptions").upsert(
    {
      staff_id: staffId,
      endpoint,
      p256dh,
      auth,
      user_agent: navigator.userAgent || "",
      updated_at: new Date().toISOString(),
    },
    { onConflict: "endpoint" }
  );

  if (error) throw error;
  return { mode: "web-push" };
}

export async function getPushStatusDetail() {
  if (!isPushSupported()) {
    return { permission: "unsupported", hasSubscription: false, hasVapidKey: false };
  }
  const permission = Notification.permission;
  const hasVapidKey = Boolean((process.env.REACT_APP_VAPID_PUBLIC_KEY || "").trim());
  let hasSubscription = false;
  if (permission === "granted") {
    try {
      const registration = await navigator.serviceWorker.getRegistration();
      const sub = await registration?.pushManager?.getSubscription();
      hasSubscription = Boolean(sub);
    } catch {
      hasSubscription = false;
    }
  }
  return { permission, hasSubscription, hasVapidKey };
}

export async function syncPushSubscriptionIfGranted(staffId) {
  if (!staffId || !isPushSupported() || Notification.permission !== "granted") {
    return null;
  }
  const vapidPublicKey = (process.env.REACT_APP_VAPID_PUBLIC_KEY || "").trim();
  if (!vapidPublicKey || !("PushManager" in window)) return null;
  try {
    return await enableWebPush(staffId);
  } catch {
    return null;
  }
}

export async function disableWebPush() {
  if (!("serviceWorker" in navigator)) return;
  try {
    const registration = await navigator.serviceWorker.getRegistration();
    const subscription = await registration?.pushManager?.getSubscription();
    if (subscription) {
      await supabase
        .from("wa_push_subscriptions")
        .delete()
        .eq("endpoint", subscription.endpoint);
      await subscription.unsubscribe();
    }
  } catch {
    // Non-blocking
  }
}

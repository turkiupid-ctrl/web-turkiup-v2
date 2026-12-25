import { useRef } from "react";
import { BellRing, Copy, LogOut, RotateCcw, Upload, Volume2, Webhook } from "lucide-react";
import { getInitials } from "../lib/crmApi";

export default function ProfileSettingsPanel({
  staff,
  enterToSend,
  onToggleEnterToSend,
  notificationsEnabled,
  onToggleNotifications,
  pushStatus,
  onEnablePush,
  customSoundName,
  onUploadSound,
  onTestSound,
  onResetSound,
  onCopyWebhook,
  onSignOut,
}) {
  const fileInputRef = useRef(null);
  const supabaseUrl = process.env.REACT_APP_SUPABASE_URL || "";
  const webhookUrl = supabaseUrl
    ? `${supabaseUrl.replace(/\/$/, "")}/functions/v1/omnichat-webhook`
    : "https://<project-ref>.supabase.co/functions/v1/omnichat-webhook";

  const deviceLabel =
    process.env.REACT_APP_OMNICHAT_DEVICE_LABEL || "TurkiUp Main WhatsApp";

  return (
    <div className="flex-1 overflow-y-auto p-4 space-y-4 thin-scroll">
      <div className="rounded-[24px] bg-navy p-6 text-paper">
        <div className="flex items-center gap-4">
          <span className="grid h-16 w-16 shrink-0 place-items-center rounded-full bg-lime font-display text-xl font-extrabold text-navy">
            {getInitials(staff?.name || staff?.email)}
          </span>
          <div className="min-w-0">
            <span className="inline-block rounded-full bg-lime px-2.5 py-0.5 font-body text-[10px] font-bold uppercase tracking-[0.12em] text-navy">
              {staff?.role || "Staff Aktif"}
            </span>
            <h3 className="mt-1.5 font-display text-lg font-bold text-paper truncate">
              {staff?.name || "Staff TurkiUp"}
            </h3>
            <p className="font-body text-xs text-zinc-300 truncate">
              {staff?.email}
            </p>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-line bg-white p-5 space-y-3">
        <div className="flex items-center gap-2">
          <Webhook className="h-4 w-4 text-orange" />
          <p className="font-body text-[11px] font-bold uppercase tracking-[0.16em] text-orange">
            Integrasi Omnichat Webhook
          </p>
        </div>
        <p className="font-body text-xs leading-relaxed text-slate2">
          Device aktif: <strong className="text-navy">{deviceLabel}</strong>.
          Salin URL berikut lalu tempel ke pengaturan Webhook URL di dashboard
          Omnichat agar pesan masuk otomatis tampil di CRM:
        </p>
        <div className="flex items-center gap-2 rounded-xl border border-line bg-paper p-2.5">
          <code className="flex-1 overflow-x-auto whitespace-nowrap font-mono text-[11px] text-navy no-scrollbar">
            {webhookUrl}
          </code>
          <button
            type="button"
            onClick={() => onCopyWebhook(webhookUrl)}
            className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-lime text-navy hover:opacity-90"
            title="Salin Webhook URL"
          >
            <Copy className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <div className="rounded-2xl border border-line bg-white p-5 space-y-3">
        <p className="font-body text-[11px] font-bold uppercase tracking-[0.18em] text-orange">
          Preferensi
        </p>
        <label className="flex cursor-pointer items-center justify-between">
          <span className="font-body text-sm font-bold text-navy">
            Notifikasi Pesan Masuk
          </span>
          <input
            type="checkbox"
            checked={notificationsEnabled}
            onChange={(e) => onToggleNotifications(e.target.checked)}
            className="h-4 w-4 accent-[#0B0D1A]"
          />
        </label>
        <label className="flex cursor-pointer items-center justify-between">
          <span className="font-body text-sm font-bold text-navy">
            Enter untuk Mengirim
          </span>
          <input
            type="checkbox"
            checked={enterToSend}
            onChange={(e) => onToggleEnterToSend(e.target.checked)}
            className="h-4 w-4 accent-[#0B0D1A]"
          />
        </label>

        <div className="border-t border-line pt-3 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="font-body text-xs font-bold text-navy">
              Nada Notifikasi
            </span>
            <span className="truncate font-body text-[11px] text-slate2 max-w-[160px]">
              {customSoundName || "Default (Chime)"}
            </span>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="audio/*"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) onUploadSound(file);
              e.target.value = "";
            }}
          />
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-full border border-line bg-paper px-3 py-1.5 font-body text-[11px] font-bold text-navy hover:bg-lime"
            >
              <Upload className="h-3.5 w-3.5" />
              Pilih Audio
            </button>
            <button
              type="button"
              onClick={onTestSound}
              className="inline-flex items-center gap-1.5 rounded-full border border-line bg-paper px-3 py-1.5 font-body text-[11px] font-bold text-navy hover:bg-lime"
            >
              <Volume2 className="h-3.5 w-3.5" />
              Tes Suara
            </button>
            {customSoundName && (
              <button
                type="button"
                onClick={onResetSound}
                className="inline-flex items-center gap-1 rounded-full border border-line bg-paper px-3 py-1.5 font-body text-[11px] font-bold text-slate2 hover:text-orange"
                title="Kembalikan ke nada default"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>
            )}
          </div>
        </div>

        <div className="border-t border-line pt-3 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="font-body text-xs font-bold text-navy">
              Notifikasi Bar HP / Browser
            </span>
            <span className="font-body text-[11px] font-bold text-orange">
              {pushStatus === "active"
                ? "Aktif (Push Server)"
                : pushStatus === "local-only"
                  ? "Lokal Saja (Belum Push)"
                  : pushStatus === "checking"
                    ? "Memeriksa..."
                    : "Belum aktif"}
            </span>
          </div>
          <p className="font-body text-[11px] leading-relaxed text-slate2">
            {pushStatus === "local-only"
              ? "Izin browser sudah aktif, tetapi Push Subscription server belum terdaftar (pastikan REACT_APP_VAPID_PUBLIC_KEY terpasang di Vercel lalu klik tombol di bawah)."
              : "Aktifkan agar pesan masuk tetap muncul di notification bar saat tab di-minimize, aplikasi ditutup, atau layar terkunci."}
          </p>
          <button
            type="button"
            onClick={onEnablePush}
            className="inline-flex items-center gap-1.5 rounded-full bg-lime px-3.5 py-2 font-body text-xs font-bold text-navy hover:opacity-90"
          >
            <BellRing className="h-3.5 w-3.5" />
            {pushStatus === "active"
              ? "Sinkronkan Ulang Notifikasi"
              : "Aktifkan Notifikasi HP / Browser"}
          </button>
        </div>
      </div>

      <button
        type="button"
        onClick={onSignOut}
        className="flex w-full items-center justify-center gap-2 rounded-full border border-line bg-white py-3 font-body text-xs font-bold text-navy transition-colors duration-300 hover:bg-navy hover:text-lime"
      >
        <LogOut className="h-4 w-4" />
        Keluar dari Akun Staff
      </button>
    </div>
  );
}

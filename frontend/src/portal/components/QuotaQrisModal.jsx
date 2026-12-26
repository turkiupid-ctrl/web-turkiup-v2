import { useCallback, useEffect, useMemo, useState } from "react";
import { CheckCircle2, Clock, Loader2, QrCode, RefreshCw, X } from "lucide-react";
import { supabase } from "../../lib/supabaseClient";
import {
  buildAutoQrisPayload,
  buildDynamicQrisPayload,
  buildQrisImageUrl,
} from "../../lib/qris";

const QUOTA_PACKAGE_PRICE = 49000;
const QUOTA_PACKAGE_AMOUNT = 3;
const QRIS_EXPIRY_SECONDS = 15 * 60;
const CONFIRM_UNLOCK_SECONDS = 5 * 60;

function formatTimer(totalSeconds) {
  const safe = Math.max(0, totalSeconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export default function QuotaQrisModal({
  open,
  onClose,
  onConfirmPayment,
  onAdminConfirmed,
}) {
  const [loading, setLoading] = useState(false);
  const [qrisPayload, setQrisPayload] = useState("");
  const [displayAmount, setDisplayAmount] = useState(QUOTA_PACKAGE_PRICE);
  const [orderRecord, setOrderRecord] = useState(null);
  const [isConfirmedByAdmin, setIsConfirmedByAdmin] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [secondsLeft, setSecondsLeft] = useState(QRIS_EXPIRY_SECONDS);
  const [generationKey, setGenerationKey] = useState(0);

  const generateQrisSession = useCallback(async (isActiveRef) => {
    setLoading(true);
    setSubmitError("");
    setIsConfirmedByAdmin(false);
    setOrderRecord(null);
    setSecondsLeft(QRIS_EXPIRY_SECONDS);

    const orderCode = `TMB-${Date.now().toString(36).toUpperCase().slice(-6)}`;
    const initialAmount = QUOTA_PACKAGE_PRICE + 1;
    setDisplayAmount(initialAmount);

    let baseStaticQris = "";
    let finalPayload = buildAutoQrisPayload(initialAmount, orderCode);

    if (!supabase) {
      if (isActiveRef.current) {
        setQrisPayload(finalPayload);
        setLoading(false);
      }
      return;
    }

    try {
      const { data: qrisRow, error: qrisErr } = await supabase
        .from("qris_config")
        .select("payload")
        .eq("id", "default")
        .maybeSingle();

      if (!isActiveRef.current) return;

      if (!qrisErr && qrisRow?.payload) {
        baseStaticQris = qrisRow.payload;
        try {
          finalPayload = buildDynamicQrisPayload(baseStaticQris, initialAmount);
        } catch {
          // keep auto-generated payload
        }
      }

      const { data: fnData, error: fnError } = await supabase.functions.invoke(
        "create-tmb-quota-order",
        {
          body: {
            orderCode,
            quotaAmount: QUOTA_PACKAGE_AMOUNT,
            qrisPayload: finalPayload,
          },
        }
      );

      if (!isActiveRef.current) return;

      if (!fnError && fnData?.order) {
        const finalAmt = Number(fnData.order.amount) || initialAmount;
        setDisplayAmount(finalAmt);
        if (finalAmt !== initialAmount) {
          try {
            finalPayload = baseStaticQris
              ? buildDynamicQrisPayload(baseStaticQris, finalAmt)
              : buildAutoQrisPayload(finalAmt, orderCode);
          } catch {
            finalPayload = buildAutoQrisPayload(finalAmt, orderCode);
          }
          await supabase
            .from("tmb_quota_orders")
            .update({ qris_payload: finalPayload })
            .eq("id", fnData.order.id);
        }
        setOrderRecord(fnData.order);
      }

      setQrisPayload(finalPayload);
    } catch {
      if (isActiveRef.current) {
        setQrisPayload(finalPayload);
      }
    } finally {
      if (isActiveRef.current) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    const isActiveRef = { current: true };
    generateQrisSession(isActiveRef);
    return () => {
      isActiveRef.current = false;
    };
  }, [open, generationKey, generateQrisSession]);

  useEffect(() => {
    if (!open || loading || secondsLeft <= 0 || isConfirmedByAdmin) return undefined;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [open, loading, secondsLeft, isConfirmedByAdmin]);

  // Listen for admin confirmation via Supabase Realtime + polling fallback
  useEffect(() => {
    if (!open || !supabase || !orderRecord?.id || isConfirmedByAdmin) return undefined;
    let active = true;

    const handleConfirmedOrder = (row) => {
      if (!active || row?.status !== "confirmed") return;
      setIsConfirmedByAdmin(true);
      setOrderRecord(row);
      if (onAdminConfirmed) {
        onAdminConfirmed({
          orderCode: row.order_code,
          quotaAdded: row.quota_amount || QUOTA_PACKAGE_AMOUNT,
          price: row.amount || QUOTA_PACKAGE_PRICE,
        });
      }
    };

    const channel = supabase
      .channel(`tmb-order-${orderRecord.id}`)
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "tmb_quota_orders",
          filter: `id=eq.${orderRecord.id}`,
        },
        (payload) => {
          handleConfirmedOrder(payload.new);
        }
      )
      .subscribe();

    const pollInterval = setInterval(async () => {
      const { data } = await supabase
        .from("tmb_quota_orders")
        .select("*")
        .eq("id", orderRecord.id)
        .maybeSingle();
      if (data?.status === "confirmed") {
        handleConfirmedOrder(data);
      }
    }, 4000);

    return () => {
      active = false;
      clearInterval(pollInterval);
      supabase.removeChannel(channel);
    };
  }, [open, orderRecord?.id, isConfirmedByAdmin, onAdminConfirmed]);

  const qrImageUrl = useMemo(
    () => buildQrisImageUrl(qrisPayload, 260),
    [qrisPayload]
  );

  if (!open) return null;

  const elapsedSeconds = QRIS_EXPIRY_SECONDS - secondsLeft;
  const unlockRemainingSeconds = Math.max(0, CONFIRM_UNLOCK_SECONDS - elapsedSeconds);
  const isExpired = secondsLeft <= 0 && !isConfirmedByAdmin;
  const canConfirm = !loading && !isExpired && unlockRemainingSeconds === 0;

  const handleConfirm = async () => {
    if (!canConfirm) return;
    setSubmitting(true);
    setSubmitError("");
    try {
      if (supabase && orderRecord?.id) {
        await supabase
          .from("tmb_quota_orders")
          .update({
            status: "confirmed",
            confirmed_by: "Manual Konfirmasi Siswa",
            confirmed_at: new Date().toISOString(),
          })
          .eq("id", orderRecord.id);
      }
      await onConfirmPayment({
        orderCode: orderRecord?.order_code,
        packageName: `Paket Tambahan Kuota Tes Minat (+${QUOTA_PACKAGE_AMOUNT}x)`,
        quotaAdded: QUOTA_PACKAGE_AMOUNT,
        price: displayAmount,
      });
      onClose();
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : "Gagal memproses pembayaran QRIS."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-navy/60 px-4 py-6 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="qris-modal-title"
      data-testid="quota-qris-modal"
    >
      <div className="relative w-full max-w-md rounded-3xl border border-line bg-white p-6 text-navy shadow-2xl sm:p-7">
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup popup pembayaran QRIS"
          className="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full border border-line bg-paper text-navy transition-colors hover:bg-navy hover:text-lime"
        >
          <X size={16} />
        </button>

        <div className="flex items-center gap-3">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-lime text-navy">
            {isConfirmedByAdmin ? <CheckCircle2 size={20} /> : <QrCode size={20} />}
          </span>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-orange">
              {isConfirmedByAdmin ? "Pembayaran Dikonfirmasi" : "Pembayaran QRIS"}
            </p>
            <h3 id="qris-modal-title" className="font-display text-xl font-bold">
              {isConfirmedByAdmin
                ? "Kuota Tes Berhasil Aktif!"
                : `Order Kuota Tes (+${QUOTA_PACKAGE_AMOUNT}x)`}
            </h3>
          </div>
        </div>

        <div className="mt-5 rounded-2xl border border-line bg-paper p-4">
          {orderRecord?.order_code && (
            <div className="mb-2 flex items-center justify-between text-xs">
              <span className="text-slate2">Kode Order</span>
              <span className="font-mono font-bold text-navy">
                {orderRecord.order_code}
              </span>
            </div>
          )}
          <div className="flex items-center justify-between text-sm">
            <span className="text-slate2">Paket Tambahan Kuota</span>
            <span className="font-bold text-navy">+{QUOTA_PACKAGE_AMOUNT}x Tes</span>
          </div>
          <div className="mt-2 flex items-center justify-between border-t border-line pt-2 text-sm">
            <span className="text-slate2">Total Pembayaran (Kode Unik)</span>
            <span className="font-display text-lg font-bold text-navy">
              Rp {displayAmount.toLocaleString("id-ID")}
            </span>
          </div>
        </div>

        <div className="mt-5 flex flex-col items-center rounded-2xl border border-line bg-paper p-5 text-center">
          {isConfirmedByAdmin ? (
            <div className="flex min-h-[220px] flex-col items-center justify-center gap-3 px-2">
              <span className="grid h-14 w-14 place-items-center rounded-full bg-lime text-navy">
                <CheckCircle2 size={28} />
              </span>
              <p className="font-display text-lg font-bold text-navy">
                Pembayaran Berhasil Diverifikasi!
              </p>
              <p className="text-xs leading-relaxed text-slate2">
                Admin Keuangan telah mengonfirmasi pembayaranmu. Kuota tes{" "}
                <strong className="text-navy">+{QUOTA_PACKAGE_AMOUNT}x</strong> sudah
                otomatis ditambahkan ke akunmu.
              </p>
            </div>
          ) : loading ? (
            <div className="flex h-[220px] flex-col items-center justify-center gap-2 text-xs text-slate2">
              <Loader2 size={24} className="animate-spin text-navy" />
              Membuat kode QRIS otomatis...
            </div>
          ) : isExpired ? (
            <div className="flex min-h-[220px] flex-col items-center justify-center gap-3 px-2 text-xs leading-relaxed">
              <p className="font-bold text-orange">Waktu Pembayaran Habis (15:00)</p>
              <p className="text-slate2">
                Kode QRIS telah kedaluwarsa. Buat ulang QRIS baru untuk melanjutkan pembayaran.
              </p>
              <button
                type="button"
                onClick={() => setGenerationKey((k) => k + 1)}
                className="inline-flex items-center gap-1.5 rounded-full bg-navy px-4 py-2 text-xs font-bold text-lime hover:bg-navy/90"
              >
                <RefreshCw size={13} /> Buat QRIS Baru
              </button>
            </div>
          ) : (
            <>
              <div
                className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-navy px-3.5 py-1 text-xs font-bold text-lime"
                data-testid="qris-expiry-timer"
              >
                <Clock size={13} />
                Batas bayar {formatTimer(secondsLeft)}
              </div>
              {qrImageUrl && (
                <img
                  src={qrImageUrl}
                  alt="QRIS Pembayaran Kuota Tes Minat Bakat"
                  className="h-[220px] w-[220px] rounded-xl border border-line bg-white p-2"
                />
              )}
              <p className="mt-3 text-xs text-slate2">
                Scan QRIS di atas menggunakan aplikasi e-wallet atau mobile banking
                (GoPay, OVO, DANA, ShopeePay, BCA, Mandiri, dll).
              </p>
            </>
          )}
        </div>

        {submitError && (
          <p className="mt-3 rounded-xl bg-orange/10 px-3.5 py-2 text-xs font-semibold text-orange">
            {submitError}
          </p>
        )}

        <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
          {isConfirmedByAdmin ? (
            <button
              type="button"
              onClick={onClose}
              className="inline-flex flex-1 items-center justify-center rounded-full bg-navy px-4 py-3 text-xs font-bold text-lime hover:bg-navy/90"
            >
              Selesai &amp; Mulai Tes
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={onClose}
                className="inline-flex flex-1 items-center justify-center rounded-full border border-line bg-white px-4 py-3 text-xs font-bold text-navy hover:bg-paper"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleConfirm}
                disabled={!canConfirm || submitting}
                data-testid="qris-confirm-btn"
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-navy px-4 py-3 text-xs font-bold text-lime transition-colors hover:bg-navy/90 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {submitting ? (
                  <>
                    <Loader2 size={14} className="animate-spin" /> Memproses...
                  </>
                ) : unlockRemainingSeconds > 0 && !isExpired ? (
                  <>
                    <Clock size={14} /> Saya Sudah Bayar ({formatTimer(unlockRemainingSeconds)})
                  </>
                ) : (
                  <>
                    <CheckCircle2 size={14} /> Saya Sudah Bayar
                  </>
                )}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

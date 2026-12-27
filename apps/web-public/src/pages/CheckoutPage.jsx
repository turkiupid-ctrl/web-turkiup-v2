import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  ArrowLeft,
  Building2,
  Check,
  CheckCircle2,
  Copy,
  MessageCircle,
  Minus,
  Plus,
  QrCode,
  ShieldCheck,
  Upload,
} from "lucide-react";
import { PACKAGES } from "../data/content";
import { supabase } from "../lib/supabaseClient";
import { useSeo } from "../lib/seo";

const ADMIN_WA = "6281222990164";

function parsePriceNumber(priceStr) {
  const digits = String(priceStr || "").replace(/[^\d]/g, "");
  return digits ? Number(digits) : 0;
}

function formatRupiah(amount) {
  return `Rp ${Number(amount || 0).toLocaleString("id-ID")}`;
}

function calculateCrc16(value) {
  let crc = 0xffff;
  for (let index = 0; index < value.length; index += 1) {
    crc ^= value.charCodeAt(index) << 8;
    for (let bit = 0; bit < 8; bit += 1) {
      crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
    }
  }
  return (crc & 0xffff).toString(16).toUpperCase().padStart(4, "0");
}

function parseTlv(value) {
  const entries = [];
  let position = 0;
  while (position + 4 <= value.length) {
    const tag = value.slice(position, position + 2);
    const length = Number.parseInt(value.slice(position + 2, position + 4), 10);
    if (!Number.isFinite(length) || position + 4 + length > value.length) {
      throw new Error("Format QRIS tidak valid.");
    }
    entries.push({ tag, value: value.slice(position + 4, position + 4 + length) });
    position += 4 + length;
  }
  if (position !== value.length) throw new Error("Format QRIS tidak lengkap.");
  return entries;
}

function buildTlv(entries) {
  return entries
    .map(({ tag, value }) => `${tag}${String(value.length).padStart(2, "0")}${value}`)
    .join("");
}

function convertStaticQris(qris, amount) {
  const entries = parseTlv(qris.trim());
  const result = [];
  let amountInserted = false;
  entries.forEach((entry) => {
    if (["54", "55", "56", "57", "63"].includes(entry.tag)) return;
    if (entry.tag === "01") {
      result.push({ tag: "01", value: "12" });
      return;
    }
    if (entry.tag === "58" && !amountInserted) {
      result.push({ tag: "54", value: String(amount) });
      amountInserted = true;
    }
    result.push(entry);
  });
  if (!amountInserted) result.push({ tag: "54", value: String(amount) });
  const withoutCrc = buildTlv(result);
  return `${withoutCrc}6304${calculateCrc16(`${withoutCrc}6304`)}`;
}

const BANK_ACCOUNTS = [
  {
    bank: "Bank Mandiri",
    accountNumber: "1310018889990",
    accountName: "PT TurkiUp Edukasi Indonesia",
  },
  {
    bank: "Bank BCA",
    accountNumber: "7772109988",
    accountName: "PT TurkiUp Edukasi Indonesia",
  },
];

export default function CheckoutPage() {
  useSeo({
    title: "Checkout Layanan | TurkiUp",
    description: "Halaman checkout layanan TurkiUp.",
    noindex: true,
  });
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedServiceId = searchParams.get("service") || "";

  const [services, setServices] = useState([]);
  const [loadingServices, setLoadingServices] = useState(true);
  const [selectedServiceId, setSelectedServiceId] = useState(requestedServiceId);
  const [quantity, setQuantity] = useState(1);

  const [fullName, setFullName] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [email, setEmail] = useState("");
  const [notes, setNotes] = useState("");

  const [paymentMethod, setPaymentMethod] = useState("qris");
  const [qrisBasePayload, setQrisBasePayload] = useState("");
  const [proofFileName, setProofFileName] = useState("");
  const [copiedText, setCopiedText] = useState("");
  const [error, setError] = useState("");
  const [orderSummary, setOrderSummary] = useState(null);

  useEffect(() => {
    document.title = "Checkout Layanan | TurkiUp";
  }, []);

  useEffect(() => {
    let active = true;
    const fallbackList = PACKAGES.filter((p) => !p.popular).map((p) => ({
      id: p.id,
      name: p.name,
      price: p.price,
      note: p.note,
      features: p.features || [],
    }));

    if (!supabase) {
      setServices(fallbackList);
      setSelectedServiceId((prev) => prev || fallbackList[0]?.id || "");
      setLoadingServices(false);
      return undefined;
    }

    Promise.all([
      supabase
        .from("services")
        .select("id, name, price, note, features, status")
        .eq("status", "Aktif")
        .order("created_at", { ascending: true }),
      supabase.from("qris_config").select("payload").eq("id", "default").maybeSingle(),
    ]).then(([serviceRes, qrisRes]) => {
      if (!active) return;
      const rows = serviceRes.data?.length ? serviceRes.data : fallbackList;
      setServices(rows);
      setSelectedServiceId((prev) => {
        if (prev && rows.some((r) => String(r.id) === String(prev))) return prev;
        if (requestedServiceId && rows.some((r) => String(r.id) === String(requestedServiceId))) {
          return requestedServiceId;
        }
        return String(rows[0]?.id || "");
      });
      if (qrisRes.data?.payload) {
        setQrisBasePayload(qrisRes.data.payload);
      }
      setLoadingServices(false);
    });

    return () => {
      active = false;
    };
  }, [requestedServiceId]);

  const selectedService = useMemo(
    () => services.find((s) => String(s.id) === String(selectedServiceId)) || services[0] || null,
    [services, selectedServiceId]
  );

  const unitPrice = useMemo(
    () => parsePriceNumber(selectedService?.price),
    [selectedService]
  );
  const totalAmount = unitPrice * quantity;

  const dynamicQrisPayload = useMemo(() => {
    if (!qrisBasePayload || totalAmount <= 0) return "";
    try {
      return convertStaticQris(qrisBasePayload, totalAmount);
    } catch {
      return "";
    }
  }, [qrisBasePayload, totalAmount]);

  const qrImageUrl = useMemo(
    () =>
      dynamicQrisPayload
        ? `https://api.qrserver.com/v1/create-qr-code/?size=260x260&data=${encodeURIComponent(dynamicQrisPayload)}`
        : "",
    [dynamicQrisPayload]
  );

  const handleCopy = (label, value) => {
    navigator.clipboard?.writeText(value).catch(() => {});
    setCopiedText(label);
    setTimeout(() => setCopiedText(""), 1800);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");

    if (!selectedService) {
      setError("Pilih layanan terlebih dahulu.");
      return;
    }
    if (!fullName.trim() || !whatsapp.trim()) {
      setError("Nama lengkap dan nomor WhatsApp wajib diisi.");
      return;
    }

    const orderCode = `TU-${Date.now().toString().slice(-6)}`;
    const methodLabel =
      paymentMethod === "qris" ? "QRIS Dinamis" : "Transfer Bank Manual";

    const lines = [
      `Halo Admin TurkiUp! Saya ingin konfirmasi pesanan layanan:`,
      ``,
      `*Kode Pesanan:* ${orderCode}`,
      `*Layanan:* ${selectedService.name}`,
      `*Jumlah:* ${quantity}x`,
      `*Total Pembayaran:* ${formatRupiah(totalAmount)}`,
      `*Metode Pembayaran:* ${methodLabel}`,
      proofFileName ? `*Bukti Transfer:* ${proofFileName} (akan saya kirim di chat ini)` : null,
      ``,
      `*Nama:* ${fullName.trim()}`,
      `*No. WhatsApp:* ${whatsapp.trim()}`,
      email.trim() ? `*Email:* ${email.trim()}` : null,
      notes.trim() ? `*Catatan:* ${notes.trim()}` : null,
    ].filter(Boolean);

    const waUrl = `https://wa.me/${ADMIN_WA}?text=${encodeURIComponent(lines.join("\n"))}`;
    setOrderSummary({
      orderCode,
      serviceName: selectedService.name,
      quantity,
      totalAmount,
      methodLabel,
      waUrl,
    });
    window.open(waUrl, "_blank", "noopener,noreferrer");
  };

  return (
    <main className="min-h-screen bg-paper px-5 pb-20 pt-28 text-navy sm:px-8 lg:px-12">
      <div className="mx-auto max-w-[1160px]">
        <Link
          to="/layanan"
          className="inline-flex items-center gap-2 font-body text-xs font-bold text-slate2 transition-colors hover:text-navy"
        >
          <ArrowLeft size={14} /> Kembali ke daftar layanan
        </Link>

        <div className="mt-5 max-w-2xl">
          <p className="font-body text-xs font-bold uppercase tracking-[0.18em] text-orange">
            Checkout TurkiUp
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold leading-tight sm:text-5xl">
            Selesaikan pesanan layananmu.
          </h1>
          <p className="mt-3 font-body text-sm leading-relaxed text-slate2 sm:text-base">
            Pilih layanan, isi data diri, lakukan pembayaran via QRIS atau
            transfer bank, lalu konfirmasi pesanan langsung ke WhatsApp Admin.
          </p>
        </div>

        {orderSummary ? (
          <section className="mt-10 rounded-[28px] border border-line bg-white p-7 shadow-soft sm:p-10">
            <div className="flex items-start gap-4">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-lime text-navy">
                <CheckCircle2 size={24} />
              </span>
              <div>
                <p className="font-body text-xs font-bold uppercase tracking-[0.16em] text-orange">
                  Pesanan Siap Dikonfirmasi
                </p>
                <h2 className="mt-1 font-display text-2xl font-bold">
                  Kode Pesanan: {orderSummary.orderCode}
                </h2>
                <p className="mt-2 font-body text-sm text-slate2">
                  Layanan <strong>{orderSummary.serviceName}</strong> (
                  {orderSummary.quantity}x) senilai{" "}
                  <strong>{formatRupiah(orderSummary.totalAmount)}</strong> via{" "}
                  <strong>{orderSummary.methodLabel}</strong>.
                </p>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href={orderSummary.waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-lime px-6 py-3 font-body text-sm font-bold text-navy transition-transform hover:-translate-y-0.5"
              >
                <MessageCircle size={16} />
                Buka WhatsApp Konfirmasi
              </a>
              <button
                type="button"
                onClick={() => setOrderSummary(null)}
                className="rounded-full border border-line px-6 py-3 font-body text-sm font-bold text-navy transition-colors hover:bg-paper"
              >
                Ubah Pesanan
              </button>
            </div>
          </section>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="mt-10 grid gap-8 lg:grid-cols-[1.25fr_0.9fr]"
          >
            {/* Left Column: Form & Payment */}
            <div className="space-y-6">
              {error && (
                <p className="rounded-2xl border-l-4 border-orange bg-orange/10 p-4 font-body text-xs font-bold text-navy">
                  {error}
                </p>
              )}

              {/* Step 1: Pilih Layanan */}
              <section className="rounded-[28px] border border-line bg-white p-6 sm:p-7">
                <p className="font-body text-[11px] font-bold uppercase tracking-[0.18em] text-orange">
                  1. Pilih Layanan
                </p>
                {loadingServices ? (
                  <p className="mt-4 font-body text-sm text-slate2">
                    Memuat daftar layanan...
                  </p>
                ) : (
                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    {services.map((srv) => {
                      const active = String(srv.id) === String(selectedService?.id);
                      return (
                        <button
                          key={srv.id}
                          type="button"
                          onClick={() => {
                            setSelectedServiceId(String(srv.id));
                            setSearchParams({ service: String(srv.id) });
                          }}
                          className={`rounded-2xl border p-4 text-left transition-all ${
                            active
                              ? "border-navy bg-mint ring-2 ring-navy"
                              : "border-line bg-paper/50 hover:border-navy"
                          }`}
                        >
                          <p className="font-display text-sm font-bold text-navy">
                            {srv.name}
                          </p>
                          <p className="mt-1 font-display text-lg font-bold text-orange">
                            {srv.price}
                          </p>
                          {srv.note && (
                            <p className="mt-1 line-clamp-2 font-body text-xs text-slate2">
                              {srv.note}
                            </p>
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </section>

              {/* Step 2: Data Pemesan */}
              <section className="rounded-[28px] border border-line bg-white p-6 sm:p-7">
                <p className="font-body text-[11px] font-bold uppercase tracking-[0.18em] text-orange">
                  2. Data Pemesan
                </p>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <label className="grid gap-1.5 font-body text-xs font-bold text-navy">
                    Nama Lengkap *
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Misal: Alya Rahman"
                      className="rounded-xl border border-line bg-paper/60 px-4 py-3 font-body text-sm font-normal text-navy outline-none focus:border-navy focus:bg-white"
                    />
                  </label>
                  <label className="grid gap-1.5 font-body text-xs font-bold text-navy">
                    Nomor WhatsApp *
                    <input
                      type="tel"
                      required
                      value={whatsapp}
                      onChange={(e) =>
                        setWhatsapp(e.target.value.replace(/[^\d+]/g, ""))
                      }
                      placeholder="6281234567890"
                      className="rounded-xl border border-line bg-paper/60 px-4 py-3 font-body text-sm font-normal text-navy outline-none focus:border-navy focus:bg-white"
                    />
                  </label>
                  <label className="grid gap-1.5 font-body text-xs font-bold text-navy sm:col-span-2">
                    Email (Opsional)
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="nama@email.com"
                      className="rounded-xl border border-line bg-paper/60 px-4 py-3 font-body text-sm font-normal text-navy outline-none focus:border-navy focus:bg-white"
                    />
                  </label>
                  <label className="grid gap-1.5 font-body text-xs font-bold text-navy sm:col-span-2">
                    Catatan Tambahan (Opsional)
                    <textarea
                      rows={3}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Misal: Jumlah dokumen, universitas tujuan, atau jadwal konsultasi..."
                      className="rounded-xl border border-line bg-paper/60 px-4 py-3 font-body text-sm font-normal text-navy outline-none focus:border-navy focus:bg-white"
                    />
                  </label>
                </div>
              </section>

              {/* Step 3: Metode Pembayaran */}
              <section className="rounded-[28px] border border-line bg-white p-6 sm:p-7">
                <p className="font-body text-[11px] font-bold uppercase tracking-[0.18em] text-orange">
                  3. Metode Pembayaran
                </p>

                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod("qris")}
                    className={`flex items-center gap-3 rounded-2xl border p-4 text-left transition-all ${
                      paymentMethod === "qris"
                        ? "border-navy bg-navy text-paper"
                        : "border-line bg-paper/50 text-navy hover:border-navy"
                    }`}
                  >
                    <span
                      className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${
                        paymentMethod === "qris"
                          ? "bg-lime text-navy"
                          : "bg-white text-navy"
                      }`}
                    >
                      <QrCode size={18} />
                    </span>
                    <div>
                      <p className="font-display text-sm font-bold">
                        QRIS Dinamis
                      </p>
                      <p
                        className={`font-body text-xs ${
                          paymentMethod === "qris"
                            ? "text-zinc-300"
                            : "text-slate2"
                        }`}
                      >
                        Scan semua e-wallet & m-banking
                      </p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod("bank_transfer")}
                    className={`flex items-center gap-3 rounded-2xl border p-4 text-left transition-all ${
                      paymentMethod === "bank_transfer"
                        ? "border-navy bg-navy text-paper"
                        : "border-line bg-paper/50 text-navy hover:border-navy"
                    }`}
                  >
                    <span
                      className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${
                        paymentMethod === "bank_transfer"
                          ? "bg-lime text-navy"
                          : "bg-white text-navy"
                      }`}
                    >
                      <Building2 size={18} />
                    </span>
                    <div>
                      <p className="font-display text-sm font-bold">
                        Transfer Bank
                      </p>
                      <p
                        className={`font-body text-xs ${
                          paymentMethod === "bank_transfer"
                            ? "text-zinc-300"
                            : "text-slate2"
                        }`}
                      >
                        Mandiri / BCA manual
                      </p>
                    </div>
                  </button>
                </div>

                {paymentMethod === "qris" ? (
                  <div className="mt-5 rounded-2xl border border-line bg-paper p-5">
                    {qrImageUrl ? (
                      <div className="flex flex-col items-center gap-4 sm:flex-row">
                        <div className="shrink-0 rounded-2xl bg-white p-3 shadow-xs">
                          <img
                            src={qrImageUrl}
                            alt="QRIS Dinamis TurkiUp"
                            className="h-44 w-44"
                          />
                        </div>
                        <div className="min-w-0 flex-1 space-y-2">
                          <p className="font-display text-base font-bold text-navy">
                            Total Tagihan: {formatRupiah(totalAmount)}
                          </p>
                          <p className="font-body text-xs leading-relaxed text-slate2">
                            Scan kode QR di samping menggunakan aplikasi bank atau
                            e-wallet (GoPay, OVO, DANA, ShopeePay). Nominal sudah
                            otomatis terisi.
                          </p>
                          <button
                            type="button"
                            onClick={() =>
                              handleCopy("qris", dynamicQrisPayload)
                            }
                            className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-3.5 py-2 font-body text-xs font-bold text-navy hover:bg-lime"
                          >
                            <Copy size={13} />
                            {copiedText === "qris"
                              ? "Payload QRIS Tersalin"
                              : "Salin String QRIS"}
                          </button>
                        </div>
                      </div>
                    ) : (
                      <p className="font-body text-xs leading-relaxed text-slate2">
                        QRIS dinamis belum dikonfigurasi di sistem. Klik{" "}
                        <strong>Konfirmasi via WhatsApp</strong> di samping dan
                        admin kami akan langsung mengirimkan kode QRIS sesuai
                        total pesanan Anda.
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="mt-5 space-y-3 rounded-2xl border border-line bg-paper p-5">
                    {BANK_ACCOUNTS.map((acc) => (
                      <div
                        key={acc.bank}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line bg-white p-3.5"
                      >
                        <div>
                          <p className="font-display text-xs font-bold text-orange">
                            {acc.bank}
                          </p>
                          <p className="font-display text-base font-bold text-navy">
                            {acc.accountNumber}
                          </p>
                          <p className="font-body text-xs text-slate2">
                            a.n. {acc.accountName}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleCopy(acc.bank, acc.accountNumber)}
                          className="inline-flex items-center gap-1.5 rounded-full border border-line bg-paper px-3 py-1.5 font-body text-xs font-bold text-navy hover:bg-lime"
                        >
                          <Copy size={13} />
                          {copiedText === acc.bank ? "Tersalin" : "Salin"}
                        </button>
                      </div>
                    ))}

                    <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-dashed border-navy/30 bg-white px-4 py-3 font-body text-xs font-bold text-navy hover:bg-mint">
                      <span className="flex items-center gap-2 truncate">
                        <Upload size={15} className="shrink-0 text-orange" />
                        {proofFileName
                          ? `File dipilih: ${proofFileName}`
                          : "Pilih Bukti Transfer (Opsional)"}
                      </span>
                      <input
                        type="file"
                        accept="image/*,application/pdf"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) setProofFileName(f.name);
                        }}
                      />
                    </label>
                  </div>
                )}
              </section>
            </div>

            {/* Right Column: Order Summary */}
            <aside className="lg:sticky lg:top-28 lg:self-start">
              <div className="rounded-[28px] bg-navy p-6 text-paper shadow-card sm:p-7">
                <p className="font-body text-[11px] font-bold uppercase tracking-[0.18em] text-orange">
                  Ringkasan Pesanan
                </p>
                <h2 className="mt-2 font-display text-xl font-bold">
                  {selectedService?.name || "Pilih Layanan"}
                </h2>
                {selectedService?.note && (
                  <p className="mt-1 font-body text-xs text-zinc-300">
                    {selectedService.note}
                  </p>
                )}

                {Array.isArray(selectedService?.features) &&
                  selectedService.features.length > 0 && (
                    <ul className="mt-5 space-y-2 border-t border-white/15 pt-4">
                      {selectedService.features.map((feat) => (
                        <li
                          key={feat}
                          className="flex items-start gap-2 font-body text-xs text-zinc-200"
                        >
                          <Check
                            size={14}
                            className="mt-0.5 shrink-0 text-lime"
                          />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                <div className="mt-5 flex items-center justify-between border-t border-white/15 pt-4">
                  <span className="font-body text-xs font-bold text-zinc-300">
                    Jumlah
                  </span>
                  <div className="flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-2 py-1">
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      className="grid h-7 w-7 place-items-center rounded-full text-paper hover:bg-white/10"
                    >
                      <Minus size={13} />
                    </button>
                    <span className="min-w-[24px] text-center font-display text-sm font-bold">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => q + 1)}
                      className="grid h-7 w-7 place-items-center rounded-full text-paper hover:bg-white/10"
                    >
                      <Plus size={13} />
                    </button>
                  </div>
                </div>

                <div className="mt-4 space-y-2 border-t border-white/15 pt-4">
                  <div className="flex items-center justify-between font-body text-xs text-zinc-300">
                    <span>Harga Satuan</span>
                    <span>{formatRupiah(unitPrice)}</span>
                  </div>
                  <div className="flex items-center justify-between font-display text-lg font-bold text-paper">
                    <span>Total Bayar</span>
                    <span className="text-lime">{formatRupiah(totalAmount)}</span>
                  </div>
                </div>

                <button
                  type="submit"
                  className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-lime py-3.5 font-body text-sm font-bold text-navy transition-transform duration-300 hover:-translate-y-0.5"
                >
                  <MessageCircle size={16} />
                  Konfirmasi via WhatsApp
                </button>

                <p className="mt-4 flex items-center justify-center gap-1.5 font-body text-[11px] text-zinc-300">
                  <ShieldCheck size={14} className="text-lime" />
                  Pesanan diverifikasi langsung oleh tim TurkiUp
                </p>
              </div>
            </aside>
          </form>
        )}
      </div>
    </main>
  );
}

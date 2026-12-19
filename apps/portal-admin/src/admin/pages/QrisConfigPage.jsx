import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronDown, Copy, ImageUp, QrCode } from "lucide-react";
import jsQR from "jsqr";
import { supabase } from "../../lib/supabaseClient";

function calculateCrc16(value) {
  let crc = 0xffff;
  for (let index = 0; index < value.length; index += 1) {
    crc ^= value.charCodeAt(index) << 8;
    for (let bit = 0; bit < 8; bit += 1) crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
  }
  return (crc & 0xffff).toString(16).toUpperCase().padStart(4, "0");
}

function parseTlv(value) {
  const entries = [];
  let position = 0;
  while (position + 4 <= value.length) {
    const tag = value.slice(position, position + 2);
    const length = Number.parseInt(value.slice(position + 2, position + 4), 10);
    if (!Number.isFinite(length) || position + 4 + length > value.length) throw new Error("Format QRIS tidak valid.");
    entries.push({ tag, value: value.slice(position + 4, position + 4 + length) });
    position += 4 + length;
  }
  if (position !== value.length) throw new Error("Format QRIS tidak lengkap.");
  return entries;
}

function buildTlv(entries) {
  return entries.map(({ tag, value }) => `${tag}${String(value.length).padStart(2, "0")}${value}`).join("");
}

function convertStaticQris(qris, amount, feeType, feeValue) {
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
      if (feeType && feeValue) {
        result.push({ tag: "55", value: feeType === "fixed" ? "02" : "03" });
        result.push({ tag: feeType === "fixed" ? "56" : "57", value: String(feeValue) });
      }
      amountInserted = true;
    }
    result.push(entry);
  });
  if (!amountInserted) result.push({ tag: "54", value: String(amount) });
  const withoutCrc = buildTlv(result);
  return `${withoutCrc}6304${calculateCrc16(`${withoutCrc}6304`)}`;
}

export default function QrisConfigPage() {
  const [qris, setQris] = useState("");
  const [amount, setAmount] = useState("");
  const formatAmount = (value) => value ? Number(value).toLocaleString("id-ID") : "";
  const formatFeeValue = (value) => {
    if (!value) return "";
    if (feeType === "percentage") return `${value}%`;
    return Number(value).toLocaleString("id-ID");
  };
  const handleAmountChange = (event) => setAmount(event.target.value.replace(/\D/g, ""));
  const handleFeeValueChange = (event) => {
    const inputValue = event.target.value.replace(/%/g, "");
    if (feeType === "fixed") {
      setFeeValue(inputValue.replace(/\D/g, ""));
      return;
    }
    const rawValue = inputValue.replace(/,/g, ".").replace(/[^0-9.]/g, "");
    const [whole, ...decimals] = rawValue.split(".");
    setFeeValue(decimals.length ? `${whole}.${decimals.join("")}` : whole);
  };
  const [feeType, setFeeType] = useState("");
  const [feeOpen, setFeeOpen] = useState(false);
  const [feeValue, setFeeValue] = useState("");
  const [result, setResult] = useState("");
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [uploading, setUploading] = useState(false);
  const feeMenuRef = useRef(null);

  useEffect(() => {
    if (!supabase) {
      setError("Database QRIS belum dikonfigurasi.");
      return undefined;
    }
    let active = true;
    supabase.from("qris_config").select("payload").eq("id", "default").maybeSingle().then(({ data, error: queryError }) => {
      if (!active) return;
      if (queryError) setError(`Data QRIS tidak dapat dimuat: ${queryError.message}`);
      else if (data?.payload) setQris(data.payload);
    });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    const closeFeeMenu = (event) => {
      if (!feeMenuRef.current?.contains(event.target)) setFeeOpen(false);
    };
    document.addEventListener("pointerdown", closeFeeMenu);
    return () => document.removeEventListener("pointerdown", closeFeeMenu);
  }, []);

  const extractFromImage = (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setUploading(true);
    setError("");
    const reader = new FileReader();
    reader.onload = () => {
      const image = new Image();
      image.onload = async () => {
        const canvas = document.createElement("canvas");
        const scale = Math.min(1, 1600 / Math.max(image.naturalWidth, image.naturalHeight));
        canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
        canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
        const context = canvas.getContext("2d", { willReadFrequently: true });
        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        const decoded = jsQR(context.getImageData(0, 0, canvas.width, canvas.height).data, canvas.width, canvas.height);
        setUploading(false);
        if (!decoded?.data) {
          setError("QRIS tidak ditemukan pada gambar. Gunakan gambar QR yang jelas dan tidak buram.");
          return;
        }
        if (!supabase) {
          setError("Database QRIS belum dikonfigurasi.");
          setUploading(false);
          return;
        }
        const { error: saveError } = await supabase.from("qris_config").upsert({ id: "default", payload: decoded.data, updated_at: new Date().toISOString() });
        if (saveError) {
          setError(`Data QRIS tidak dapat disimpan: ${saveError.message}`);
          setUploading(false);
          return;
        }
        setQris(decoded.data);
        setError("");
      };
      image.onerror = () => { setUploading(false); setError("Gambar tidak dapat dibaca."); };
      image.src = String(reader.result);
    };
    reader.onerror = () => { setUploading(false); setError("File gambar tidak dapat dibaca."); };
    reader.readAsDataURL(file);
  };

  const qrImageUrl = useMemo(() => result ? `https://api.qrserver.com/v1/create-qr-code/?size=260x260&data=${encodeURIComponent(result)}` : "", [result]);

  const submit = (event) => {
    event.preventDefault();
    setError("");
    setResult("");
    const numericAmount = Number(amount);
    const numericFee = Number(feeValue);
    if (!qris.trim() || !Number.isInteger(numericAmount) || numericAmount <= 0) {
      setError("Masukkan payload QRIS statis dan nominal transaksi yang valid.");
      return;
    }
    if (feeType && (!Number.isFinite(numericFee) || numericFee < 0)) {
      setError("Nilai biaya layanan tidak valid.");
      return;
    }
    try {
      setResult(convertStaticQris(qris, numericAmount, feeType, feeValue ? numericFee : 0));
    } catch (conversionError) {
      setError(conversionError instanceof Error ? conversionError.message : "QRIS tidak dapat dikonversi.");
    }
  };

  const copyResult = async () => {
    if (!result) return;
    await navigator.clipboard.writeText(result);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <main className="mx-auto max-w-[1440px] px-5 py-8 lg:px-8 lg:py-10" data-testid="admin-qris-config-page">
      <form onSubmit={submit} className="grid gap-5 rounded-[24px] bg-navy p-5 text-paper sm:p-6" data-testid="admin-qris-config-form">
        <div className="grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end"><label className="grid gap-2 text-[11px] font-bold">Data QRIS hasil upload<textarea value={qris} readOnly rows={5} placeholder="Upload gambar QRIS untuk menampilkan data" className="resize-none cursor-default rounded-xl border border-white/15 bg-white/10 px-4 py-3 font-mono text-[10px] font-normal text-paper outline-none placeholder:text-zinc-400" data-testid="qris-payload" /></label><label className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-[11px] font-bold text-paper transition-colors hover:border-lime hover:text-lime"><ImageUp size={15} /> {uploading ? "Mengekstrak..." : qris ? "Update QRIS" : "Upload Image"}<input type="file" accept="image/*" onChange={extractFromImage} disabled={uploading} className="sr-only" data-testid="qris-upload-image" /></label></div>
        <div className="grid gap-3 md:grid-cols-3"><label className="grid gap-2 text-[11px] font-bold">Nominal (IDR)<input type="text" inputMode="numeric" value={formatAmount(amount)} onChange={handleAmountChange} required placeholder="25.000" className="rounded-xl border border-white/15 bg-white/10 px-4 py-3 text-[11px] font-normal text-paper outline-none placeholder:text-zinc-400 focus:border-lime" data-testid="qris-amount" /></label><label className="grid gap-2 text-[11px] font-bold">Biaya layanan<div ref={feeMenuRef} className="relative"><button type="button" onClick={() => setFeeOpen((open) => !open)} className="flex w-full items-center justify-between rounded-xl border border-white/15 bg-white/10 px-4 py-3 text-left text-[11px] font-normal text-paper outline-none transition-colors hover:border-lime focus:border-lime" aria-haspopup="listbox" aria-expanded={feeOpen}><span>{feeType === "fixed" ? "Nominal tetap" : feeType === "percentage" ? "Persentase" : "Tanpa biaya"}</span><ChevronDown size={15} className={`text-lime transition-transform ${feeOpen ? "rotate-180" : ""}`} aria-hidden="true" /></button>{feeOpen && <div className="absolute left-0 right-0 top-full z-20 mt-2 overflow-hidden rounded-xl border border-white/15 bg-navy p-1 shadow-2xl" role="listbox">{[["", "Tanpa biaya"], ["fixed", "Nominal tetap"], ["percentage", "Persentase"]].map(([value, label]) => <button key={value || "none"} type="button" onClick={() => { setFeeType(value); setFeeOpen(false); }} className={`block w-full rounded-lg px-3 py-2.5 text-left text-[11px] font-normal transition-colors hover:bg-white/10 hover:text-lime ${feeType === value ? "bg-lime text-navy" : "text-paper"}`} role="option" aria-selected={feeType === value}>{label}</button>)}</div>}</div></label><label className="grid gap-2 text-[11px] font-bold">Nilai biaya<input type="text" inputMode="decimal" value={formatFeeValue(feeValue)} onChange={handleFeeValueChange} disabled={!feeType} placeholder={feeType === "percentage" ? "2,5%" : "1.000"} className="w-full rounded-xl border border-white/15 bg-white/10 px-4 py-3 text-[11px] font-normal text-paper outline-none placeholder:text-zinc-400 focus:border-lime disabled:cursor-not-allowed disabled:opacity-40" /></label></div>
        <button type="submit" className="inline-flex w-fit items-center gap-2 rounded-xl bg-lime px-5 py-3 text-[11px] font-bold text-navy"><QrCode size={15} /> Buat QRIS dinamis</button>
      </form>
      {error && <p className="mt-4 rounded-xl bg-orange/10 px-4 py-3 text-[10px] font-bold text-orange" role="alert">{error}</p>}
      {result && <section className="mt-6 grid gap-5 rounded-[24px] border border-line bg-white p-5 sm:grid-cols-[260px_1fr] sm:p-6" data-testid="admin-qris-result"><div className="rounded-2xl bg-paper p-4"><img src={qrImageUrl} alt="QRIS dinamis hasil konversi" className="mx-auto h-[220px] w-[220px]" /></div><div><p className="text-[9px] font-bold uppercase tracking-[0.16em] text-orange">Hasil konversi</p><h2 className="mt-1 font-display text-xl font-bold">QRIS dinamis siap digunakan</h2><textarea readOnly value={result} rows={6} className="mt-4 w-full resize-y rounded-xl border border-line bg-[#F8F8F3] p-3 font-mono text-[10px] text-navy" /><button type="button" onClick={copyResult} className="mt-3 inline-flex items-center gap-2 rounded-xl bg-navy px-4 py-3 text-[10px] font-bold text-lime"><Copy size={14} /> {copied ? "Tersalin" : "Salin payload"}</button></div></section>}
    </main>
  );
}

import { useEffect, useState } from "react";
import html2canvas from "html2canvas";
import { jsPDF } from "jspdf";
import { Download, FileText, Search, X } from "lucide-react";
import { supabase } from "../../lib/supabaseClient";

function InvoicePage() {
  const [search, setSearch] = useState("");
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [previewInvoice, setPreviewInvoice] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [paymentForm, setPaymentForm] = useState({ amount: "", date: new Date().toISOString().slice(0, 10) });
  const [invoices, setInvoices] = useState([]);
  const [invoiceError, setInvoiceError] = useState("");
  const [registeredCustomers, setRegisteredCustomers] = useState([]);
  const [serviceSuggestions, setServiceSuggestions] = useState([]);
  const [activeServiceIndex, setActiveServiceIndex] = useState(null);
  useEffect(() => {
    if (!supabase) {
      setInvoiceError("Database invoice belum dikonfigurasi.");
      return;
    }
    Promise.all([
      supabase.from("invoices").select("*, invoice_items(*), payments(*)").order("created_at", { ascending: false }),
      supabase.from("customers").select("name").order("name"),
    ]).then(async ([invoiceResult, customerResult]) => {
      const { data, error } = invoiceResult;
      if (error) {
        setInvoiceError(`Invoice tidak dapat dimuat: ${error.message}`);
        return;
      }
      setInvoices((data || []).map((invoice) => ({ ...invoice, items: invoice.invoice_items?.length ? invoice.invoice_items : invoice.items, createdAt: new Date(invoice.created_at).toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" }), due: invoice.due || "Belum ditentukan", amount: formatMoney(invoice.amount) })));
      if (!customerResult.error) setRegisteredCustomers((customerResult.data || []).map((customer) => customer.name).filter(Boolean));
      const { data: serviceData, error: serviceError } = await supabase.from("services").select("name").eq("status", "Aktif").order("name");
      if (!serviceError) setServiceSuggestions((serviceData || []).map((service) => service.name).filter(Boolean));
    });
  }, []);
  const [form, setForm] = useState({ customer: "", customCustomer: "", notes: "", due: "", dp: "", discount: "" });
  const [items, setItems] = useState([{ detail: "", quantity: "1", price: "", discount: "" }]);
  const [customerFocused, setCustomerFocused] = useState(false);
  const customerQuery = form.customer === "__custom" ? form.customCustomer : form.customer;
  const customerSuggestions = registeredCustomers.filter((customer) => customer.toLowerCase().includes(customerQuery.toLowerCase()));
  const parseMoney = (value) => Number(String(value).replace(/[^0-9]/g, "")) || 0;
  const formatMoney = (value) => `Rp ${Number(value || 0).toLocaleString("id-ID")}`;
  const formatDueDate = (value) => {
    if (!value || value === "Belum ditentukan") return value || "Belum ditentukan";
    const date = new Date(`${value}T00:00:00`);
    if (Number.isNaN(date.getTime())) return value;
    return date.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });
  };
  const formatMoneyInput = (value) => { const digits = String(value).replace(/\D/g, ""); return digits ? `Rp ${Number(digits).toLocaleString("id-ID")}` : ""; };
  const sanitizeDiscountInput = (value) => { const raw = String(value); const digits = raw.replace(/\D/g, ""); return raw.includes("%") ? (digits ? `${digits}%` : "") : formatMoneyInput(digits); };
  const discountValue = (value, base) => String(value).trim().endsWith("%") ? Math.round(base * Math.min(100, parseMoney(value)) / 100) : parseMoney(value);
  const itemTotal = (item) => Math.max(0, (Number(item.quantity) || 0) * parseMoney(item.price) - discountValue(item.discount, (Number(item.quantity) || 0) * parseMoney(item.price)));
  const subtotal = items.reduce((sum, item) => sum + itemTotal(item), 0);
  const total = Math.max(0, subtotal - parseMoney(form.dp) - discountValue(form.discount, subtotal));
  const updateItem = (index, field, value) => setItems((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, [field]: value } : item));
  const resetForm = () => { setForm({ customer: "", customCustomer: "", notes: "", due: "", dp: "", discount: "" }); setItems([{ detail: "", quantity: "1", price: "", discount: "" }]); setShowCreateForm(false); };
  const openInvoiceDetail = (invoice) => { setSelectedInvoice({ ...invoice, items: invoice.items?.map((item) => ({ ...item })) }); setPaymentForm({ amount: "", date: new Date().toISOString().slice(0, 10) }); };
  const savePayment = async (event) => { event.preventDefault(); if (!selectedInvoice || !parseMoney(paymentForm.amount) || !supabase) return; const payment = { invoice_id: selectedInvoice.id, amount: parseMoney(paymentForm.amount), payment_date: paymentForm.date, status: "Menunggu verifikasi" }; const { data, error } = await supabase.from("payments").insert(payment).select().single(); if (error) { setInvoiceError(`Pembayaran tidak dapat disimpan: ${error.message}`); return; } const payments = [...(selectedInvoice.payments || []), data]; const paidTotal = payments.filter((entry) => entry.status === "Terverifikasi").reduce((sum, entry) => sum + parseMoney(entry.amount), 0); const status = paidTotal >= parseMoney(selectedInvoice.amount) ? "Lunas" : paidTotal > 0 ? "Sebagian dibayar" : "Menunggu"; await supabase.from("invoices").update({ status }).eq("id", selectedInvoice.id); setInvoices((current) => current.map((invoice) => invoice.id === selectedInvoice.id ? { ...invoice, status, payments } : invoice)); setSelectedInvoice((invoice) => invoice ? { ...invoice, status, payments } : invoice); setPaymentForm({ amount: "", date: new Date().toISOString().slice(0, 10) }); };
  const filtered = invoices.filter((invoice) => `${invoice.id} ${invoice.customer} ${invoice.service}`.toLowerCase().includes(search.toLowerCase()));

  const buildInvoicePdf = async (invoice) => {
    const doc = new jsPDF();
    const verificationUrl = `${window.location.origin}/invoice/${invoice.id}`;
    try {
      const response = await fetch(`https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(verificationUrl)}`);
      const blob = await response.blob();
      const qrData = await new Promise((resolve, reject) => { const reader = new FileReader(); reader.onloadend = () => resolve(reader.result); reader.onerror = reject; reader.readAsDataURL(blob); });
      doc.addImage(qrData, "PNG", 145, 125, 42, 42);
      doc.link(145, 125, 42, 42, { url: verificationUrl });
    } catch (error) {
      console.warn("QR invoice tidak dapat dibuat", error);
    }
    doc.setFontSize(20);
    doc.setTextColor(11, 13, 26);
    doc.text("TurkiUp", 20, 24);
    doc.setFontSize(16);
    doc.text(`Invoice ${invoice.id}`, 20, 40);
    doc.setFontSize(11);
    doc.text(`Pelanggan: ${invoice.customer}`, 20, 58);
    doc.text(`Layanan: ${invoice.service}`, 20, 68);
    doc.text(`Nominal: ${invoice.amount}`, 20, 78);
    doc.text(`Jatuh tempo: ${formatDueDate(invoice.due)}`, 20, 88);
    doc.text(`Status: ${invoice.status}`, 20, 98);
    doc.setDrawColor(226, 232, 240);
    doc.line(20, 108, 190, 108);
    doc.setFontSize(13);
    doc.text(`Total: ${invoice.amount}`, 20, 122);
    doc.setFontSize(9);
    doc.setTextColor(100, 116, 139);
    doc.text("Scan QR code untuk membuka detail invoice resmi TurkiUp.", 20, 142);
    doc.setFontSize(8);
    doc.text(verificationUrl, 20, 153);
    return doc;
  };

  const downloadInvoicePdf = async (invoice) => {
      const invoiceElement = document.querySelector(".invoice-preview-scroll article");
      if (!invoiceElement) {
        const doc = await buildInvoicePdf(invoice);
        doc.save(`${invoice.id}.pdf`);
        return;
      }
      await document.fonts?.ready;
            const logoDataUrl = await fetch("/logo.svg").then((response) => response.text()).then((svg) => new Promise((resolve, reject) => {
              const image = new Image();
              image.onload = () => {
                const logoCanvas = document.createElement("canvas");
                logoCanvas.width = image.naturalWidth || 943;
                logoCanvas.height = image.naturalHeight || 362;
                logoCanvas.getContext("2d").drawImage(image, 0, 0);
                resolve(logoCanvas.toDataURL("image/png"));
              };
              image.onerror = reject;
              image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
            })).catch(() => "");
            const brandIconDataUrl = await fetch("/favicon.svg").then((response) => response.text()).then((svg) => new Promise((resolve, reject) => {
              const image = new Image();
              image.onload = () => {
                const iconCanvas = document.createElement("canvas");
                iconCanvas.width = image.naturalWidth || 512;
                iconCanvas.height = image.naturalHeight || 512;
                iconCanvas.getContext("2d").drawImage(image, 0, 0);
                resolve(iconCanvas.toDataURL("image/png"));
              };
              image.onerror = reject;
              image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
            })).catch(() => "");
            const canvas = await html2canvas(invoiceElement, { scale: 2, useCORS: true, backgroundColor: "#ffffff", onclone: (clonedDocument) => {
              if (logoDataUrl) clonedDocument.querySelectorAll('img[src="/logo.svg"]').forEach((image) => { image.src = logoDataUrl; });
              if (brandIconDataUrl) clonedDocument.querySelectorAll('img[src="/favicon.svg"]').forEach((image) => { image.src = brandIconDataUrl; });
            } });
      const doc = new jsPDF({ unit: "mm", format: "a4", orientation: "portrait" });
      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();
      const margin = 10;
      const imageWidth = pageWidth - margin * 2;
      const imageHeight = canvas.height * imageWidth / canvas.width;
      const imageData = canvas.toDataURL("image/png");
      if (imageHeight <= pageHeight - margin * 2) {
        doc.addImage(imageData, "PNG", margin, margin, imageWidth, imageHeight);
      } else {
        const pageImageHeight = pageHeight - margin * 2;
        let offset = 0;
        while (offset < imageHeight) {
          if (offset > 0) doc.addPage();
          doc.addImage(imageData, "PNG", margin, margin - offset, imageWidth, imageHeight);
          offset += pageImageHeight;
        }
      }
    doc.save(`${invoice.id}.pdf`);
  };
  const previewInvoicePdf = async (invoice) => {
    const doc = await buildInvoicePdf(invoice);
    const pdfUrl = doc.output("bloburl");
    setPreviewInvoice(invoice);
    setPreviewUrl(pdfUrl);
  };

  const createInvoice = async (event) => {
    event.preventDefault();
    const customer = form.customer === "__custom" ? form.customCustomer.trim() : form.customer.trim();
    if (!customer || items.some((item) => !item.detail.trim() || !parseMoney(item.price))) return;
    if (!supabase) { setInvoiceError("Database invoice belum dikonfigurasi."); return; }
    const invoice = { id: `INV-2026-${String(invoices.length + 1).padStart(3, "0")}`, customer, service: items[0].detail.trim(), items: items.map((item) => ({ ...item, total: itemTotal(item) })), notes: form.notes.trim(), subtotal, discount: form.discount, dp: parseMoney(form.dp), amount: total, created_at: new Date().toISOString(), due: form.due || null, status: "Menunggu", payments: [] };
    const { data, error } = await supabase.from("invoices").insert(invoice).select().single();
    if (error) { setInvoiceError(`Invoice tidak dapat disimpan: ${error.message}`); return; }
    const invoiceItems = invoice.items.map((item) => ({ invoice_id: data.id, detail: item.detail.trim(), quantity: Number(item.quantity) || 1, price: parseMoney(item.price), discount: item.discount || "", total: item.total, cost: 0 }));
    const { error: itemError } = await supabase.from("invoice_items").insert(invoiceItems);
    if (itemError) {
      await supabase.from("invoices").delete().eq("id", data.id);
      setInvoiceError(`Item invoice tidak dapat disimpan: ${itemError.message}`);
      return;
    }
    if (parseMoney(form.dp) > 0) {
      const { error: dpError } = await supabase.from("payments").insert({ invoice_id: data.id, amount: parseMoney(form.dp), payment_date: new Date().toISOString().slice(0, 10), status: "Menunggu verifikasi", note: "DP dari pembuatan invoice" });
      if (dpError) {
        await supabase.from("invoice_items").delete().eq("invoice_id", data.id);
        await supabase.from("invoices").delete().eq("id", data.id);
        setInvoiceError(`DP invoice tidak dapat disimpan: ${dpError.message}`);
        return;
      }
    }
    const savedInvoice = { ...data, createdAt: new Date(data.created_at).toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" }), due: data.due || "Belum ditentukan", amount: formatMoney(data.amount) };
    setInvoices((current) => [savedInvoice, ...current]);
    downloadInvoicePdf(savedInvoice);
    resetForm();
  };

  const previewItems = previewInvoice?.items?.length ? previewInvoice.items : [{ detail: previewInvoice?.service, quantity: 1, price: previewInvoice?.amount, total: previewInvoice?.amount }];
  const previewHasDiscount = Boolean(previewInvoice?.discount || previewItems.some((item) => item.discount));

  return (
    <main className="mx-auto max-w-[1440px] px-5 py-8 lg:px-8 lg:py-10" data-testid="admin-invoice-page">{invoiceError && <p className="mb-4 rounded-xl bg-orange/10 px-4 py-3 text-[11px] font-bold text-orange" role="alert">{invoiceError}</p>}<div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between"><div><p className="text-[11px] text-slate2">Kelola tagihan dan status pembayaran pelanggan.</p><h2 className="mt-1 font-display text-2xl font-bold">Invoice</h2></div><button onClick={() => setShowCreateForm(true)} className="inline-flex items-center justify-center gap-2 self-start rounded-full bg-lime px-5 py-3 text-[11px] font-bold text-navy" data-testid="admin-create-invoice"><FileText size={15} /> Buat invoice</button></div><section className="rounded-[24px] border border-line bg-white p-5 sm:p-6"><div className="flex items-center gap-2 rounded-full border border-line bg-[#F8F8F3] px-4 py-2.5 md:w-80"><Search size={16} className="text-slate2" /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Cari invoice..." className="min-w-0 flex-1 bg-transparent text-[11px] outline-none placeholder:text-slate2" data-testid="admin-invoice-search" /></div><div className="mt-6 overflow-x-auto"><table className="w-full min-w-[760px] text-left"><thead><tr className="border-b border-line text-[7px] font-bold uppercase tracking-[0.14em] text-slate2"><th className="pb-3">Invoice</th><th className="pb-3">Pelanggan</th><th className="pb-3">Layanan</th><th className="pb-3">Nominal</th><th className="pb-3">Jatuh tempo</th><th className="pb-3">Status</th><th className="pb-3 text-right">Aksi</th></tr></thead><tbody className="divide-y divide-line">{filtered.map((invoice) => <tr key={invoice.id}><td className="py-4 text-[11px] font-bold">{invoice.id}</td><td className="py-4 text-[10px]">{invoice.customer}</td><td className="py-4 text-[10px] text-slate2">{invoice.items && invoice.items.length > 1 ? `${invoice.items.length} layanan` : invoice.service}</td><td className="py-4 text-[11px] font-bold">{invoice.amount}</td><td className="py-4 text-[10px] text-slate2">{formatDueDate(invoice.due)}</td><td className="py-4"><span className={`rounded-full px-2.5 py-1 text-[7px] font-bold ${invoice.status === "Lunas" ? "bg-lime text-navy" : "bg-orange/10 text-orange"}`}>{invoice.status}</span></td><td className="py-4 text-right"><div className="flex justify-end gap-2"><button type="button" onClick={() => openInvoiceDetail(invoice)} className="rounded-full border border-line px-3 py-1.5 text-[9px] font-bold text-slate2 transition-colors hover:border-navy hover:bg-navy hover:text-lime" data-testid={`admin-invoice-detail-${invoice.id}`}>Lihat</button><button type="button" onClick={() => previewInvoicePdf(invoice)} className="rounded-full bg-navy px-3 py-1.5 text-[9px] font-bold text-lime transition-transform hover:-translate-y-0.5" data-testid={`admin-invoice-download-${invoice.id}`}>Download</button></div></td></tr>)}</tbody></table>{filtered.length === 0 && <p className="py-12 text-center text-[11px] text-slate2">Invoice tidak ditemukan.</p>}    </div></section>{previewInvoice && <div className="fixed inset-0 z-50 grid place-items-center bg-navy/50 p-4"><div className="flex max-h-[92vh] w-full max-w-4xl flex-col rounded-3xl bg-white p-5 text-navy shadow-2xl sm:p-6"><div className="flex items-center justify-between gap-4"><div><p className="text-[9px] font-bold uppercase tracking-[0.16em] text-orange">Preview PDF</p><h3 className="mt-1 font-display text-lg font-bold">{previewInvoice.id}</h3></div><button type="button" onClick={() => { URL.revokeObjectURL(previewUrl); setPreviewUrl(""); setPreviewInvoice(null); }} className="grid h-9 w-9 place-items-center rounded-full border border-line" aria-label="Tutup preview PDF"><X size={16} /></button></div><div className="invoice-preview-scroll mt-5 min-h-0 flex-1 overflow-y-auto rounded-2xl border border-line bg-[#F8F8F3] p-4 sm:p-7"><article className="mx-auto max-w-2xl bg-white p-6 shadow-sm sm:p-10"><div className="flex items-start justify-between gap-6 border-b-2 border-navy pb-6"><div className="rounded-xl bg-navy px-3 py-2"><img src="/logo.svg" alt="TurkiUp - Teman Kuliah Turki" className="h-12 w-auto" /></div><div className="text-right"><p className="text-[9px] font-bold uppercase tracking-[0.16em] text-orange">Invoice</p><p className="mt-1 text-sm font-bold">{previewInvoice.id}</p><div className="mt-2 space-y-1 text-[10px] text-slate2"><p>Dibuat: {previewInvoice.createdAt || "-"}</p><p>Jatuh tempo: {formatDueDate(previewInvoice.due)}</p></div></div></div><div className="mt-7 grid gap-5 text-[11px] sm:grid-cols-2"><div><p className="text-[9px] font-bold uppercase tracking-[0.14em] text-slate2">Ditagihkan kepada</p><p className="mt-2 font-bold">{previewInvoice.customer}</p></div><div className="text-right"><p className="text-[9px] font-bold uppercase tracking-[0.14em] text-slate2">Status pembayaran</p><span className="mt-2 inline-flex min-w-[74px] justify-center rounded-full bg-lime px-3 py-1 text-[9px] font-bold leading-none text-navy">{previewInvoice.status}</span></div></div>{previewInvoice.notes && <div className="mt-4 rounded-xl border border-line bg-[#F8F8F3] p-4"><p className="text-[9px] font-bold uppercase tracking-[0.14em] text-orange">Catatan</p><p className="mt-2 text-[10px] leading-relaxed text-slate2">{previewInvoice.notes}</p></div>}<div className="mt-4"><div className={"grid gap-2 rounded-t-xl bg-navy px-4 py-3 text-[9px] font-bold text-paper " + (previewHasDiscount ? "grid-cols-[minmax(0,1fr)_48px_90px_70px_105px]" : "grid-cols-[minmax(0,1fr)_48px_90px_105px]")}><span>Detail item</span><span className="text-center">Jumlah</span><span className="text-right">Harga</span>{previewHasDiscount && <span className="text-right">Diskon</span>}<span className="text-right">Total</span></div><div className="rounded-b-xl border border-line bg-white px-4 py-4 text-[11px]">{previewItems.map((item, index) => <div key={index} className={"grid gap-2 " + (previewHasDiscount ? "grid-cols-[minmax(0,1fr)_48px_90px_70px_105px]" : "grid-cols-[minmax(0,1fr)_48px_90px_105px]") + (index > 0 ? " mt-3 border-t border-line pt-3" : "")}><span className="min-w-0 truncate whitespace-nowrap font-bold" title={item.detail || previewInvoice.service}>{item.detail || previewInvoice.service}</span><span className="text-center">{item.quantity || 1}</span><span className="text-right">{formatMoney(parseMoney(item.price))}</span>{previewHasDiscount && <span className="text-right text-orange">{item.discount || "-"}</span>}<span className="text-right font-bold">{formatMoney(parseMoney(item.total ?? itemTotal(item)))}</span></div>)}</div></div><div className="mt-7 flex flex-col items-end gap-5 border-t border-line pt-5 sm:flex-row sm:items-start sm:justify-end"><div className="w-full max-w-xs space-y-2 text-right text-[11px]"><div className="flex justify-between"><span className="text-slate2">Subtotal</span><strong>{formatMoney(previewInvoice.subtotal ?? previewItems.reduce((sum, item) => sum + parseMoney(item.total ?? itemTotal(item)), 0))}</strong></div>{Boolean(previewInvoice.discount) && parseMoney(previewInvoice.discount) > 0 && <div className="flex justify-between"><span className="text-slate2">Diskon</span><span className="text-orange">{previewInvoice.discount}</span></div>}{Boolean(previewInvoice.dp) && parseMoney(previewInvoice.dp) > 0 && <div className="flex justify-between"><span className="text-slate2">DP</span><span>{formatMoney(previewInvoice.dp)}</span></div>}<div className="flex justify-between border-t border-line pt-3 text-base font-bold"><span>Total</span><span>{previewInvoice.amount}</span></div></div></div><div className="mt-7 border-t border-line pt-6"><div className="mb-4 text-[10px] leading-relaxed text-slate2"><p>Terima kasih sudah mempercayakan kebutuhan Anda kepada TurkiUp.</p><p>Semoga layanan kami memuaskan. Kami tunggu kolaborasi berikutnya bersama Anda.</p></div><div className="flex flex-col gap-4 sm:flex-row sm:items-stretch"><div className="flex-1 rounded-2xl border border-line bg-[#F8F8F3] p-4"><p className="text-[9px] font-bold uppercase tracking-[0.14em] text-orange">Pembayaran ke rekening</p><div className="mt-3 flex items-center gap-3"><div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-[#E30613] text-white"><span className="text-[10px] font-black leading-none tracking-[-0.08em]">SMBC</span></div><div className="text-[10px]"><p className="font-bold text-navy">Bank SMBC Indonesia</p><p className="mt-1 text-slate2">Nomor rekening: <strong className="text-navy">111111111</strong></p><p className="mt-1 text-slate2">A/N: <strong className="text-navy">M GALIH RAKASIWI</strong></p></div></div></div><div className="flex shrink-0 flex-col items-center justify-center rounded-2xl border border-line bg-white p-3"><p className="text-[8px] font-bold uppercase tracking-[0.12em] text-slate2">Scan invoice</p><div className="relative mt-2 h-24 w-24"><img src={`https://api.qrserver.com/v1/create-qr-code/?size=120x120&data=${encodeURIComponent(`${window.location.origin}/invoice/${previewInvoice.id}`)}`} alt="QR invoice" className="h-24 w-24 rounded-lg border border-line bg-white p-1" /><span className="absolute left-1/2 top-1/2 grid h-7 w-7 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-md border-2 border-white bg-navy p-1 shadow-sm"><img src="/favicon.svg" alt="TurkiUp" className="h-full w-full rounded-sm" /></span></div></div></div></div></article></div><div className="mt-4 flex justify-end gap-2"><button type="button" onClick={() => { URL.revokeObjectURL(previewUrl); setPreviewUrl(""); setPreviewInvoice(null); }} className="rounded-xl border border-line px-4 py-3 text-[10px] font-bold">Tutup</button><button type="button" onClick={() => downloadInvoicePdf(previewInvoice)} className="rounded-xl bg-navy px-5 py-3 text-[10px] font-bold text-lime">Download PDF</button></div></div></div>}{selectedInvoice && <div className="fixed inset-0 z-50 grid place-items-center bg-navy/50 p-4"><div onWheel={(event) => { event.currentTarget.scrollTop += event.deltaY; }} className="invoice-detail-modal max-h-[92vh] w-full max-w-3xl overflow-y-auto overscroll-contain rounded-3xl bg-white p-6 text-navy shadow-2xl sm:p-8"><div className="sticky top-[-24px] z-20 -mx-6 -mt-6 flex items-start justify-between gap-4 border-b border-line bg-white px-6 pb-4 pt-6 shadow-[0_8px_16px_-16px_rgba(11,13,26,0.55)] isolate sm:top-[-32px] sm:-mx-8 sm:-mt-8 sm:px-8 sm:pt-8"><div><p className="text-[9px] font-bold uppercase tracking-[0.16em] text-orange">Detail invoice</p><div className="mt-1 flex items-center gap-3"><h3 className="font-display text-xl font-bold">{selectedInvoice.id}</h3><span className={`rounded-full px-2.5 py-1 text-[8px] font-bold ${selectedInvoice.status === "Lunas" ? "bg-lime text-navy" : "bg-orange/10 text-orange"}`}>{selectedInvoice.status}</span></div></div><button type="button" onClick={() => setSelectedInvoice(null)} className="grid h-9 w-9 place-items-center rounded-full border border-line" aria-label="Tutup detail invoice"><X size={16} /></button></div><div className="mt-6 rounded-2xl border border-line p-4 text-[11px]"><p className="text-[9px] font-bold uppercase tracking-[0.14em] text-orange">Informasi invoice</p><div className="mt-4 space-y-3 rounded-xl bg-[#F8F8F3] p-3 sm:p-4"><div className="grid gap-3 sm:grid-cols-2"><div className="rounded-lg border border-line bg-white px-3 py-2.5"><span className="block text-[9px] font-bold uppercase tracking-[0.1em] text-slate2">Nama pelanggan</span><strong className="mt-1 block text-[11px]">{selectedInvoice.customer}</strong></div><div className="rounded-lg border border-line bg-white px-3 py-2.5"><span className="block text-[9px] font-bold uppercase tracking-[0.1em] text-slate2">Tanggal jatuh tempo</span><strong className="mt-1 block text-[11px]">{selectedInvoice.due}</strong></div></div><div className="rounded-lg border border-line bg-white px-3 py-2.5"><span className="block text-[9px] font-bold uppercase tracking-[0.1em] text-slate2">Catatan pelanggan</span><span className="mt-1 block text-[10px] leading-relaxed text-slate2">{selectedInvoice.notes || "Tidak ada catatan"}</span></div><div className="overflow-x-auto rounded-lg border border-line bg-white"><div className="min-w-[520px]"><div className="grid grid-cols-[minmax(0,1fr)_52px_84px_74px_92px] gap-3 bg-navy px-3 py-2 text-[8px] font-bold text-paper"><span>Detail item</span><span>Jumlah</span><span>Harga</span><span>Diskon</span><span>Total</span></div>{(selectedInvoice.items || [{ detail: selectedInvoice.service, quantity: "1", price: selectedInvoice.amount, discount: "", total: parseMoney(selectedInvoice.amount) }]).map((item, index) => <div key={`${selectedInvoice.id}-item-${index}`} className="grid grid-cols-[minmax(0,1fr)_52px_84px_74px_92px] gap-3 border-t border-line px-3 py-3 text-[10px]"><span className="font-bold">{item.detail}</span><span>{item.quantity}</span><span>{item.price || "-"}</span><span>{item.discount || "-"}</span><strong>{formatMoney(item.total)}</strong></div>)}</div></div><div className="mt-4 ml-auto max-w-sm space-y-2 rounded-lg border border-line bg-white p-4"><div className="flex justify-between"><span className="text-slate2">Sub Total</span><strong>{formatMoney(selectedInvoice.subtotal || parseMoney(selectedInvoice.amount))}</strong></div><div className="flex justify-between"><span className="text-slate2">Diskon</span><span>{selectedInvoice.discount || "-"}</span></div><div className="flex justify-between"><span className="text-slate2">DP</span><span>{selectedInvoice.dp || "Rp 0"}</span></div><div className="flex justify-between border-t border-line pt-3 text-base font-bold"><span>Total</span><span>{selectedInvoice.amount}</span></div></div></div></div>{selectedInvoice.status !== "Lunas" && <form onSubmit={savePayment} className="mt-5 rounded-2xl border border-line p-4"><p className="text-[9px] font-bold uppercase tracking-[0.14em] text-orange">Pembayaran</p>{selectedInvoice.payments && selectedInvoice.payments.length > 0 && <div className="mt-3 space-y-2 rounded-xl bg-[#F8F8F3] p-3">{selectedInvoice.payments.map((payment, index) => <div key={`${selectedInvoice.id}-payment-${index}`} className="flex justify-between gap-4 text-[10px]"><span className="text-slate2">Pembayaran {index + 1} Â· {payment.date}</span><strong>{formatMoney(payment.amount)}</strong></div>)}</div>}<div className="mt-3 grid gap-3 sm:grid-cols-2"><label className="text-[10px] font-bold">Jumlah pembayaran<input inputMode="numeric" value={formatMoneyInput(paymentForm.amount)} onChange={(event) => setPaymentForm({ ...paymentForm, amount: formatMoneyInput(event.target.value) })} className="mt-2 w-full rounded-xl border border-line bg-[#F8F8F3] px-3 py-2 text-[11px] font-normal outline-none focus:border-navy" placeholder="Rp 0" /></label><label className="text-[10px] font-bold">Tanggal pembayaran<input type="date" value={paymentForm.date} onChange={(event) => setPaymentForm({ ...paymentForm, date: event.target.value })} className="mt-2 w-full rounded-xl border border-line bg-[#F8F8F3] px-3 py-2 text-[11px] font-normal outline-none focus:border-navy" /></label><p className="rounded-xl bg-[#F8F8F3] px-3 py-2 text-[10px] text-slate2 sm:col-span-2">Status otomatis: pembayaran akan menjadi <strong className="text-navy">Lunas</strong> jika total pembayaran sudah sesuai nominal invoice.</p></div><button type="submit" className="mt-4 rounded-xl bg-lime px-4 py-2.5 text-[10px] font-bold text-navy">Simpan pembayaran</button></form>}<div className="mt-6 flex justify-end"><button type="button" onClick={() => setSelectedInvoice(null)} className="rounded-xl bg-navy px-5 py-3 text-[10px] font-bold text-lime">Tutup</button></div></div></div>}{showCreateForm && <div className="fixed inset-0 z-50 grid place-items-center bg-navy/50 p-4"><form onSubmit={createInvoice} onWheel={(event) => { event.currentTarget.scrollTop += event.deltaY; }} className="invoice-modal-scroll max-h-[92vh] w-full max-w-3xl overflow-y-auto overscroll-contain rounded-3xl bg-white p-6 text-navy shadow-2xl sm:p-7"><div className="flex items-start justify-between gap-4"><div><p className="text-[9px] font-bold uppercase tracking-[0.16em] text-orange">Finance</p><h3 className="mt-1 font-display text-xl font-bold">Buat invoice baru</h3></div><button type="button" onClick={resetForm} className="grid h-9 w-9 place-items-center rounded-full border border-line" aria-label="Tutup form invoice"><X size={16} /></button></div><div className="mt-6 grid gap-4 sm:grid-cols-2"><label className="relative text-[10px] font-bold">Nama pelanggan<input value={customerQuery} onFocus={() => setCustomerFocused(true)} onBlur={() => setTimeout(() => setCustomerFocused(false), 150)} onChange={(event) => { const value = event.target.value; const match = registeredCustomers.find((customer) => customer.toLowerCase() === value.toLowerCase()); setForm({ ...form, customer: match || "__custom", customCustomer: match ? "" : value }); }} className="mt-2 w-full rounded-xl border border-line bg-[#F8F8F3] px-4 py-3 text-sm font-normal outline-none transition-colors focus:border-navy" placeholder="Ketik nama pelanggan" required />{customerFocused && customerQuery && customerSuggestions.length > 0 && <div className="absolute left-0 right-0 top-[calc(100%+4px)] z-20 overflow-hidden rounded-xl border border-line bg-white shadow-lg">{customerSuggestions.map((customer) => <button type="button" key={customer} onMouseDown={() => { setForm({ ...form, customer, customCustomer: "" }); setCustomerFocused(false); }} className="flex w-full items-center px-4 py-3 text-left text-[11px] font-normal transition-colors hover:bg-[#F7FEE7]">{customer}</button>)}</div>}{customerFocused && customerQuery && customerSuggestions.length === 0 && <p className="absolute left-0 right-0 top-[calc(100%+4px)] z-20 rounded-xl border border-line bg-white p-4 text-[10px] font-normal text-slate2 shadow-lg">Pelanggan belum terdaftar. Nama manual akan digunakan.</p>}<span className="mt-1 block text-[9px] font-normal text-slate2">Pilih saran pelanggan atau ketik nama baru.</span></label><label className="text-[10px] font-bold">Tanggal jatuh tempo <span className="font-normal text-slate2">(opsional)</span><input type="date" value={form.due} onChange={(event) => setForm({ ...form, due: event.target.value })} className="mt-2 w-full rounded-xl border border-line bg-[#F8F8F3] px-4 py-3 text-sm font-normal outline-none focus:border-navy" /></label><label className="text-[10px] font-bold sm:col-span-2">Catatan pelanggan <span className="font-normal text-slate2">(opsional)</span><textarea value={form.notes} onChange={(event) => setForm({ ...form, notes: event.target.value })} rows="2" className="mt-2 w-full resize-none rounded-xl border border-line bg-[#F8F8F3] px-4 py-3 text-sm font-normal outline-none focus:border-navy" placeholder="Tambahkan catatan untuk invoice ini" /></label></div><div className="mt-6 rounded-2xl border border-line p-4"><div className="flex items-center justify-between gap-3"><div><p className="text-[9px] font-bold uppercase tracking-[0.14em] text-orange">Item invoice</p><h4 className="mt-1 text-sm font-bold">Tabel item yang dibeli</h4></div><button type="button" onClick={() => setItems((current) => [...current, { detail: "", quantity: "1", price: "", discount: "" }])} className="rounded-full bg-navy px-3 py-2 text-[9px] font-bold text-lime">+ Tambah item</button></div><datalist id="invoice-service-suggestions">{serviceSuggestions.map((service) => <option key={service} value={service} />)}</datalist><div className="mt-4 space-y-3">{items.map((item, index) => <div key={index} className="grid gap-3 rounded-xl bg-[#F8F8F3] p-3 sm:grid-cols-[minmax(0,1.8fr)_80px_minmax(0,1fr)_minmax(0,1fr)_auto]"><label className="relative text-[9px] font-bold">Detail item<input value={item.detail} onFocus={() => setActiveServiceIndex(index)} onChange={(event) => { updateItem(index, "detail", event.target.value); setActiveServiceIndex(index); }} onBlur={() => setTimeout(() => setActiveServiceIndex(null), 150)} className="mt-1 w-full rounded-lg border border-line bg-white px-3 py-2 text-[11px] font-normal outline-none transition-colors focus:border-navy" placeholder="Pilih layanan atau ketik manual" required />{activeServiceIndex === index && serviceSuggestions.length > 0 && <div className="absolute left-0 right-0 top-full z-30 mt-1 max-h-48 overflow-y-auto rounded-xl border border-line bg-white p-1 shadow-xl" role="listbox">{serviceSuggestions.filter((service) => service.toLowerCase().includes(item.detail.toLowerCase())).map((service) => <button key={service} type="button" onMouseDown={(event) => event.preventDefault()} onClick={() => { updateItem(index, "detail", service); setActiveServiceIndex(null); }} className="block w-full rounded-lg px-3 py-2 text-left text-[10px] font-normal text-navy transition-colors hover:bg-lime hover:text-navy" role="option">{service}</button>)}</div>}</label><label className="text-[9px] font-bold">Jumlah<input type="number" min="1" value={item.quantity} onChange={(event) => updateItem(index, "quantity", event.target.value)} className="mt-1 w-full rounded-lg border border-line bg-white px-3 py-2 text-[11px] font-normal outline-none focus:border-navy" required /></label><label className="text-[9px] font-bold">Harga<input inputMode="numeric" value={formatMoneyInput(item.price)} onChange={(event) => updateItem(index, "price", formatMoneyInput(event.target.value))} className="mt-1 w-full rounded-lg border border-line bg-white px-3 py-2 text-[11px] font-normal outline-none focus:border-navy" placeholder="Rp 600.000" required /></label><label className="text-[9px] font-bold">Diskon <span className="font-normal text-slate2">(% atau Rp)</span><input inputMode="decimal" value={item.discount} onChange={(event) => updateItem(index, "discount", sanitizeDiscountInput(event.target.value))} className="mt-1 w-full rounded-lg border border-line bg-white px-3 py-2 text-[11px] font-normal outline-none focus:border-navy" placeholder="10% atau Rp 50.000" /></label><div className="flex items-end"><button type="button" onClick={() => setItems((current) => current.length > 1 ? current.filter((_, itemIndex) => itemIndex !== index) : current)} className="mb-0.5 grid h-8 w-8 place-items-center rounded-lg border border-line text-slate2" aria-label="Hapus item"><X size={14} /></button></div><p className="text-[9px] text-slate2 sm:col-span-5">Jumlah item: <strong className="text-navy">{formatMoney(itemTotal(item))}</strong></p></div>)}</div></div><div className="mt-5 ml-auto max-w-sm space-y-2 border-t border-line pt-4 text-[11px]"><div className="flex justify-between"><span className="text-slate2">Sub Total</span><strong>{formatMoney(subtotal)}</strong></div><label className="flex items-center justify-between gap-4"><span className="text-slate2">DP</span><input inputMode="numeric" value={formatMoneyInput(form.dp)} onChange={(event) => setForm({ ...form, dp: formatMoneyInput(event.target.value) })} className="w-36 rounded-lg border border-line bg-[#F8F8F3] px-3 py-2 text-right text-[11px] outline-none" placeholder="Rp 0" /></label><label className="flex items-center justify-between gap-4"><span className="text-slate2">Diskon <span className="text-[9px]">(% atau Rp)</span></span><input inputMode="decimal" value={form.discount} onChange={(event) => setForm({ ...form, discount: sanitizeDiscountInput(event.target.value) })} className="w-36 rounded-lg border border-line bg-[#F8F8F3] px-3 py-2 text-right text-[11px] outline-none" placeholder="10% atau Rp 0" /></label><div className="flex justify-between border-t border-line pt-3 text-base font-bold"><span>Total</span><span>{formatMoney(total)}</span></div></div><div className="mt-6 flex justify-end gap-2"><button type="button" onClick={resetForm} className="rounded-xl border border-line px-4 py-3 text-[10px] font-bold">Batal</button><button type="submit" className="rounded-xl bg-lime px-5 py-3 text-[10px] font-bold text-navy">Simpan invoice</button></div></form></div>}</main>
  );
}


export default InvoicePage;


import { useEffect, useState } from "react";
import { Tags } from "lucide-react";
import { supabase } from "../../lib/supabaseClient";

function ServicesPage() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(Boolean(supabase));
  const [error, setError] = useState("");
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [note, setNote] = useState("");
  const [features, setFeatures] = useState("");
  const [status, setStatus] = useState("Aktif");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingServiceId, setEditingServiceId] = useState(null);
  useEffect(() => {
    if (!supabase) return;
    supabase.from("services").select("*").order("created_at", { ascending: false }).then(({ data, error: queryError }) => {
      if (queryError) setError(`Data layanan tidak dapat dimuat: ${queryError.message}`);
      else setServices(data || []);
      setLoading(false);
    });
  }, []);

  const openEditService = (service) => {
    setEditingServiceId(service.id);
    setName(service.name);
    setPrice(service.price);
    setNote(service.note);
    setFeatures(service.features?.join("\n") || "");
    setStatus(service.status);
    setModalOpen(true);
  };

  const formatPrice = (value) => {
    const digits = value.replace(/\D/g, "");
    return digits ? `Rp ${Number(digits).toLocaleString("id-ID")}` : "";
  };

  const addService = async (event) => {
    event.preventDefault();
    if (!name.trim() || !price.trim()) return;
    if (!supabase) {
      setError("Supabase belum dikonfigurasi.");
      return;
    }
    const serviceData = { name: name.trim(), price: price.trim(), note: note.trim() || "Layanan TurkiUp", features: features.split("\n").map((feature) => feature.trim()).filter(Boolean), status };
    const result = editingServiceId === null
      ? await supabase.from("services").insert(serviceData).select().single()
      : await supabase.from("services").update(serviceData).eq("id", editingServiceId).select().single();
    if (result.error) {
      setError(`Layanan tidak dapat disimpan: ${result.error.message}`);
      return;
    }
    setServices((items) => editingServiceId === null ? [result.data, ...items] : items.map((item) => item.id === editingServiceId ? result.data : item));
    setName("");
    setPrice("");
    setNote("");
    setFeatures("");
    setStatus("Aktif");
    setEditingServiceId(null);
    setModalOpen(false);
  };

  return (
    <main className="mx-auto max-w-[1440px] px-5 py-8 lg:px-8 lg:py-10" data-testid="admin-services-page">
      {error && <p className="mt-4 rounded-xl bg-orange/10 px-4 py-3 text-[11px] text-orange">{error}</p>}
      <section className="rounded-[24px] bg-navy p-5 text-paper sm:p-6" data-testid="admin-services-form"><div className="flex items-center justify-between gap-4"><div><p className="text-[9px] font-bold uppercase tracking-[0.16em] text-lime">Tambah layanan</p><h2 className="mt-1 font-display text-[21px] font-bold">Atur penawaran TurkiUp</h2></div><button type="button" onClick={() => setModalOpen(true)} className="inline-flex shrink-0 items-center justify-center rounded-xl bg-lime px-5 py-3 text-[11px] font-bold text-navy transition-transform hover:-translate-y-0.5" data-testid="service-open-modal">Tambah layanan</button></div></section>
      {modalOpen && <div className="fixed inset-0 z-[60] grid place-items-center bg-navy/60 p-5" role="dialog" aria-modal="true" aria-labelledby="service-modal-title"><div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl bg-white p-6 text-navy shadow-2xl sm:p-7"><div className="flex items-start justify-between gap-4"><div><p className="text-[9px] font-bold uppercase tracking-[0.16em] text-orange">Tambah layanan</p><h2 id="service-modal-title" className="mt-1 font-display text-2xl font-bold">{editingServiceId === null ? "Buat kartu layanan" : "Edit kartu layanan"}</h2></div><button type="button" onClick={() => setModalOpen(false)} className="rounded-full border border-line px-3 py-1 text-lg leading-none text-slate2" aria-label="Tutup popup">×</button></div><form onSubmit={addService} className="mt-6 space-y-4"><input value={name} onChange={(event) => setName(event.target.value)} required placeholder="Nama layanan" className="w-full rounded-xl border border-line bg-[#F8F8F3] px-4 py-3 text-sm outline-none focus:border-navy" aria-label="Nama layanan" data-testid="service-name" /><input value={price} onChange={(event) => setPrice(formatPrice(event.target.value))} required inputMode="numeric" placeholder="Rp 50.000" className="w-full rounded-xl border border-line bg-[#F8F8F3] px-4 py-3 text-sm outline-none focus:border-navy" aria-label="Harga layanan" data-testid="service-price" /><textarea value={note} onChange={(event) => setNote(event.target.value)} placeholder="Deskripsi singkat" className="min-h-24 w-full resize-y rounded-xl border border-line bg-[#F8F8F3] px-4 py-3 text-sm outline-none focus:border-navy" aria-label="Deskripsi layanan" data-testid="service-note" /><textarea value={features} onChange={(event) => setFeatures(event.target.value)} placeholder="Fitur layanan, satu fitur per baris" className="min-h-32 w-full resize-y rounded-xl border border-line bg-[#F8F8F3] px-4 py-3 text-sm outline-none focus:border-navy" aria-label="Fitur layanan" data-testid="service-features" /><div className="flex items-center justify-between rounded-xl border border-line bg-[#F8F8F3] px-4 py-3"><div><span className="block text-sm font-bold">Status layanan</span><span className={`text-[10px] font-bold ${status === "Aktif" ? "text-emerald-600" : "text-slate2"}`}>{status}</span></div><button type="button" onClick={() => setStatus((currentStatus) => currentStatus === "Aktif" ? "Nonaktif" : "Aktif")} className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full p-1 transition-colors ${status === "Aktif" ? "bg-lime" : "bg-slate-300"}`} aria-label={`Status layanan ${status}`} aria-pressed={status === "Aktif"} data-testid="service-status"><span className={`block h-5 w-5 rounded-full bg-navy shadow-sm transition-transform ${status === "Aktif" ? "translate-x-5" : "translate-x-0"}`} /></button></div><div className="flex justify-end gap-2"><button type="button" onClick={() => setModalOpen(false)} className="rounded-full border border-line px-4 py-2 text-xs font-bold text-slate2">Batal</button><button type="submit" className="rounded-full bg-navy px-5 py-2 text-xs font-bold text-lime" data-testid="service-create">Simpan layanan</button></div></form></div></div>}
      <section className="mt-6 rounded-[24px] border border-line bg-white p-5 sm:p-6" data-testid="admin-services-list"><div className="flex items-center justify-between"><div><p className="text-[9px] font-bold uppercase tracking-[0.16em] text-orange">Layanan TurkiUp</p><h2 className="mt-1 font-display text-[17px] font-bold">Daftar layanan</h2></div><Tags size={18} className="text-slate2" /></div><div className="mt-5 overflow-x-auto"><table className="w-full min-w-[680px] text-left"><thead><tr className="border-b border-line text-[7px] font-bold uppercase tracking-[0.14em] text-slate2"><th className="pb-3">Layanan</th><th className="pb-3">Harga</th><th className="pb-3">Deskripsi</th><th className="pb-3">Status</th><th className="pb-3 text-right">Aksi</th></tr></thead><tbody className="divide-y divide-line">{services.map((service) => <tr key={service.id}><td className="py-4 text-[11px] font-bold">{service.name}</td><td className="py-4 text-[11px] font-bold text-navy">{service.price}</td><td className="max-w-[280px] py-4 text-[10px] text-slate2"><p className="truncate" title={service.note}>{service.note}</p>{service.features?.length > 0 && <span className="mt-1 block truncate text-[9px] text-slate2" title={service.features.join(" · ")}>{service.features.join(" · ")}</span>}</td><td className="py-4"><span className={`rounded-full px-2.5 py-1 text-[7px] font-bold ${service.status === "Aktif" ? "bg-lime text-navy" : "bg-slate-100 text-slate2"}`}>{service.status}</span></td><td className="py-4 text-right"><button onClick={() => openEditService(service)} className="rounded-full border border-line px-3 py-1.5 text-[9px] font-bold text-slate2 hover:border-navy hover:text-navy" data-testid={`service-edit-${service.id}`}>Edit</button></td></tr>)}</tbody></table></div></section>
    </main>
  );
}


export default ServicesPage;

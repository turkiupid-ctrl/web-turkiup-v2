import { useEffect, useState } from "react";
import { Plus, WalletCards } from "lucide-react";
import { supabase } from "../../lib/supabaseClient";

function CityLivingCostsPage() {
  const [cities, setCities] = useState([]);
  const [costs, setCosts] = useState([]);
  const [selectedCity, setSelectedCity] = useState("");
  const [cityName, setCityName] = useState("");
  const [error, setError] = useState("");
  const [currency, setCurrency] = useState("TRY");
  const [form, setForm] = useState({ apartment: "", dormitory: "", food: "", transport: "" });
  const [modalOpen, setModalOpen] = useState(false);

  const loadData = async () => {
    if (!supabase) return;
    const [{ data: cityData, error: cityError }, { data: costData, error: costError }] = await Promise.all([
      supabase.from("cities").select("id, name").eq("is_active", true).order("name"),
      supabase.from("city_living_costs").select("id, city_id, category, value, icon, sort_order, cities(name)").order("sort_order"),
    ]);
    if (cityError || costError) setError(cityError?.message || costError?.message || "Data biaya hidup tidak dapat dimuat.");
    setCities(cityData || []);
    setCosts(costData || []);
  };

  useEffect(() => { loadData(); }, []);

  const saveCost = async (event) => {
    event.preventDefault();
    if (!supabase || !cityName.trim()) return;
    let cityId = selectedCity;
    if (!cityId) {
      const { data: city, error: cityError } = await supabase.from("cities").upsert({ name: cityName.trim(), country: "Türkiye", is_active: true }, { onConflict: "name" }).select("id, name").single();
      if (cityError) { setError(cityError.message); return; }
      cityId = city.id;
      setCities((items) => items.some((item) => item.id === city.id) ? items : [...items, city]);
    }
    const entries = [["Apartemen", form.apartment], ["Asrama", form.dormitory], ["Makan", form.food], ["Transportasi", form.transport]].filter(([, value]) => value.trim());
    if (!entries.length) return;
    const rows = entries.map(([category, value], index) => ({ city_id: cityId, category, value: `${currency === "IDR" ? "Rp " : "₺ "}${Number(value.trim()).toLocaleString("id-ID")}`, icon: category === "Transportasi" ? "Bus" : category === "Makan" ? "ShoppingBasket" : "Home", sort_order: index + 1 }));
    const { data, error: saveError } = await supabase.from("city_living_costs").upsert(rows, { onConflict: "city_id,category" }).select("id, city_id, category, value, icon, sort_order, cities(name)");
    if (saveError) { setError(saveError.message); return; }
    setCosts((items) => { const savedIds = new Set(data.map((item) => item.id)); return [...items.filter((item) => !savedIds.has(item.id)), ...data]; });
    setForm({ apartment: "", dormitory: "", food: "", transport: "" });
    setCityName("");
    setSelectedCity("");
    setCurrency("TRY");
    setModalOpen(false);
  };

  return <main className="mx-auto max-w-[1440px] px-5 py-8 lg:px-8 lg:py-10" data-testid="admin-city-living-costs-page">
    {error && <p className="mb-4 rounded-2xl border-l-4 border-orange bg-orange/10 p-4 text-xs text-slate2">{error}</p>}
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"><div><p className="font-body text-[11px] font-bold uppercase tracking-[0.18em] text-orange">Database kota</p><h1 className="mt-2 font-display text-[28px] font-bold leading-tight">Biaya hidup kota</h1></div><button onClick={() => setModalOpen(true)} className="inline-flex items-center justify-center gap-2 rounded-full bg-lime px-5 py-3 font-body text-xs font-bold text-navy transition-transform duration-300 hover:-translate-y-0.5"><Plus size={16} />Tambah biaya</button></div>
    <section className="mt-8 rounded-[24px] border border-line bg-white p-5 sm:p-6"><div className="flex items-center gap-3"><span className="grid h-11 w-11 place-items-center rounded-2xl bg-lime text-navy"><WalletCards size={20} /></span><div><p className="font-body text-[11px] font-bold uppercase tracking-[0.16em] text-orange">Biaya bersama per kota</p><h2 className="mt-1 font-display text-xl font-bold">Daftar biaya hidup</h2></div></div><div className="mt-6 overflow-x-auto"><table className="w-full min-w-[620px] text-left"><thead><tr className="border-b border-line text-[9px] font-bold uppercase tracking-[0.14em] text-slate2"><th className="pb-3">Kota</th><th className="pb-3">Kategori</th><th className="pb-3">Nilai</th><th className="pb-3">Urutan</th></tr></thead><tbody className="divide-y divide-line">{costs.map((cost) => <tr key={cost.id}><td className="py-4 text-sm font-bold">{cost.cities?.name || "-"}</td><td className="py-4 text-sm">{cost.category}</td><td className="py-4 text-sm text-slate2">{cost.value}</td><td className="py-4 text-sm text-slate2">{cost.sort_order}</td></tr>)}</tbody></table>{!costs.length && <p className="py-12 text-center text-sm text-slate2">Belum ada biaya hidup.</p>}</div></section>
    {modalOpen && <div className="fixed inset-0 z-[60] grid place-items-center bg-navy/70 p-5"><form onSubmit={saveCost} data-lenis-prevent className="customer-modal-scroll w-full max-w-lg rounded-[28px] border border-line bg-white p-7 text-navy shadow-[0_25px_70px_-30px_rgba(11,13,26,0.65)] sm:p-9"><p className="font-body text-[11px] font-bold uppercase tracking-[0.18em] text-orange">Biaya hidup</p><h2 className="mt-2 font-display text-[28px] font-bold">Tambah biaya kota</h2><div className="mt-6 grid gap-4"><input value={cityName} onChange={(event) => { setCityName(event.target.value); setSelectedCity(""); }} onBlur={() => setCityName((value) => value.trim().replace(/\b\w/g, (letter) => letter.toUpperCase()))} required placeholder="Nama Kota" className="w-full rounded-xl border border-line bg-[#F8F8F3] px-4 py-3 text-sm capitalize outline-none focus:border-navy focus:ring-2 focus:ring-lime" /><div className="flex items-center justify-between rounded-2xl border border-line bg-[#F8F8F3] px-4 py-3"><div><p className="font-body text-sm font-bold">Mata uang</p><p className="font-body text-xs text-slate2">{currency === "IDR" ? "Rupiah Indonesia" : "Lira Türkiye"}</p></div><button type="button" onClick={() => setCurrency((value) => value === "TRY" ? "IDR" : "TRY")} className={`relative inline-flex h-7 w-12 items-center rounded-full p-1 transition-colors ${currency === "IDR" ? "bg-lime" : "bg-navy"}`} role="switch" aria-checked={currency === "IDR"}><span className={`h-5 w-5 rounded-full bg-white transition-transform ${currency === "IDR" ? "translate-x-5" : "translate-x-0"}`} /></button></div>{[["apartment", "Biaya Apartemen"], ["dormitory", "Biaya Asrama"], ["food", "Biaya Makan"], ["transport", "Biaya Transportasi"]].map(([key, label]) => <label key={key} className="block"><span className="mb-1.5 block font-body text-xs font-bold text-slate2">{label} <span className="font-normal">({currency === "IDR" ? "Rp" : "₺"})</span></span><input inputMode="numeric" value={form[key] ? Number(form[key]).toLocaleString("id-ID") : ""} onChange={(event) => setForm((current) => ({ ...current, [key]: event.target.value.replace(/\D/g, "") }))} placeholder="1.000" className="w-full rounded-xl border border-line bg-[#F8F8F3] px-4 py-3 text-sm outline-none focus:border-navy focus:ring-2 focus:ring-lime" /></label>)}</div><div className="mt-8 flex justify-end gap-2 border-t border-line pt-6"><button type="button" onClick={() => setModalOpen(false)} className="rounded-full border border-line bg-white px-5 py-2.5 font-body text-xs font-bold text-navy transition-colors duration-300 hover:bg-navy hover:text-lime">Batal</button><button type="submit" className="rounded-full bg-lime px-6 py-2.5 font-body text-xs font-bold text-navy transition-transform duration-300 hover:-translate-y-0.5">Simpan biaya</button></div></form></div>}
  </main>;
}

export default CityLivingCostsPage;

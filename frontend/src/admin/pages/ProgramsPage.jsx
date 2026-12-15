import { useEffect, useState } from "react";
import { GraduationCap, Search } from "lucide-react";
import { supabase } from "../../lib/supabaseClient";

function ProgramsPage({ search, setSearch, level, setLevel }) {
  const [programs, setPrograms] = useState([]);
  const [error, setError] = useState("");
  useEffect(() => {
    if (!supabase) return;
    supabase
      .from("programs")
      .select("id, name, faculty, level, language, tuition_semester, status, universities(title, name)")
      .order("name")
      .then(({ data, error: loadError }) => {
        if (loadError) setError(`Data jurusan tidak dapat dimuat: ${loadError.message}`);
        else setPrograms((data || []).map((program) => ({
          ...program,
          university: program.universities?.title || program.universities?.name || "-",
          tuitionSemester: Number(program.tuition_semester) || 0,
        })));
      });
  }, []);
  const [currency, setCurrency] = useState("IDR");
  const currencyConfig = {
    IDR: { symbol: "Rp", locale: "id-ID", rate: 17500 },
    TRY: { symbol: "₺", locale: "tr-TR", rate: 38 },
    USD: { symbol: "$", locale: "en-US", rate: 1.08 },
  };
  const selectedCurrency = currencyConfig[currency] || currencyConfig.IDR;
  const formatTuition = (amount) => `${selectedCurrency.symbol}${Math.round(amount * selectedCurrency.rate).toLocaleString(selectedCurrency.locale)}`;
  const filtered = programs.filter((program) =>
    `${program.name} ${program.university} ${program.faculty}`.toLowerCase().includes(search.toLowerCase()) &&
    (level === "Semua" || program.level === level),
  );

  return (
    <main className="mx-auto max-w-[1440px] px-5 py-8 lg:px-8 lg:py-10" data-testid="admin-programs-page">
      {error && <p className="mb-4 rounded-xl bg-orange/10 px-4 py-3 text-[11px] text-orange">{error}</p>}
      <div className="flex justify-end">
        <button className="inline-flex items-center justify-center gap-2 rounded-full bg-navy px-5 py-3 text-[11px] font-bold text-lime transition-transform duration-300 hover:-translate-y-0.5" data-testid="admin-add-program"><GraduationCap size={16} /> Tambah jurusan</button>
      </div>
      <section className="mt-8 rounded-[24px] border border-line bg-white p-5 sm:p-6" data-testid="admin-program-list">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between"><div className="flex items-center gap-2 rounded-full border border-line bg-[#F8F8F3] px-4 py-2.5 md:w-80"><Search size={16} className="text-slate2" /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Cari jurusan..." className="min-w-0 flex-1 bg-transparent text-[11px] outline-none placeholder:text-slate2" data-testid="admin-program-search" /></div><div className="flex flex-wrap gap-2"><div className="flex gap-2">{["Semua", "S1", "S2"].map((option) => <button key={option} onClick={() => setLevel(option)} className={`rounded-full px-4 py-2 text-[9px] font-bold transition-colors duration-300 ${level === option ? "bg-navy text-lime" : "border border-line text-navy hover:border-navy"}`} data-testid={`admin-program-filter-${option.toLowerCase()}`}>{option}</button>)}</div><select value={currency} onChange={(event) => setCurrency(event.target.value)} className="rounded-full border border-line bg-white px-4 py-2 text-[9px] font-bold text-navy outline-none" aria-label="Pilih mata uang" data-testid="admin-program-currency"><option value="IDR">Rupiah (Rp)</option><option value="TRY">Lira (₺)</option><option value="USD">Dollar ($)</option></select></div></div>
        <div className="mt-6 overflow-x-auto"><table className="w-full min-w-[940px] text-left"><thead><tr className="border-b border-line text-[7px] font-bold uppercase tracking-[0.14em] text-slate2"><th className="pb-3">Jurusan</th><th className="pb-3">Universitas</th><th className="pb-3">Fakultas</th><th className="pb-3">Jenjang</th><th className="pb-3">Bahasa</th><th className="pb-3">Biaya / semester</th><th className="pb-3">Status</th><th className="pb-3 text-right">Aksi</th></tr></thead><tbody className="divide-y divide-line">{filtered.map((program) => <tr key={`${program.university}-${program.name}`}><td className="py-4 text-[11px] font-bold text-navy">{program.name}</td><td className="py-4 text-[11px] text-slate2">{program.university}</td><td className="py-4 text-[11px] text-slate2">{program.faculty}</td><td className="py-4"><span className="rounded-full bg-mint px-2.5 py-1 text-[7px] font-bold">{program.level}</span></td><td className="py-4 text-[11px] text-slate2">{program.language}</td><td className="py-4 text-[11px] font-bold text-navy">{formatTuition(program.tuitionSemester)}</td><td className="py-4"><span className={`rounded-full px-2.5 py-1 text-[7px] font-bold ${program.status === "Aktif" ? "bg-lime text-navy" : "bg-orange/10 text-orange"}`}>{program.status}</span></td><td className="py-4 text-right"><button className="rounded-full border border-line px-3 py-1.5 text-[9px] font-bold text-slate2 transition-colors duration-300 hover:border-navy hover:text-navy" data-testid={`admin-edit-program-${program.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}>Edit</button></td></tr>)}</tbody></table>{filtered.length === 0 && <p className="py-12 text-center text-[11px] text-slate2">Jurusan tidak ditemukan.</p>}</div>
      </section>
    </main>
  );
}


export default ProgramsPage;

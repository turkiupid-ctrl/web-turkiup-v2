import { Building2, Search } from "lucide-react";
import { ADMIN_UNIVERSITIES } from "../data/adminMock";

function UniversitiesPage({ search, setSearch, type, setType }) {
  const filtered = ADMIN_UNIVERSITIES.filter((university) =>
    `${university.name} ${university.city}`.toLowerCase().includes(search.toLowerCase()) &&
    (type === "Semua" || university.type === type),
  );

  return (
    <main className="mx-auto max-w-[1440px] px-5 py-8 lg:px-8 lg:py-10" data-testid="admin-universities-page">
      <div className="flex justify-end">
        <button className="inline-flex items-center justify-center gap-2 rounded-full bg-navy px-5 py-3 text-[11px] font-bold text-lime transition-transform duration-300 hover:-translate-y-0.5" data-testid="admin-add-university"><Building2 size={16} /> Tambah universitas</button>
      </div>
      <section className="mt-8 rounded-[24px] border border-line bg-white p-5 sm:p-6" data-testid="admin-university-list">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between"><div className="flex items-center gap-2 rounded-full border border-line bg-[#F8F8F3] px-4 py-2.5 md:w-80"><Search size={16} className="text-slate2" /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Cari universitas..." className="min-w-0 flex-1 bg-transparent text-[11px] outline-none placeholder:text-slate2" data-testid="admin-university-search" /></div><div className="flex gap-2">{["Semua", "Negeri", "Swasta"].map((option) => <button key={option} onClick={() => setType(option)} className={`rounded-full px-4 py-2 text-[9px] font-bold transition-colors duration-300 ${type === option ? "bg-navy text-lime" : "border border-line text-navy hover:border-navy"}`} data-testid={`admin-university-filter-${option.toLowerCase()}`}>{option}</button>)}</div></div>
        <div className="mt-6 overflow-x-auto"><table className="w-full min-w-[700px] text-left"><thead><tr className="border-b border-line text-[7px] font-bold uppercase tracking-[0.14em] text-slate2"><th className="pb-3">Universitas</th><th className="pb-3">Kota</th><th className="pb-3">Tipe</th><th className="pb-3">Jurusan</th><th className="pb-3">Status</th><th className="pb-3 text-right">Aksi</th></tr></thead><tbody className="divide-y divide-line">{filtered.map((university) => <tr key={university.name} className="group"><td className="py-4"><div className="flex items-center gap-3"><span className="grid h-11 w-11 place-items-center rounded-xl bg-paper p-1"><img src={university.logo} alt={university.name} className="h-full w-full object-contain" /></span><span className="font-bold">{university.name}</span></div></td><td className="py-4 text-[11px] text-slate2">{university.city}</td><td className="py-4 text-[11px] text-slate2">{university.type}</td><td className="py-4 text-[11px] font-bold">{university.programs}</td><td className="py-4"><span className={`rounded-full px-2.5 py-1 text-[7px] font-bold ${university.status === "Aktif" ? "bg-lime text-navy" : "bg-orange/10 text-orange"}`}>{university.status}</span></td><td className="py-4 text-right"><button className="rounded-full border border-line px-3 py-1.5 text-[9px] font-bold text-slate2 transition-colors duration-300 hover:border-navy hover:text-navy" data-testid={`admin-edit-university-${university.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}>Edit</button></td></tr>)} </tbody></table>{filtered.length === 0 && <p className="py-12 text-center text-[11px] text-slate2">Universitas tidak ditemukan.</p>}</div>
      </section>
    </main>
  );
}


export default UniversitiesPage;

import { useState } from "react";
import { CalendarDays, Search } from "lucide-react";
import { ADMIN_SCHEDULES } from "../data/adminMock";

function SchedulesPage() {
  const [search, setSearch] = useState("");
  const statusStyles = { "Sedang buka": "bg-lime text-navy", "Segera dibuka": "bg-orange text-white", "Jadwal menyusul": "bg-slate-100 text-slate2", Ditutup: "bg-slate-100 text-slate2" };
  const filteredSchedules = ADMIN_SCHEDULES.filter((item) =>
    `${item.university} ${item.city} ${item.intake} ${item.status}`.toLowerCase().includes(search.toLowerCase()),
  );
  const groupedSchedules = filteredSchedules.reduce((groups, item) => {
    const key = `${item.university}-${item.city}`;
    if (!groups[key]) groups[key] = { university: item.university, city: item.city, schedules: [] };
    groups[key].schedules.push(item);
    return groups;
  }, {});

  return (
    <main className="mx-auto max-w-[1440px] px-5 py-8 lg:px-8 lg:py-10" data-testid="admin-schedules-page">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"><div className="flex items-center gap-2 rounded-full border border-line bg-white px-4 py-2.5 sm:w-80"><Search size={15} className="text-slate2" /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Cari jadwal..." className="min-w-0 flex-1 bg-transparent text-[11px] outline-none placeholder:text-slate2" data-testid="admin-schedule-search" /></div><button className="inline-flex items-center justify-center gap-2 rounded-full bg-navy px-5 py-3 text-[11px] font-bold text-lime transition-transform duration-300 hover:-translate-y-0.5" data-testid="admin-add-schedule"><CalendarDays size={16} /> Tambah jadwal</button></div>
      <section className="mt-8 rounded-[24px] border border-line bg-white p-5 sm:p-6" data-testid="admin-schedule-list">
        <div className="space-y-4">{Object.values(groupedSchedules).map((group) => <article key={`${group.university}-${group.city}`} className="overflow-hidden rounded-2xl border border-line" data-testid={`admin-schedule-group-${group.university.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}><div className="flex flex-col gap-2 bg-[#F8F8F3] px-4 py-4 sm:flex-row sm:items-center sm:justify-between"><div><p className="font-bold">{group.university}</p></div><span className="w-fit rounded-full bg-mint px-2.5 py-1 text-[7px] font-bold text-navy">{group.schedules.length} jadwal</span></div><div className="overflow-x-auto"><table className="w-full min-w-[980px] table-fixed text-left"><colgroup><col className="w-[20%]" /><col className="w-[13%]" /><col className="w-[13%]" /><col className="w-[27%]" /><col className="w-[15%]" /><col className="w-[12%]" /></colgroup><thead><tr className="border-b border-line text-[7px] font-bold uppercase tracking-[0.14em] text-slate2"><th className="px-4 pb-3 pt-4">Periode</th><th className="pb-3 pt-4">Tanggal mulai</th><th className="pb-3 pt-4">Tanggal berakhir</th><th className="pb-3 pt-4">Dokumen diterima</th><th className="pb-3 pt-4">Status</th><th className="pb-3 pr-4 pt-4 text-right">Aksi</th></tr></thead><tbody className="divide-y divide-line">{group.schedules.map((item) => <tr key={item.id}><td className="px-4 py-4 font-bold">{item.intake}</td><td className="py-4 text-[11px] text-slate2">{item.startDate}</td><td className="py-4 text-[11px] text-slate2">{item.endDate}</td><td className="py-4 pr-3"><div className="flex max-w-[260px] flex-wrap gap-1.5">{item.documents.map((document) => <span key={document} className="rounded-full border border-line bg-[#F8F8F3] px-2 py-1 text-[7px] font-bold text-slate2">{document}</span>)}</div></td><td className="py-4"><span className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-[7px] font-bold ${statusStyles[item.status]}`}>{item.status}</span></td><td className="py-4 pr-4 text-right"><button className="rounded-full border border-line px-3 py-1.5 text-[9px] font-bold text-slate2 transition-colors duration-300 hover:border-navy hover:text-navy" data-testid={`admin-edit-schedule-${item.id}`}>Edit</button></td></tr>)}</tbody></table></div></article>)}</div>
      </section>
    </main>
  );
}


export default SchedulesPage;

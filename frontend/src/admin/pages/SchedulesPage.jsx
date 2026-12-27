import { useEffect, useRef, useState } from "react";
import { CalendarDays, Search, ChevronDown } from "lucide-react";
import { supabase } from "../../lib/supabaseClient";

function ScheduleSelect({ value, onChange, options, ariaLabel, searchable = false }) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);
  const [query, setQuery] = useState("");
  const selectedOption = options.find((option) => option.value === value);
  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) setOpen(false);
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);
  const filteredOptions = options.filter((option) => option.label.toLowerCase().includes(query.toLowerCase()));

  return <div ref={containerRef} className="relative">
    <button type="button" aria-label={ariaLabel} onClick={() => { setOpen((current) => !current); setQuery(""); }} className="flex w-full items-center justify-between rounded-xl border border-line bg-[#F8F8F3] px-4 py-3 text-left text-sm font-normal outline-none transition-colors hover:border-navy focus:border-navy focus:ring-2 focus:ring-lime"><span>{selectedOption?.label || "Pilih universitas"}</span><ChevronDown size={16} className={`transition-transform ${open ? "rotate-180" : ""}`} /></button>
    {open && <div className="absolute left-0 top-[calc(100%+6px)] z-20 w-full overflow-hidden rounded-xl border border-line bg-white p-1.5 shadow-[0_16px_35px_-18px_rgba(11,13,26,0.65)]">
      {searchable && <input autoFocus value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Ketik untuk mencari..." className="mb-1.5 w-full rounded-lg border border-line bg-[#F8F8F3] px-3 py-2.5 text-sm outline-none focus:border-navy focus:ring-2 focus:ring-lime" />}
      <div className="max-h-60 overflow-y-auto">{filteredOptions.map((option) => <button key={option.value} type="button" onClick={() => { onChange(option.value); setOpen(false); setQuery(""); }} className={`block w-full rounded-lg px-3 py-2.5 text-left text-sm ${option.value === value ? "bg-lime font-bold" : "hover:bg-[#F8F8F3]"}`}>{option.label}</button>)}</div>
      {filteredOptions.length === 0 && <p className="px-3 py-2 text-sm text-slate2">Universitas tidak ditemukan.</p>}
    </div>}
  </div>;
}

const DOCUMENT_OPTIONS = [
  "Ijazah S1",
  "Transkrip nilai atau SKL S1",
  "Ijazah S2",
  "Transkrip nilai atau SKL S2",
  "TR-YÖS",
  "SAT / SAT 1 (Scholastic Aptitude Test)",
  "ACT (American College Testing)",
  "Ijazah SMA / High School Diploma / Lise Diploması",
  "Abitur / German Abitur (Jerman)",
  "IB (International Baccalaureate)",
  "GCE / GCE-AL / GCE-AS (General Certificate of Education Advanced / AS Level)",
  "Cambridge International AL and ASL Exams",
  "Matura / Austria Matura",
  "French Baccalaureate / Baccalaureate",
  "TQDK / DIM (Azerbaijan)",
  "AP (Advanced Placement)",
  "WAEC (West African Examinations Council)",
  "WASSCE / WASSCE-WAE (West African Senior School Certificate Examination)",
  "KCSE (Kenya Certificate of Secondary Education)",
  "Fachgebundene Hochschulreife (Jerman)",
  "YKS (Yükseköğretim Kurumları Sınavı - Turki)",
  "MCAT (Medical College Admission Test)",
  "EGE (Unified State Exam - Rusia)",
  "ENT (Unified National Testing - Kazakhstan)",
  "CBSE (Central Board of Secondary Education - India)",
  "CISCE (Council for the Indian School Certificate Examinations - India)",
  "ATAR (Australian Tertiary Admission Rank - Australia)",
  "GED (General Educational Development)",
  "Tawjihi (Yordania / Palestina)",
  "National Exams (Ujian Nasional Umum)",
];

function DocumentMultiSelect({ value, onChange }) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);
  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) setOpen(false);
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);
  const selected = value ? value.split(",").map((item) => item.trim()).filter(Boolean) : [];
  const suggestions = DOCUMENT_OPTIONS.filter((option) => option.toLowerCase().includes(query.toLowerCase()) && !selected.includes(option));
  const update = (next) => onChange(next.join(", "));

  return <div ref={containerRef} className="relative">
    <div className="flex min-h-[48px] flex-wrap items-center gap-2 rounded-xl border border-line bg-[#F8F8F3] px-3 py-2 focus-within:border-navy focus-within:ring-2 focus-within:ring-lime">
      {selected.map((item) => <span key={item} className="inline-flex items-center gap-1 rounded-full bg-lime px-2.5 py-1 text-xs font-bold text-navy">{item}<button type="button" aria-label={`Hapus ${item}`} onClick={() => update(selected.filter((selectedItem) => selectedItem !== item))} className="text-sm leading-none">×</button></span>)}
      <input value={query} onFocus={() => setOpen(true)} onChange={(event) => { setQuery(event.target.value); setOpen(true); }} placeholder={selected.length ? "Tambah dokumen..." : "Ketik untuk mencari dokumen..."} className="min-w-[180px] flex-1 bg-transparent py-1 text-sm outline-none" />
    </div>
    {open && suggestions.length > 0 && <div className="absolute left-0 top-[calc(100%+6px)] z-30 max-h-60 w-full overflow-y-auto rounded-xl border border-line bg-white p-1.5 shadow-[0_16px_35px_-18px_rgba(11,13,26,0.65)]">{suggestions.map((option) => <button key={option} type="button" onMouseDown={(event) => event.preventDefault()} onClick={() => { update([...selected, option]); setQuery(""); setOpen(true); }} className="block w-full rounded-lg px-3 py-2.5 text-left text-sm hover:bg-[#F8F8F3]">{option}</button>)}</div>}
  </div>;
}

function getAutomaticStatus(startDate, endDate) {
  const today = new Date().toISOString().slice(0, 10);
  if (!startDate) return "Jadwal menyusul";
  if (today < startDate) return "Segera dibuka";
  if (endDate && today > endDate) return "Ditutup";
  return "Sedang buka";
}

function SchedulesPage() {
  const [search, setSearch] = useState("");
  const [schedules, setSchedules] = useState([]);
  const [universities, setUniversities] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const emptyForm = { university_id: "", intake: "", start_date: "", end_date: "", announcement_date: "", announcement_source: "", documents: "", status: "Jadwal menyusul" };
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");
  const loadSchedules = () => {
    if (!supabase) return;
    supabase.from("schedules").select("id, university_id, intake, start_date, end_date, announcement_date, announcement_source, documents, status, universities(title, name, city)").order("start_date").then(({ data, error: loadError }) => {
      if (loadError) setError(`Data jadwal tidak dapat dimuat: ${loadError.message}`);
      else setSchedules((data || []).map((item) => ({ ...item, university: item.universities?.title || item.universities?.name || "-", city: item.universities?.city || "-", startDate: item.start_date || "-", endDate: item.end_date || "-", documents: Array.isArray(item.documents) ? item.documents : [], }))); });
  };
  useEffect(() => {
    loadSchedules();
    if (supabase) supabase.from("universities").select("id, title, name, city").order("title").then(({ data }) => setUniversities(data || []));
  }, []);
  const saveSchedule = async (event) => {
    event.preventDefault();
    const payload = { university_id: form.university_id, intake: form.intake.trim(), start_date: form.start_date || null, end_date: form.end_date || null, announcement_date: form.announcement_date || null, announcement_source: form.announcement_source.trim() || null, documents: form.documents.split(",").map((item) => item.trim()).filter(Boolean), status: getAutomaticStatus(form.start_date, form.end_date) };
    const request = editingId
      ? supabase.from("schedules").update(payload).eq("id", editingId)
      : supabase.from("schedules").insert(payload);
    const { error: saveError } = await request;
    if (saveError) setError(`Jadwal tidak dapat disimpan: ${saveError.message}`);
    else { setModalOpen(false); setEditingId(null); setForm(emptyForm); loadSchedules(); }
  };
  const statusStyles = { "Sedang buka": "bg-lime text-navy", "Segera dibuka": "bg-orange text-white", "Jadwal menyusul": "bg-slate-100 text-slate2", Ditutup: "bg-slate-100 text-slate2" };
  const filteredSchedules = schedules.filter((item) =>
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
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"><div className="flex items-center gap-2 rounded-full border border-line bg-white px-4 py-2.5 sm:w-80"><Search size={15} className="text-slate2" /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Cari jadwal..." className="min-w-0 flex-1 bg-transparent text-[11px] outline-none placeholder:text-slate2" data-testid="admin-schedule-search" /></div><button onClick={() => { setEditingId(null); setForm(emptyForm); setModalOpen(true); }} className="inline-flex items-center justify-center gap-2 rounded-full bg-navy px-5 py-3 text-[11px] font-bold text-lime transition-transform duration-300 hover:-translate-y-0.5" data-testid="admin-add-schedule"><CalendarDays size={16} /> Tambah jadwal</button></div>
      {modalOpen && <div className="fixed inset-0 z-[60] grid place-items-center bg-navy/70 p-5"><form onSubmit={saveSchedule} className="w-full max-w-xl rounded-[28px] border border-line bg-white p-7 text-navy shadow-[0_25px_70px_-30px_rgba(11,13,26,0.65)] sm:p-9"><div className="flex items-start justify-between"><div><p className="font-display text-2xl font-bold">{editingId ? "Edit jadwal" : "Tambah jadwal"}</p><p className="mt-1 text-xs text-slate2">Simpan jadwal pendaftaran ke Supabase.</p></div><button type="button" onClick={() => setModalOpen(false)} className="text-2xl text-slate2">×</button></div><div className="mt-6 grid gap-4 sm:grid-cols-2"><label className="grid gap-2 text-sm font-bold sm:col-span-2">Universitas<ScheduleSelect value={form.university_id} onChange={(value) => setForm({ ...form, university_id: value })} ariaLabel="Pilih universitas" searchable options={universities.map((item) => ({ value: String(item.id), label: item.title || item.name }))} /></label><label className="grid gap-2 text-sm font-bold">Periode<input value={form.intake} onChange={(event) => setForm({ ...form, intake: event.target.value })} className="w-full rounded-xl border border-line bg-[#F8F8F3] px-4 py-3 text-sm" required /></label><label className="grid gap-2 text-sm font-bold">Tanggal mulai<input type="date" value={form.start_date} onChange={(event) => setForm({ ...form, start_date: event.target.value })} className="w-full rounded-xl border border-line bg-[#F8F8F3] px-4 py-3 text-sm" /></label><label className="grid gap-2 text-sm font-bold">Tanggal berakhir<input type="date" value={form.end_date} onChange={(event) => setForm({ ...form, end_date: event.target.value })} className="w-full rounded-xl border border-line bg-[#F8F8F3] px-4 py-3 text-sm" /></label><label className="grid gap-2 text-sm font-bold">Waktu pengumuman<input type="date" value={form.announcement_date} onChange={(event) => setForm({ ...form, announcement_date: event.target.value })} className="w-full rounded-xl border border-line bg-[#F8F8F3] px-4 py-3 text-sm" placeholder="Kosong jika belum ada" /></label><label className="grid gap-2 text-sm font-bold">Sumber pengumuman<input value={form.announcement_source} onChange={(event) => setForm({ ...form, announcement_source: event.target.value })} placeholder="BY, email, website, atau lainnya" className="w-full rounded-xl border border-line bg-[#F8F8F3] px-4 py-3 text-sm" /></label><label className="grid gap-2 text-sm font-bold sm:col-span-2">Dokumen diterima<DocumentMultiSelect value={form.documents} onChange={(documents) => setForm({ ...form, documents })} /></label></div><div className="mt-8 flex justify-end gap-2 border-t border-line pt-6"><button type="button" onClick={() => setModalOpen(false)} className="rounded-full border border-line px-5 py-2.5 text-xs font-bold">Batal</button><button type="submit" className="rounded-full bg-lime px-6 py-2.5 text-xs font-bold text-navy">Simpan jadwal</button></div></form></div>}
      <section className="mt-8 rounded-[24px] border border-line bg-white p-5 sm:p-6" data-testid="admin-schedule-list">
        <div className="space-y-4">{Object.values(groupedSchedules).map((group) => <article key={`${group.university}-${group.city}`} className="overflow-hidden rounded-2xl border border-line" data-testid={`admin-schedule-group-${group.university.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}><div className="flex flex-col gap-2 bg-[#F8F8F3] px-4 py-4 sm:flex-row sm:items-center sm:justify-between"><div><p className="font-bold">{group.university}</p></div><span className="w-fit rounded-full bg-mint px-2.5 py-1 text-[7px] font-bold text-navy">{group.schedules.length} jadwal</span></div><div className="overflow-x-auto"><table className="w-full min-w-[980px] table-fixed text-left"><colgroup><col className="w-[17%]" /><col className="w-[11%]" /><col className="w-[11%]" /><col className="w-[23%]" /><col className="w-[15%]" /><col className="w-[11%]" /><col className="w-[12%]" /></colgroup><thead><tr className="border-b border-line text-[7px] font-bold uppercase tracking-[0.14em] text-slate2"><th className="px-4 pb-3 pt-4">Periode</th><th className="pb-3 pt-4">Tanggal mulai</th><th className="pb-3 pt-4">Tanggal berakhir</th><th className="pb-3 pt-4">Dokumen diterima</th><th className="pb-3 pt-4">Pengumuman</th><th className="pb-3 pt-4">Status</th><th className="pb-3 pr-4 pt-4 text-right">Aksi</th></tr></thead><tbody className="divide-y divide-line">{group.schedules.map((item) => <tr key={item.id}><td className="px-4 py-4 font-bold">{item.intake}</td><td className="py-4 text-[11px] text-slate2">{item.startDate}</td><td className="py-4 text-[11px] text-slate2">{item.endDate}</td><td className="py-4 pr-3"><div className="flex max-w-[220px] flex-wrap gap-1.5">{item.documents.slice(0, 2).map((document) => <span key={document} title={document} className="max-w-[105px] truncate rounded-full border border-line bg-[#F8F8F3] px-2 py-1 text-[7px] font-bold text-slate2">{document}</span>)}{item.documents.length > 2 && <span title={item.documents.slice(2).join(", ")} className="rounded-full border border-line bg-[#F8F8F3] px-2 py-1 text-[7px] font-bold text-slate2">+{item.documents.length - 2}</span>}</div></td><td className="py-4"><div className="max-w-[130px] text-[10px] text-slate2"><span className="block truncate" title={item.announcement_source || "Belum ada sumber"}>{item.announcement_date || "-"}</span>{item.announcement_source && <span className="block truncate text-[8px]" title={item.announcement_source}>{item.announcement_source}</span>}</div></td><td className="py-4"><span className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-[7px] font-bold ${statusStyles[item.status]}`}>{item.status}</span></td><td className="py-4 pr-4 text-right"><button onClick={() => { setEditingId(item.id); setForm({ university_id: String(item.university_id), intake: item.intake || "", start_date: item.start_date || "", end_date: item.end_date || "", announcement_date: item.announcement_date || "", announcement_source: item.announcement_source || "", documents: item.documents.join(", "), status: item.status }); setModalOpen(true); }} className="rounded-full border border-line px-3 py-1.5 text-[9px] font-bold text-slate2 transition-colors duration-300 hover:border-navy hover:text-navy" data-testid={`admin-edit-schedule-${item.id}`}>Edit</button></td></tr>)}</tbody></table></div></article>)}</div>
      </section>
    </main>
  );
}


export default SchedulesPage;

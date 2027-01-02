import { useEffect, useRef, useState } from "react";
import { Download, GraduationCap, Search, Upload, ChevronDown } from "lucide-react";
import * as XLSX from "xlsx";
import { supabase } from "../../lib/supabaseClient";

function ThemedSelect({ value, onChange, options, ariaLabel, className = "", searchable = false }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const containerRef = useRef(null);
  const selected = options.find((option) => option.value === value) || options[0];
  const filteredOptions = options.filter((option) =>
    option.label.toLowerCase().includes(query.toLowerCase()),
  );

  useEffect(() => {
    const close = (event) => {
      if (!containerRef.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <button
        type="button"
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => { setOpen((current) => !current); setQuery(""); }}
        className="flex h-full w-full items-center justify-between rounded-xl border border-line bg-[#F8F8F3] px-4 py-3 text-left text-sm font-normal text-navy outline-none transition-colors hover:border-navy focus:border-navy focus:ring-2 focus:ring-lime"
      >
        <span className="truncate">{selected?.label}</span>
        <ChevronDown size={16} className={`ml-2 shrink-0 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div role="listbox" className="absolute left-0 top-[calc(100%+6px)] z-20 w-full overflow-hidden rounded-xl border border-line bg-white p-1.5 shadow-[0_16px_35px_-18px_rgba(11,13,26,0.65)]">
          {searchable && <input autoFocus value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Ketik nama universitas..." className="mb-1.5 w-full rounded-lg border border-line bg-[#F8F8F3] px-3 py-2.5 text-sm font-normal outline-none focus:border-navy focus:ring-2 focus:ring-lime" />}
          {filteredOptions.map((option) => (
            <button
              type="button"
              role="option"
              aria-selected={option.value === value}
              key={option.value}
              onClick={() => { onChange(option.value); setOpen(false); }}
              className={`block w-full rounded-lg px-3 py-2.5 text-left text-sm transition-colors ${option.value === value ? "bg-lime font-bold text-navy" : "text-navy hover:bg-[#F8F8F3]"}`}
            >
              {option.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function ProgramsPage({ search, setSearch, level, setLevel }) {
  const PROGRAMS_PER_PAGE = 50;
  const [programs, setPrograms] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [universities, setUniversities] = useState([]);
  const [error, setError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [importPreview, setImportPreview] = useState({ records: [], errors: [] });
  const importInputRef = useRef(null);
  const [form, setForm] = useState({
    university_id: "",
    name: "",
    faculty: "",
    level: "S1",
    language: "Turkish",
    tuition_semester: "",
    status: "Aktif",
    currency: "TRY",
  });
  const loadPrograms = () => {
    if (!supabase) return;
    supabase
      .from("programs")
      .select("id, name, faculty, level, language, tuition_semester, currency, status, university_id, universities(title, name)")
      .order("name")
      .then(({ data, error: loadError }) => {
        if (loadError) setError(`Data jurusan tidak dapat dimuat: ${loadError.message}`);
        else setPrograms((data || []).map((program) => ({
          ...program,
          university: program.universities?.title || program.universities?.name || "-",
          tuitionSemester: Number(program.tuition_semester) || 0,
          currency: program.currency || "TRY",
        })));
      });
  };
  useEffect(() => {
    if (!supabase) return;
    loadPrograms();
    supabase.from("universities").select("id, title, name").order("title").then(({ data, error: loadError }) => {
      if (loadError) setError(`Data universitas tidak dapat dimuat: ${loadError.message}`);
      else setUniversities(data || []);
    });
  }, []);
  const exportPrograms = () => {
    const rows = programs.map((program) => ({
      name: program.name,
      university: program.university,
      faculty: program.faculty,
      level: program.level,
      language: program.language,
      tuition_semester: program.tuitionSemester,
      currency: program.currency || "TRY",
      status: program.status,
    }));
    const workbook = XLSX.utils.book_new();
    const worksheet = XLSX.utils.json_to_sheet(rows);
    XLSX.utils.book_append_sheet(workbook, worksheet, "Jurusan");
    XLSX.writeFile(workbook, "jurusan.xlsx");
  };
  const downloadTemplate = () => {
    const workbook = XLSX.utils.book_new();
    const worksheet = XLSX.utils.json_to_sheet([
      { name: "Contoh Jurusan IDR", university: "Nama Universitas", faculty: "Fakultas", level: "S1", language: "Turkish", tuition_semester: 15000000, currency: "IDR", status: "Aktif" },
      { name: "Contoh Jurusan TRY", university: "Nama Universitas", faculty: "Fakultas", level: "S1", language: "Turkish", tuition_semester: 1500000, currency: "TRY", status: "Aktif" },
      { name: "Contoh Jurusan USD", university: "Nama Universitas", faculty: "Fakultas", level: "S2", language: "English", tuition_semester: 2500, currency: "USD", status: "Draft" },
    ]);
    XLSX.utils.book_append_sheet(workbook, worksheet, "Template Jurusan");
    XLSX.writeFile(workbook, "template-jurusan.xlsx");
  };
  const importPrograms = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    let rows;
    try {
      const workbook = XLSX.read(await file.arrayBuffer(), { type: "array" });
      const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
      rows = XLSX.utils.sheet_to_json(firstSheet, { defval: "" });
    } catch {
      setError("File XLSX tidak dapat dibaca.");
      return;
    }
    const universityByName = new Map(universities.map((university) => [(university.title || university.name).toLowerCase(), university.id]));
    const errors = [];
    const records = rows.map((row, index) => {
      const universityName = String(row.university || row.Universitas || "").trim();
      const name = String(row.name || row.Nama || "").trim();
      const levelValue = String(row.level || row.Jenjang || "S1").trim();
      const currencyValue = String(row.currency || row.MataUang || "TRY").trim().toUpperCase();
      const tuitionValue = Number(row.tuition_semester || row["Biaya / semester"] || 0);
      if (!name) errors.push(`Baris ${index + 2}: nama jurusan wajib diisi.`);
      if (!universityByName.has(universityName.toLowerCase())) errors.push(`Baris ${index + 2}: universitas tidak ditemukan (${universityName || "kosong"}).`);
      if (!["D2", "S1", "S2", "S3"].includes(levelValue)) errors.push(`Baris ${index + 2}: jenjang harus D2, S1, S2, atau S3.`);
      if (!Number.isFinite(tuitionValue) || tuitionValue < 0) errors.push(`Baris ${index + 2}: biaya harus berupa angka >= 0.`);
      if (!["IDR", "TRY", "USD"].includes(currencyValue)) errors.push(`Baris ${index + 2}: mata uang harus IDR, TRY, atau USD.`);
      return { university_id: universityByName.get(universityName.toLowerCase()), name, faculty: String(row.faculty || row.Fakultas || "").trim(), level: levelValue, language: String(row.language || row.Bahasa || "Turkish").trim(), tuition_semester: tuitionValue || 0, currency: currencyValue, status: row.status || row.Status || "Aktif" };
    }).filter((record) => record.university_id && record.name);
    setImportPreview({ records, errors });
    setImportModalOpen(true);
  };
  const confirmImport = async () => {
    if (importPreview.errors.length || !importPreview.records.length) return;
    const { error: importError } = await supabase.from("programs").insert(importPreview.records);
    if (importError) setError(`Data jurusan tidak dapat diimpor: ${importError.message}`);
    else { setError(""); setImportModalOpen(false); setImportPreview({ records: [], errors: [] }); loadPrograms(); }
  };
  const openForm = () => {
    setForm({ university_id: universities[0]?.id || "", name: "", faculty: "", level: "S1", language: "Turkish", tuition_semester: "", currency: "TRY", status: "Aktif" });
    setModalOpen(true);
  };
  const saveProgram = async (event) => {
    event.preventDefault();
    if (!form.university_id || !form.name.trim()) {
      setError("Universitas dan nama jurusan wajib diisi.");
      return;
    }
    const { data, error: saveError } = await supabase.from("programs").insert({
      university_id: form.university_id,
      name: form.name.trim(),
      faculty: form.faculty.trim(),
      level: form.level,
      language: form.language.trim(),
      tuition_semester: Number(String(form.tuition_semester).replace(/\D/g, "")) || 0,
      currency: form.currency,
      status: form.status,
    }).select("id, name, faculty, level, language, tuition_semester, currency, status, university_id, universities(title, name)").single();
    if (saveError) {
      setError(`Jurusan tidak dapat disimpan: ${saveError.message}`);
      return;
    }
    setPrograms((items) => [...items, { ...data, university: data.universities?.title || data.universities?.name || "-", tuitionSemester: Number(data.tuition_semester) || 0, currency: data.currency || "TRY" }]);
    setModalOpen(false);
  };
  const [currency, setCurrency] = useState("IDR");
  const currencyConfig = {
    IDR: { symbol: "Rp", locale: "id-ID", rate: 17500 },
    TRY: { symbol: "₺", locale: "tr-TR", rate: 38 },
    USD: { symbol: "$", locale: "en-US", rate: 1.08 },
  };
  const selectedCurrency = currencyConfig[currency] || currencyConfig.IDR;
  const formatTuition = (amount, programCurrency = currency) => {
    const config = currencyConfig[programCurrency] || selectedCurrency;
    return `${config.symbol}${Math.round(amount).toLocaleString("id-ID")}`;
  };
  const formatInputAmount = (value) => {
    const digits = String(value || "").replace(/\D/g, "");
    return digits ? Number(digits).toLocaleString("id-ID") : "";
  };
  const searchTerms = search.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const filtered = programs.filter((program) => {
    const searchable = `${program.name} ${program.university} ${program.faculty} ${program.language} ${program.level}`.toLowerCase();
    return searchTerms.every((term) => searchable.includes(term)) &&
      (level === "Semua" || program.level === level);
  });
  const pageCount = Math.max(1, Math.ceil(filtered.length / PROGRAMS_PER_PAGE));
  const visiblePrograms = filtered.slice((currentPage - 1) * PROGRAMS_PER_PAGE, currentPage * PROGRAMS_PER_PAGE);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, level]);

  useEffect(() => {
    setCurrentPage((page) => Math.min(page, pageCount));
  }, [pageCount]);

  return (
    <main className="mx-auto max-w-[1440px] px-5 py-8 lg:px-8 lg:py-10" data-testid="admin-programs-page">
      {error && <p className="mb-4 rounded-xl bg-orange/10 px-4 py-3 text-[11px] text-orange">{error}</p>}
      <div className="flex flex-wrap justify-end gap-2">
        <input ref={importInputRef} type="file" accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" onChange={importPrograms} className="hidden" />
        <button type="button" onClick={() => setImportModalOpen(true)} className="inline-flex items-center justify-center gap-2 rounded-full border border-line bg-white px-4 py-3 text-[11px] font-bold text-navy transition-transform duration-300 hover:-translate-y-0.5"><Download size={15} /> Import XLSX</button>
        <button type="button" onClick={exportPrograms} className="inline-flex items-center justify-center gap-2 rounded-full border border-line bg-white px-4 py-3 text-[11px] font-bold text-navy transition-transform duration-300 hover:-translate-y-0.5"><Upload size={15} /> Export XLSX</button>
        <button onClick={openForm} className="inline-flex items-center justify-center gap-2 rounded-full bg-navy px-5 py-3 text-[11px] font-bold text-lime transition-transform duration-300 hover:-translate-y-0.5" data-testid="admin-add-program"><GraduationCap size={16} /> Tambah jurusan</button>
      </div>
      {importModalOpen && (
        <div className="fixed inset-0 z-[70] grid place-items-center bg-navy/70 p-5">
          <div className="w-full max-w-lg rounded-[28px] border border-line bg-white p-7 text-navy shadow-[0_25px_70px_-30px_rgba(11,13,26,0.65)] sm:p-9">
            <div className="flex items-start justify-between gap-4"><div><p className="font-display text-2xl font-bold">Import jurusan</p><p className="mt-1 text-xs text-slate2">Unduh template atau unggah file untuk divalidasi terlebih dahulu.</p></div><button type="button" onClick={() => { setImportModalOpen(false); setImportPreview({ records: [], errors: [] }); }} className="text-2xl text-slate2" aria-label="Tutup">×</button></div>
            <div className="mt-6 grid gap-3"><button type="button" onClick={downloadTemplate} className="rounded-xl border border-lime bg-lime px-4 py-3 text-left text-xs font-bold text-navy transition-colors hover:border-navy">Download template `template-jurusan.xlsx`</button><input ref={importInputRef} type="file" accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" onChange={importPrograms} className="block w-full rounded-xl border border-line bg-[#F8F8F3] px-4 py-3 text-xs" /></div>
            {importPreview.records.length > 0 && <p className="mt-4 rounded-xl bg-lime/20 px-4 py-3 text-xs font-bold">{importPreview.records.length} baris siap diimpor.</p>}
            {importPreview.errors.length > 0 && <div className="mt-4 max-h-40 overflow-y-auto rounded-xl bg-orange/10 px-4 py-3 text-xs text-orange"><p className="font-bold">Perbaiki data berikut:</p>{importPreview.errors.map((item) => <p key={item} className="mt-1">{item}</p>)}</div>}
            <div className="mt-6 flex justify-end gap-2 border-t border-line pt-6"><button type="button" onClick={() => { setImportModalOpen(false); setImportPreview({ records: [], errors: [] }); }} className="rounded-full border border-line px-5 py-2.5 text-xs font-bold">Batal</button><button type="button" disabled={importPreview.errors.length > 0 || !importPreview.records.length} onClick={confirmImport} className="rounded-full bg-lime px-6 py-2.5 text-xs font-bold text-navy disabled:cursor-not-allowed disabled:opacity-50">Simpan impor</button></div>
          </div>
        </div>
      )}
      {modalOpen && (
        <div className="fixed inset-0 z-[60] grid place-items-center bg-navy/70 p-5">
          <form onSubmit={saveProgram} className="w-full max-w-xl rounded-[28px] border border-line bg-white p-7 text-navy shadow-[0_25px_70px_-30px_rgba(11,13,26,0.65)] sm:p-9">
            <div className="flex items-start justify-between gap-4"><div><p className="font-display text-2xl font-bold">Tambah jurusan</p><p className="mt-1 text-xs text-slate2">Tambahkan program studi dari database universitas.</p></div><button type="button" onClick={() => setModalOpen(false)} className="text-2xl text-slate2" aria-label="Tutup">×</button></div>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <label className="grid gap-2 text-sm font-bold sm:col-span-2">Universitas<ThemedSelect value={form.university_id} onChange={(value) => setForm({ ...form, university_id: value })} ariaLabel="Pilih universitas" searchable options={[{ value: "", label: "Pilih universitas" }, ...universities.map((university) => ({ value: String(university.id), label: university.title || university.name }))]} className="w-full" /></label>
              <label className="grid gap-2 text-sm font-bold">Nama jurusan<input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} className="w-full rounded-xl border border-line bg-[#F8F8F3] px-4 py-3 text-sm outline-none" required /></label>
              <label className="grid gap-2 text-sm font-bold">Fakultas<input value={form.faculty} onChange={(event) => setForm({ ...form, faculty: event.target.value })} className="w-full rounded-xl border border-line bg-[#F8F8F3] px-4 py-3 text-sm outline-none" /></label>
              <label className="grid gap-2 text-sm font-bold">Jenjang<ThemedSelect value={form.level} onChange={(value) => setForm({ ...form, level: value })} ariaLabel="Jenjang jurusan" options={["D2", "S1", "S2", "S3"].map((value) => ({ value, label: value }))} className="w-full" /></label>
              <label className="grid gap-2 text-sm font-bold">Bahasa<input value={form.language} onChange={(event) => setForm({ ...form, language: event.target.value })} className="w-full rounded-xl border border-line bg-[#F8F8F3] px-4 py-3 text-sm outline-none" /></label>
              <label className="grid min-w-0 gap-2 text-sm font-bold">Biaya / semester<div className="flex min-w-0 gap-2"><input inputMode="numeric" min="0" value={formatInputAmount(form.tuition_semester)} onChange={(event) => setForm({ ...form, tuition_semester: event.target.value.replace(/\D/g, "") })} className="min-w-0 flex-1 rounded-xl border border-line bg-[#F8F8F3] px-4 py-3 text-sm outline-none" /><ThemedSelect value={form.currency} onChange={(value) => setForm({ ...form, currency: value })} ariaLabel="Mata uang biaya per semester" options={[{ value: "IDR", label: "Rp" }, { value: "TRY", label: "₺" }, { value: "USD", label: "$" }]} className="w-20 shrink-0" /></div></label>
              <label className="grid min-w-0 gap-2 text-sm font-bold">Status<ThemedSelect value={form.status} onChange={(value) => setForm({ ...form, status: value })} ariaLabel="Status jurusan" options={["Aktif", "Draft"].map((value) => ({ value, label: value }))} className="w-full" /></label>
            </div>
            <div className="mt-8 flex justify-end gap-2 border-t border-line pt-6"><button type="button" onClick={() => setModalOpen(false)} className="rounded-full border border-line px-5 py-2.5 text-xs font-bold">Batal</button><button type="submit" className="rounded-full bg-lime px-6 py-2.5 text-xs font-bold text-navy">Simpan jurusan</button></div>
          </form>
        </div>
      )}
      <section className="mt-8 rounded-[24px] border border-line bg-white p-5 sm:p-6" data-testid="admin-program-list">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between"><div className="flex items-center gap-2 rounded-full border border-line bg-[#F8F8F3] px-4 py-2.5 md:w-80"><Search size={16} className="text-slate2" /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Cari jurusan..." className="min-w-0 flex-1 bg-transparent text-[11px] outline-none placeholder:text-slate2" data-testid="admin-program-search" /></div><div className="flex flex-wrap gap-2"><div className="flex gap-2">{["Semua", "D2", "S1", "S2"].map((option) => <button key={option} onClick={() => setLevel(option)} className={`rounded-full px-4 py-2 text-[9px] font-bold transition-colors duration-300 ${level === option ? "bg-navy text-lime" : "border border-line text-navy hover:border-navy"}`} data-testid={`admin-program-filter-${option.toLowerCase()}`}>{option}</button>)}</div></div></div>
        <div className="mt-6 overflow-x-auto"><table className="w-full min-w-[940px] text-left"><thead><tr className="border-b border-line text-[7px] font-bold uppercase tracking-[0.14em] text-slate2"><th className="w-56 max-w-56 pb-3">Jurusan</th><th className="pb-3">Universitas</th><th className="w-40 max-w-40 pb-3">Fakultas</th><th className="pb-3">Jenjang</th><th className="w-32 max-w-32 pb-3">Bahasa</th><th className="pb-3">Biaya / semester</th><th className="pb-3">Status</th><th className="pb-3 text-right">Aksi</th></tr></thead><tbody className="divide-y divide-line">{visiblePrograms.map((program) => <tr key={program.id || `${program.university}-${program.name}-${program.level}-${program.faculty}`}><td className="w-56 max-w-56 truncate py-4 text-[11px] font-bold text-navy" title={program.name}>{program.name}</td><td className="py-4 text-[11px] text-slate2">{program.university}</td><td className="w-40 max-w-40 truncate py-4 text-[11px] text-slate2" title={program.faculty}>{program.faculty}</td><td className="py-4"><span className="rounded-full bg-mint px-2.5 py-1 text-[7px] font-bold">{program.level}</span></td><td className="w-32 max-w-32 truncate py-4 text-[11px] text-slate2" title={program.language}>{program.language}</td><td className="py-4 text-[11px] font-bold text-navy">{formatTuition(program.tuitionSemester, program.currency)}</td><td className="py-4"><span className={`rounded-full px-2.5 py-1 text-[7px] font-bold ${program.status === "Aktif" ? "bg-lime text-navy" : "bg-orange/10 text-orange"}`}>{program.status}</span></td><td className="py-4 text-right"><button className="rounded-full border border-line px-3 py-1.5 text-[9px] font-bold text-slate2 transition-colors duration-300 hover:border-navy hover:text-navy" data-testid={`admin-edit-program-${program.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}>Edit</button></td></tr>)}</tbody></table>{filtered.length === 0 && <p className="py-12 text-center text-[11px] text-slate2">Jurusan tidak ditemukan.</p>}</div>
        {filtered.length > 0 && <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4"><p className="text-[10px] text-slate2">Menampilkan {((currentPage - 1) * PROGRAMS_PER_PAGE) + 1}-{Math.min(currentPage * PROGRAMS_PER_PAGE, filtered.length)} dari {filtered.length} jurusan</p><div className="flex items-center gap-2"><button type="button" onClick={() => setCurrentPage((page) => Math.max(1, page - 1))} disabled={currentPage === 1} className="rounded-full border border-line px-3 py-2 text-[10px] font-bold text-navy disabled:cursor-not-allowed disabled:opacity-40">Sebelumnya</button><span className="text-[10px] font-bold text-navy">Halaman {currentPage} / {pageCount}</span><button type="button" onClick={() => setCurrentPage((page) => Math.min(pageCount, page + 1))} disabled={currentPage === pageCount} className="rounded-full border border-line px-3 py-2 text-[10px] font-bold text-navy disabled:cursor-not-allowed disabled:opacity-40">Berikutnya</button></div></div>}
      </section>
    </main>
  );
}


export default ProgramsPage;

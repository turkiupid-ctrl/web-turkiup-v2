import { useEffect, useMemo, useState } from "react";
import { BookOpen, Search } from "lucide-react";
import { buildBreadcrumbSchema, SITE_URL, useSeo } from "./seo";
import { supabase } from "./supabaseClient";

const CURRENCY_SYMBOL = {
  TRY: "₺",
  USD: "$",
  EUR: "€",
  IDR: "Rp ",
};

function formatTuition(amount, currency = "TRY") {
  const numeric = Number(amount);
  if (!Number.isFinite(numeric) || numeric <= 0) return "Hubungi admin";
  const prefix = CURRENCY_SYMBOL[String(currency).toUpperCase()] || `${currency} `;
  return `${prefix}${numeric.toLocaleString("id-ID")} / semester`;
}

export default function Majors() {
  useSeo({
    title: "Daftar Jurusan Kuliah di Turki & Estimasi Biaya | TurkiUp",
    description:
      "Temukan pilihan jurusan kuliah di universitas Turki berdasarkan fakultas, jenjang, bahasa pengantar, dan estimasi biaya kuliah per semester.",
    canonicalPath: "/jurusan",
    structuredData: [
      {
        "@context": "https://schema.org",
        "@type": "CollectionPage",
        name: "Daftar Jurusan Kuliah di Turki",
        url: `${SITE_URL}/jurusan`,
        inLanguage: "id",
      },
      buildBreadcrumbSchema([
        { name: "Beranda", path: "/" },
        { name: "Jurusan", path: "/jurusan" },
      ]),
    ],
  });

  const [majors, setMajors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [query, setQuery] = useState("");
  const [level, setLevel] = useState("Semua");
  const [pageSize, setPageSize] = useState(50);
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    if (!supabase) {
      setLoadError("Database belum dikonfigurasi.");
      setLoading(false);
      return undefined;
    }

    let active = true;
    supabase
      .from("programs")
      .select("id, name, faculty, level, language, tuition_semester, currency, status, created_at, universities(title, name)")
      .eq("status", "Aktif")
      .order("name", { ascending: true })
      .then(({ data, error }) => {
        if (!active) return;
        if (error) {
          setLoadError(`Data jurusan tidak dapat dimuat: ${error.message}`);
          setMajors([]);
        } else {
          setMajors(
            (data || []).map((row) => ({
              id: row.id,
              name: row.name || "-",
              faculty: row.faculty || "-",
              university: row.universities?.title || row.universities?.name || "-",
              cost: formatTuition(row.tuition_semester, row.currency),
              costYear: row.created_at
                ? String(new Date(row.created_at).getFullYear())
                : "2026–2027",
              level: row.level || "S1",
              language: row.language || "-",
            }))
          );
        }
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const availableLevels = useMemo(() => {
    const unique = Array.from(new Set(majors.map((m) => m.level).filter(Boolean)));
    return ["Semua", ...unique];
  }, [majors]);

  const filteredMajors = useMemo(
    () =>
      majors.filter((major) => {
        const matchesQuery = `${major.name} ${major.faculty} ${major.university} ${major.language}`
          .toLowerCase()
          .includes(query.toLowerCase());
        return matchesQuery && (level === "Semua" || major.level === level);
      }),
    [majors, query, level]
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [query, level, pageSize]);

  const totalPages = Math.max(1, Math.ceil(filteredMajors.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const startIdx = (safePage - 1) * pageSize;
  const paginatedMajors = useMemo(
    () => filteredMajors.slice(startIdx, startIdx + pageSize),
    [filteredMajors, startIdx, pageSize]
  );

  const handlePageChange = (nextPage) => {
    setCurrentPage(nextPage);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <main className="min-h-screen bg-paper px-5 pb-20 pt-32 text-navy sm:px-8 lg:px-12">
      <div className="mx-auto max-w-[1200px]">
        <div className="max-w-3xl">
          <p className="font-body text-xs font-bold uppercase tracking-[0.18em] text-orange">Katalog akademik</p>
          <h1 className="mt-4 font-display text-4xl font-bold leading-tight sm:text-6xl">Temukan jurusan yang sesuai dengan arahmu.</h1>
          <p className="mt-5 max-w-2xl font-body text-base leading-relaxed text-slate2 sm:text-lg">Jelajahi pilihan jurusan di universitas Türkiye berdasarkan jenjang, bahasa pengantar, dan bidang yang ingin kamu dalami.</p>
        </div>

        <div className="mt-12 rounded-3xl bg-mint p-6 sm:p-8">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <label className="relative block w-full lg:max-w-xl">
              <Search size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate2" />
              <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Cari nama jurusan, fakultas, universitas, atau bahasa" aria-label="Cari jurusan" className="w-full rounded-2xl border border-line bg-white py-4 pl-11 pr-4 font-body text-sm text-navy outline-none focus:border-navy focus:ring-2 focus:ring-lime" />
            </label>
            {availableLevels.length > 1 && (
              <div className="flex flex-wrap gap-2">
                {availableLevels.map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setLevel(lvl)}
                    className={`rounded-full px-4 py-2 font-body text-xs font-bold transition-colors ${
                      level === lvl
                        ? "bg-navy text-lime"
                        : "border border-line bg-white text-navy hover:border-navy"
                    }`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {loadError && (
          <p className="mt-6 rounded-2xl border-l-4 border-orange bg-orange/10 p-4 font-body text-sm text-navy">
            {loadError}
          </p>
        )}

        <div className="mt-12 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-body text-xs font-bold uppercase tracking-[0.15em] text-slate2">Daftar program</p>
            <h2 className="mt-2 font-display text-3xl font-bold">{loading ? "Memuat jurusan..." : `${filteredMajors.length} pilihan jurusan`}</h2>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1.5 rounded-full border border-line bg-white px-2 py-1">
              <span className="pl-2 font-body text-xs font-bold text-slate2">Tampilkan:</span>
              {[50, 100, 200].map((size) => (
                <button
                  key={size}
                  type="button"
                  onClick={() => setPageSize(size)}
                  className={`rounded-full px-3 py-1 font-body text-xs font-bold transition-colors ${
                    pageSize === size
                      ? "bg-navy text-lime"
                      : "text-navy hover:bg-paper"
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="mt-6 overflow-x-auto rounded-3xl border border-line bg-white shadow-[0_20px_45px_-30px_rgba(11,13,26,0.4)]"><table className="w-full min-w-[860px] text-left"><thead className="bg-mint"><tr className="font-body text-xs font-bold uppercase tracking-[0.12em] text-slate2"><th className="px-5 py-4">Jurusan</th><th className="px-5 py-4">Fakultas</th><th className="px-5 py-4">Universitas</th><th className="px-5 py-4">Biaya</th><th className="px-5 py-4">Bahasa</th></tr></thead><tbody className="divide-y divide-line">{paginatedMajors.map((major) => <tr key={major.id} className="font-body text-sm transition-colors hover:bg-paper"><td className="px-5 py-5"><div className="flex items-center gap-3"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-lime text-navy"><BookOpen size={18} /></span><div><p className="font-bold text-navy">{major.name}</p><span className="mt-1 inline-flex rounded-full bg-paper px-2.5 py-1 text-xs font-bold text-slate2">{major.level}</span></div></div></td><td className="px-5 py-5 text-slate2">{major.faculty}</td><td className="px-5 py-5 font-bold text-navy">{major.university}</td><td className="px-5 py-5 font-bold text-navy">{major.cost}</td><td className="px-5 py-5 text-slate2">{major.language}</td></tr>)}</tbody></table></div>
        {!loading && filteredMajors.length > 0 && (
          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-line bg-white px-5 py-4">
            <p className="font-body text-xs text-slate2">
              Menampilkan <strong className="text-navy">{startIdx + 1}</strong>–<strong className="text-navy">{Math.min(startIdx + pageSize, filteredMajors.length)}</strong> dari <strong className="text-navy">{filteredMajors.length}</strong> jurusan
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => handlePageChange(Math.max(1, safePage - 1))}
                className="rounded-full border border-line px-4 py-2 font-body text-xs font-bold text-navy transition-colors hover:bg-navy hover:text-lime disabled:cursor-not-allowed disabled:opacity-40"
              >
                Sebelumnya
              </button>
              <span className="px-2 font-body text-xs font-bold text-navy">
                Halaman {safePage} / {totalPages}
              </span>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => handlePageChange(Math.min(totalPages, safePage + 1))}
                className="rounded-full border border-line px-4 py-2 font-body text-xs font-bold text-navy transition-colors hover:bg-navy hover:text-lime disabled:cursor-not-allowed disabled:opacity-40"
              >
                Berikutnya
              </button>
            </div>
          </div>
        )}
        {!loading && filteredMajors.length === 0 && <div className="mt-8 rounded-2xl border border-line bg-white p-10 text-center"><p className="font-display text-2xl font-bold">Jurusan tidak ditemukan</p><p className="mt-2 font-body text-sm text-slate2">Coba gunakan kata kunci lain atau ubah filter jenjang.</p></div>}
      </div>
    </main>
  );
}

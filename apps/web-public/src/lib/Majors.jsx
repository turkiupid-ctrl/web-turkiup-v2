import { useMemo, useState } from "react";
import { BookOpen, Search } from "lucide-react";
import { buildBreadcrumbSchema, SITE_URL, useSeo } from "./seo";

const MAJORS = [
  { name: "Computer Engineering", faculty: "Faculty of Engineering", university: "METU", cost: "₺75.000 / tahun", costYear: "2026–2027", level: "Sarjana", language: "Inggris", description: "Bangun fondasi teknologi, pemrograman, dan sistem digital untuk karier global." },
  { name: "Business Administration", faculty: "Faculty of Economics and Administrative Sciences", university: "Ankara University", cost: "₺35.000 / tahun", costYear: "2026–2027", level: "Sarjana", language: "Inggris", description: "Pelajari strategi bisnis, manajemen, dan pengambilan keputusan di lingkungan internasional." },
  { name: "Architecture", faculty: "Faculty of Architecture", university: "Sakarya University", cost: "₺60.000 / tahun", costYear: "2026–2027", level: "Sarjana", language: "Inggris", description: "Kembangkan ide ruang dan desain melalui studio, riset, serta pendekatan lintas disiplin." },
  { name: "Medicine", faculty: "Faculty of Medicine", university: "Ankara University", cost: "₺85.000 / tahun", costYear: "2026–2027", level: "Sarjana", language: "Turki", description: "Persiapkan diri untuk dunia kesehatan melalui pembelajaran sains dan praktik klinis." },
  { name: "International Relations", faculty: "Faculty of Political Sciences", university: "Sakarya University", cost: "₺36.000 / tahun", costYear: "2026–2027", level: "Sarjana", language: "Inggris", description: "Analisis isu global, diplomasi, dan hubungan antarnegara dari Türkiye." },
  { name: "Industrial Engineering", faculty: "Faculty of Engineering", university: "METU", cost: "₺68.000 / tahun", costYear: "2026–2027", level: "Sarjana", language: "Inggris", description: "Optimalkan proses, sistem, dan sumber daya untuk menciptakan solusi yang efisien." },
  { name: "Data Science", faculty: "Faculty of Computer and Information Sciences", university: "METU", cost: "₺82.000 / tahun", costYear: "2026–2027", level: "Magister", language: "Inggris", description: "Gunakan data, statistik, dan machine learning untuk menjawab tantangan nyata." },
  { name: "Turkish Language and Literature", faculty: "Faculty of Arts and Sciences", university: "Ankara University", cost: "₺32.000 / tahun", costYear: "2026–2027", level: "Sarjana", language: "Turki", description: "Kenali bahasa, sastra, dan budaya Türkiye melalui pengalaman akademik yang mendalam." },
];

export default function Majors() {
  useSeo({
    title: "Daftar Jurusan Kuliah di Turki & Estimasi Biaya | TurkiUp",
    description:
      "Temukan pilihan jurusan kuliah di universitas Turki berdasarkan fakultas, jenjang, bahasa pengantar, dan estimasi biaya kuliah per tahun akademik.",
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
  const [query, setQuery] = useState("");
  const level = "Semua";
  const filteredMajors = useMemo(() => MAJORS.filter((major) => {
    const matchesQuery = `${major.name} ${major.faculty} ${major.language}`.toLowerCase().includes(query.toLowerCase());
    return matchesQuery && (level === "Semua" || major.level === level);
  }), [query, level]);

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
              <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Cari nama jurusan, fakultas, atau bahasa" aria-label="Cari jurusan" className="w-full rounded-2xl border border-line bg-white py-4 pl-11 pr-4 font-body text-sm text-navy outline-none focus:border-navy focus:ring-2 focus:ring-lime" />
            </label>
          </div>
        </div>

        <div className="mt-12 flex items-end justify-between gap-4"><div><p className="font-body text-xs font-bold uppercase tracking-[0.15em] text-slate2">Daftar program</p><h2 className="mt-2 font-display text-3xl font-bold">{filteredMajors.length} pilihan jurusan</h2></div><span className="hidden font-body text-sm text-slate2 sm:block">Biaya adalah estimasi per tahun akademik.</span></div>
        <div className="mt-6 overflow-x-auto rounded-3xl border border-line bg-white shadow-[0_20px_45px_-30px_rgba(11,13,26,0.4)]"><table className="w-full min-w-[860px] text-left"><thead className="bg-mint"><tr className="font-body text-xs font-bold uppercase tracking-[0.12em] text-slate2"><th className="px-5 py-4">Jurusan</th><th className="px-5 py-4">Fakultas</th><th className="px-5 py-4">Universitas</th><th className="px-5 py-4">Biaya</th><th className="px-5 py-4">Tahun biaya</th></tr></thead><tbody className="divide-y divide-line">{filteredMajors.map((major) => <tr key={major.name} className="font-body text-sm transition-colors hover:bg-paper"><td className="px-5 py-5"><div className="flex items-center gap-3"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-lime text-navy"><BookOpen size={18} /></span><div><p className="font-bold text-navy">{major.name}</p><span className="mt-1 inline-flex rounded-full bg-paper px-2.5 py-1 text-xs font-bold text-slate2">{major.level}</span></div></div></td><td className="px-5 py-5 text-slate2">{major.faculty}</td><td className="px-5 py-5 font-bold text-navy">{major.university}</td><td className="px-5 py-5 font-bold text-navy">{major.cost}</td><td className="px-5 py-5 text-slate2">{major.costYear}</td></tr>)}</tbody></table></div>
        {filteredMajors.length === 0 && <div className="mt-8 rounded-2xl border border-line bg-white p-10 text-center"><p className="font-display text-2xl font-bold">Jurusan tidak ditemukan</p><p className="mt-2 font-body text-sm text-slate2">Coba gunakan kata kunci lain atau ubah filter jenjang.</p></div>}
      </div>
    </main>
  );
}

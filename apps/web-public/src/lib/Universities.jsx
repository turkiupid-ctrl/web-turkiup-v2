import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, BookOpen, Bus, CalendarDays, Check, FileCheck2, Globe2, Home, Instagram, MapPin, Search, SearchX, Share2, ShoppingBasket, Trophy, Youtube } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { WORKS } from "../data/content";
import { fetchUniversities, fetchUniversityBySlug } from "./universityData";
import { supabase } from "./supabaseClient";
import { buildBreadcrumbSchema, SITE_URL, toAbsoluteUrl, useSeo } from "./seo";

const DETAILS = {
  "ankara-university": {
    title: "Ankara University",
    city: "Ankara",
    website: "https://www.ankara.edu.tr/",
    instagram: "https://www.instagram.com/ankara_university/",
    youtube: "https://www.youtube.com/@AnkaraUniversitesi",
    type: "Universitas negeri",
    description: "Salah satu universitas tertua dan paling berpengalaman di Türkiye yang berlokasi di pusat kota Ankara. Kampus ini menawarkan pilihan program akademik yang luas, lingkungan belajar yang dinamis, serta dukungan bagi mahasiswa internasional. Dengan tradisi riset yang kuat dan komunitas akademik yang beragam, Ankara University menjadi pilihan menarik untuk membangun masa depan akademik dan profesional.",
    turkeyRanking: "#12 di Türkiye",
    turkeySource: "URAP Türkiye 2024–2025",
    worldRanking: "#901–950 dunia",
    worldSource: "QS World University Rankings 2025",
    facts: ["Didirikan pada 1946", "Kampus utama di Ankara", "Program S1, S2, dan S3"],
    programs: [["Teknik", "Fakultas Teknik", "₺45.000 / tahun"], ["Ilmu sosial", "Fakultas Ilmu Sosial dan Politik", "₺35.000 / tahun"], ["Kedokteran", "Fakultas Kedokteran", "₺85.000 / tahun"], ["Bahasa dan humaniora", "Fakultas Bahasa, Sejarah, dan Geografi", "₺32.000 / tahun"]],
  },
  "metu-middle-east-technical-university": {
    title: "METU – Middle East Technical University",
    city: "Ankara",
    website: "https://www.metu.edu.tr/",
    instagram: "https://www.instagram.com/metu_official/",
    youtube: "https://www.youtube.com/@metuofficial",
    type: "Universitas riset negeri",
    description: "Kampus riset berorientasi internasional yang dikenal kuat dalam bidang teknik, sains, dan inovasi. METU memiliki lingkungan akademik yang kompetitif dengan fasilitas pembelajaran dan riset yang terus berkembang. Mahasiswa dapat berinteraksi dalam komunitas multikultural, mengikuti berbagai kegiatan akademik, serta mempersiapkan diri untuk karier global di masa depan.",
    turkeyRanking: "#1 di Türkiye",
    turkeySource: "URAP Türkiye 2024–2025",
    worldRanking: "#351 dunia",
    worldSource: "QS World University Rankings 2025",
    facts: ["Lingkungan akademik internasional", "Kampus luas di Ankara", "Fokus teknik dan riset"],
    programs: [["Computer Engineering", "Faculty of Engineering", "₺75.000 / tahun"], ["Mechanical Engineering", "Faculty of Engineering", "₺68.000 / tahun"], ["Architecture", "Faculty of Architecture", "₺60.000 / tahun"], ["Economics", "Faculty of Economics and Administrative Sciences", "₺48.000 / tahun"]],
  },
  "sakarya-university": {
    title: "Sakarya University",
    city: "Sakarya",
    type: "Universitas negeri",
    description: "Pilihan kampus negeri dengan suasana kota yang nyaman dan beragam program studi untuk calon mahasiswa internasional. Sakarya University menawarkan pengalaman belajar yang seimbang antara kegiatan akademik, kehidupan kampus, dan eksplorasi lingkungan sekitar. Dukungan layanan mahasiswa serta komunitas yang aktif membantu mahasiswa beradaptasi dan berkembang selama menempuh pendidikan.",
    turkeyRanking: "#18 di Türkiye",
    turkeySource: "URAP Türkiye 2024–2025",
    worldRanking: "#1201–1400 dunia",
    worldSource: "QS World University Rankings 2025",
    website: "https://www.sakarya.edu.tr/",
    instagram: "https://www.instagram.com/sakarya_university/",
    youtube: "https://www.youtube.com/@sakaryauni",
    facts: ["Berada di Sakarya", "Pilihan program beragam", "Komunitas mahasiswa aktif"],
    programs: [["Engineering", "Faculty of Engineering", "₺42.000 / tahun"], ["Business", "Faculty of Business", "₺36.000 / tahun"], ["Education", "Faculty of Education", "₺30.000 / tahun"], ["Health sciences", "Faculty of Health Sciences", "₺50.000 / tahun"]],
  },
};

const INTAKES = [
  {
    id: "spring-2027",
    label: "Spring Intake 2027",
    period: "Pendaftaran aktif",
    closed: false,
    timeline: [{ label: "Pendaftaran dibuka", period: "Oktober–Desember 2026" }, { label: "Seleksi dan pengumpulan dokumen", period: "Desember 2026–Januari 2027" }, { label: "Pengumuman hasil", period: "Januari–Februari 2027" }, { label: "Registrasi ulang", period: "Februari 2027" }],
    documents: ["Ijazah atau surat keterangan lulus", "Transkrip nilai", "TR-YÖS atau hasil ujian masuk yang setara", "SAT (untuk program yang menerimanya)", "Paspor dan foto terbaru"],
  },
  {
    id: "fall-2026",
    label: "Fall Intake 2026",
    period: "Periode telah tutup",
    closed: true,
    timeline: [{ label: "Pendaftaran dibuka", period: "Januari–Mei 2026" }, { label: "Seleksi dan pengumpulan dokumen", period: "Mei–Juli 2026" }, { label: "Pengumuman hasil", period: "Juli–Agustus 2026" }, { label: "Registrasi ulang", period: "Agustus–September 2026" }],
    documents: ["Ijazah atau surat keterangan lulus", "Transkrip nilai", "TR-YÖS atau hasil ujian masuk yang setara", "SAT (untuk program yang menerimanya)", "Paspor dan foto terbaru"],
  },
];

const formatTuition = (value, currency) => {
  if (value === null || value === undefined || value === "") return "-";
  const amount = Number(value);
  const formatted = Number.isNaN(amount) ? String(value) : amount.toLocaleString("id-ID");
  const symbols = { TRY: "₺", IDR: "Rp", USD: "$" };
  return `${symbols[currency] || currency || ""} ${formatted}`.trim();
};

const formatDate = (value) => {
  if (!value) return "-";
  const date = new Date(`${value}T00:00:00`);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
};

const slugify = (title) => title.toLowerCase().replace(/–/g, "-").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
const getDetail = (university) => DETAILS[slugify(university.title)] || {
  title: university.title,
  city: university.type.split(" · ")[0],
  type: "Universitas di Türkiye",
  description: "Pelajari profil kampus, suasana kota, dan pilihan program studi yang tersedia untuk rencana kuliahmu di Türkiye. Setiap universitas memiliki karakter akademik, fasilitas, dan lingkungan belajar yang berbeda. Informasi ini dapat menjadi langkah awal untuk membandingkan pilihan kampus, memahami kebutuhan pendaftaran, dan menyusun rencana studi yang lebih terarah.",
  turkeyRanking: "Belum tersedia",
  turkeySource: "Sumber belum tersedia",
  worldRanking: "Belum tersedia",
  worldSource: "Sumber belum tersedia",
  website: "https://www.google.com",
  instagram: "https://www.instagram.com",
  youtube: "https://www.youtube.com",
  facts: ["Kampus di Türkiye", "Pilihan program akademik", "Terbuka untuk mahasiswa internasional"],
  programs: [["Program sarjana", "Fakultas terkait", "Hubungi kami"], ["Program pascasarjana", "Fakultas terkait", "Hubungi kami"], ["Program bahasa", "Fakultas terkait", "Hubungi kami"]],
};

function getUniversityInitials(title) {
  return String(title || "")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();
}

function UniversityCard({ university }) {
  const slug = university.slug || university.href?.split("/").pop() || slugify(university.title);
  return (
    <article className="group overflow-hidden rounded-3xl border border-line bg-white shadow-[0_20px_45px_-30px_rgba(11,13,26,0.45)]">
      <Link to={`/universitas/${slug}`} className="block">
        <div className="relative aspect-[16/10] overflow-hidden bg-navy">
          {university.img ? (
            <img src={university.img} alt={university.title} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
          ) : (
            <div className="grid h-full w-full place-items-center bg-gradient-to-br from-navy via-[#171B36] to-[#232952] font-display text-4xl font-bold tracking-wider text-lime/90">
              {getUniversityInitials(university.title)}
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-navy/70 via-transparent to-transparent" />
          <span className="absolute bottom-4 left-4 rounded-full bg-lime px-3 py-1 font-body text-xs font-bold text-navy">{university.type.split(" · ").pop()}</span>
        </div>
        <div className="p-5">
          <div className="flex items-start gap-3">
            <div className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl border border-line bg-paper p-2">
              {university.logo ? (
                <img src={university.logo} alt={`Logo ${university.title}`} className="max-h-full max-w-full object-contain" />
              ) : (
                <span className="font-display text-sm font-bold uppercase tracking-wide text-navy">
                  {getUniversityInitials(university.title)}
                </span>
              )}
            </div>
            <div className="min-w-0">
              <h2 className="font-display text-xl font-bold text-navy">{university.title}</h2>
              <p className="mt-2 flex items-center gap-1.5 font-body text-sm text-slate2"><MapPin size={15} />{university.type.split(" · ")[0]}</p>
            </div>
          </div>
          <div className="mt-4 flex items-center justify-between gap-3 border-t border-line pt-4">
            <p className="font-body text-xs font-bold text-slate2">Berdiri sejak <span className="text-navy">{university.founded}</span></p>
            <span className="inline-flex items-center gap-2 font-body text-sm font-bold text-navy">Profil <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" /></span>
          </div>
        </div>
      </Link>
    </article>
  );
}

export function UniversityList() {
  useSeo({
    title: "Daftar Universitas di Turki untuk Mahasiswa Indonesia | TurkiUp",
    description:
      "Jelajahi daftar universitas negeri dan swasta terbaik di Turki beserta kota, peringkat, jurusan, dan informasi pendaftaran mahasiswa internasional.",
    canonicalPath: "/universitas",
    structuredData: [
      {
        "@context": "https://schema.org",
        "@type": "CollectionPage",
        name: "Daftar Universitas di Turki",
        url: `${SITE_URL}/universitas`,
        inLanguage: "id",
      },
      buildBreadcrumbSchema([
        { name: "Beranda", path: "/" },
        { name: "Universitas", path: "/universitas" },
      ]),
    ],
  });
  const [query, setQuery] = useState("");
  const [universities, setUniversities] = useState([]);
  useEffect(() => {
    if (window.location.pathname === "/universitas/karab-k-university") window.history.replaceState({}, "", "/universitas/karabuk-university");
    fetchUniversities().then(({ data }) => setUniversities(data || []));
  }, []);
  const normalizedQuery = query.trim().toLowerCase();
  const filteredUniversities = universities.filter((university) => `${university.title} ${university.type}`.toLowerCase().includes(normalizedQuery));

  return (
    <main className="university-list-page min-h-screen bg-paper px-5 pb-20 pt-32 text-navy sm:px-8 lg:px-12">
      <div className="mx-auto max-w-[1200px]">
        <div className="max-w-3xl"><p className="font-body text-xs font-bold uppercase tracking-[0.18em] text-orange">Database kampus</p><h1 className="mt-4 font-display text-4xl font-bold leading-tight sm:text-6xl">Temukan universitas yang cocok untukmu.</h1><p className="mt-5 max-w-2xl font-body text-base leading-relaxed text-slate2 sm:text-lg">Jelajahi kampus pilihan di Türkiye, mulai dari lokasi, karakter kampus, hingga gambaran program studi.</p></div>
        <label className="relative mt-8 block max-w-xl"><Search size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate2" /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Cari nama universitas atau kota" aria-label="Cari nama universitas atau kota" className="w-full rounded-2xl border border-line bg-white py-4 pl-11 pr-4 font-body text-sm text-navy shadow-sm outline-none focus:border-navy focus:ring-2 focus:ring-lime" /></label>
        <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-3">{filteredUniversities.map((university) => <UniversityCard key={university.title} university={university} />)}</div>
        {filteredUniversities.length === 0 && <div className="university-empty-state mt-10 rounded-[28px] border border-line bg-white p-8 text-center shadow-[0_20px_45px_-30px_rgba(11,13,26,0.45)] sm:p-12"><span className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-mint text-navy"><SearchX size={28} /></span><p className="mt-6 font-body text-xs font-bold uppercase tracking-[0.18em] text-orange">Kampus belum ditemukan</p><h2 className="mt-3 font-display text-3xl font-bold text-navy">Coba kata kunci lain.</h2><p className="mx-auto mt-3 max-w-md font-body text-sm leading-relaxed text-slate2">Kami belum menemukan universitas yang sesuai dengan pencarianmu. Periksa kembali ejaan atau cari berdasarkan kota.</p><button type="button" onClick={() => setQuery("")} className="mt-7 inline-flex items-center gap-2 rounded-full bg-lime px-6 py-3 font-body text-sm font-bold text-navy transition-transform duration-300 hover:-translate-y-0.5">Tampilkan semua kampus <ArrowRight size={16} /></button></div>}
      </div>
    </main>
  );
}

export function UniversityDetail() {
  const { slug } = useParams();
  const [remoteUniversity, setRemoteUniversity] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    setLoading(true);
    fetchUniversityBySlug(slug).then(({ data }) => { setRemoteUniversity(data); setLoading(false); });
  }, [slug]);
  const university = remoteUniversity;
  const detail = university ? {
    ...university,
    city: university.city || "",
    type: university.type || "Universitas",
    turkeyRanking: university.turkeyRanking || university.turkey_ranking || "Belum tersedia",
    turkeySource: university.turkeySource || university.turkey_source || "Sumber belum tersedia",
    worldRanking: university.worldRanking || university.world_ranking || "Belum tersedia",
    worldSource: university.worldSource || university.world_source || "Sumber belum tersedia",
    website: university.website || "",
    instagram: university.instagram || "",
    youtube: university.youtube || "",
    description: university.description || "Belum ada deskripsi universitas.",
    facts: university.facts || [],
    programs: Array.isArray(university.programs) ? university.programs : [],
  } : null;
  const [programQuery, setProgramQuery] = useState("");
  const [programPage, setProgramPage] = useState(1);
  const PROGRAMS_PER_PAGE = 10;
  const [universityPrograms, setUniversityPrograms] = useState([]);
  useEffect(() => {
    setProgramPage(1);
  }, [programQuery, slug]);
  useEffect(() => {
    if (!supabase || !university?.id) return;
    supabase.from("programs").select("name, faculty, level, tuition_semester, currency").eq("university_id", university.id).eq("status", "Aktif").order("name").then(({ data }) => setUniversityPrograms(data || []));
  }, [university?.id]);
  const [registrationSchedules, setRegistrationSchedules] = useState([]);
  useEffect(() => {
    if (!supabase || !university?.id) return;
    supabase.from("schedules").select("id, intake, start_date, end_date, announcement_date, announcement_source, documents, status").eq("university_id", university.id).order("start_date").then(({ data }) => setRegistrationSchedules(data || []));
  }, [university?.id]);
  const intakes = registrationSchedules.map((schedule) => ({
    id: String(schedule.id),
    label: schedule.intake || "Jadwal pendaftaran",
    period: schedule.status || "Jadwal menyusul",
    closed: schedule.status === "Ditutup",
    timeline: [
      schedule.start_date && { label: "Pendaftaran dibuka", period: formatDate(schedule.start_date) },
            schedule.end_date && { label: "Pendaftaran berakhir", period: formatDate(schedule.end_date) },
            schedule.announcement_date && { label: "Pengumuman hasil", period: formatDate(schedule.announcement_date) },
      schedule.announcement_source && { label: "Sumber pengumuman", period: schedule.announcement_source },
    ].filter(Boolean),
    documents: Array.isArray(schedule.documents) ? schedule.documents : [],
  }));
  const [activeIntakeId, setActiveIntakeId] = useState("");
  const activeIntake = intakes.find((intake) => intake.id === activeIntakeId) || intakes[0] || { period: "Belum tersedia", timeline: [], documents: [] };
  const programs = universityPrograms.length ? universityPrograms : (detail?.programs || []);
  const filteredPrograms = programs.filter((program) => {
    const name = Array.isArray(program) ? program[0] : program.name;
    const faculty = Array.isArray(program) ? program[1] : program.faculty;
    const level = Array.isArray(program) ? "" : program.level;
    return `${name || ""} ${faculty || ""} ${level || ""}`.toLowerCase().includes(programQuery.toLowerCase());
  });
  const totalProgramPages = Math.max(1, Math.ceil(filteredPrograms.length / PROGRAMS_PER_PAGE));
  const safeProgramPage = Math.min(programPage, totalProgramPages);
  const programStartIndex = (safeProgramPage - 1) * PROGRAMS_PER_PAGE;
  const paginatedPrograms = filteredPrograms.slice(programStartIndex, programStartIndex + PROGRAMS_PER_PAGE);
  const [livingCosts, setLivingCosts] = useState([]);
  useEffect(() => {
    if (!supabase || !detail?.city) return;
    supabase.from("city_living_costs").select("category, value, icon, sort_order, cities!inner(name)").eq("cities.name", detail.city).order("sort_order").then(({ data }) => setLivingCosts(data || []));
  }, [detail?.city]);
  useSeo({
    title: detail ? `${detail.title} — Profil, Jurusan & Biaya Kuliah | TurkiUp` : !loading ? "Universitas Tidak Ditemukan | TurkiUp" : "Memuat Universitas | TurkiUp",
    description: detail
      ? `${detail.title} di ${detail.city || "Türkiye"}. ${detail.description}`
      : "Profil universitas di Türkiye untuk calon mahasiswa Indonesia.",
    canonicalPath: university ? `/universitas/${university.slug || slug}` : `/universitas/${slug || ""}`,
    ogImage: university?.img,
    noindex: !loading && !university,
    structuredData: detail
      ? [
          {
            "@context": "https://schema.org",
            "@type": "CollegeOrUniversity",
            name: detail.title,
            description: detail.description,
            image: toAbsoluteUrl(university.img),
            logo: toAbsoluteUrl(university.logo),
            url: toAbsoluteUrl(`/universitas/${university.slug || slug}`),
            sameAs: [detail.website, detail.instagram, detail.youtube].filter((u) => u && !u.includes("google.com")),
            address: {
              "@type": "PostalAddress",
              addressLocality: detail.city || "Türkiye",
              addressCountry: "TR",
            },
          },
          buildBreadcrumbSchema([
            { name: "Beranda", path: "/" },
            { name: "Universitas", path: "/universitas" },
            { name: detail.title, path: `/universitas/${university.slug || slug}` },
          ]),
        ]
      : null,
  });
  const livingCostCards = ["Apartemen", "Asrama", "Makan", "Transportasi"].map((category) => livingCosts.find((cost) => cost.category.toLowerCase() === category.toLowerCase()) || { category, value: "-", icon: category === "Transportasi" ? "Bus" : category === "Makan" ? "ShoppingBasket" : "Home" });
  if (loading) return <main className="min-h-screen bg-paper px-5 pb-20 pt-28 text-navy"><div className="mx-auto max-w-[1200px]">Memuat data universitas...</div></main>;
  if (!university) return <main className="university-empty-page min-h-screen bg-paper px-5 pb-20 pt-28 text-navy"><div className="mx-auto max-w-[1200px]"><div className="rounded-[28px] border border-line bg-white p-8 text-center shadow-[0_20px_45px_-30px_rgba(11,13,26,0.45)] sm:p-16"><span className="mx-auto grid h-20 w-20 place-items-center rounded-3xl bg-mint text-navy"><SearchX size={34} /></span><p className="mt-7 font-body text-xs font-bold uppercase tracking-[0.18em] text-orange">Halaman tidak tersedia</p><h1 className="mt-3 font-display text-4xl font-bold leading-tight sm:text-5xl">Universitas tidak ditemukan.</h1><p className="mx-auto mt-4 max-w-lg font-body text-sm leading-relaxed text-slate2">Link yang kamu buka mungkin sudah berubah atau universitas tersebut belum tersedia di database kami.</p><Link to="/universitas" className="mt-8 inline-flex items-center gap-2 rounded-full bg-lime px-6 py-3 font-body text-sm font-bold text-navy transition-transform duration-300 hover:-translate-y-0.5"><ArrowLeft size={16} /> Kembali ke daftar universitas</Link></div></div></main>;
  const shareUniversityUrl = university ? `${SITE_URL}/universitas/${university.slug || slug}` : "";
  const shareUniversityText = detail ? `*${detail.title}*\n${detail.city ? `${detail.city}, Türkiye` : "Türkiye"} · ${detail.type}\n\nLihat profil kampus, daftar jurusan & biaya kuliah di TurkiUp:\n${shareUniversityUrl}` : "";
  const shareUniversityHref = shareUniversityText ? `https://wa.me/?text=${encodeURIComponent(shareUniversityText)}` : "#";
  return (
    <main className="university-detail-page min-h-screen bg-paper px-5 pb-20 pt-28 text-navy sm:px-8 lg:px-12">
      <div className="mx-auto max-w-[1200px]"><Link to="/universitas" className="inline-flex items-center gap-2 font-body text-sm font-bold text-slate2 transition-colors hover:text-navy"><ArrowLeft size={16} />Kembali ke daftar universitas</Link>
        <div className="mt-8 grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-center"><div className="overflow-hidden rounded-[32px] bg-navy shadow-[0_30px_70px_-35px_rgba(11,13,26,0.6)]"><img src={university.img} alt={detail.title} className="h-full min-h-[280px] w-full object-cover lg:min-h-[430px]" /></div><div><div className="grid h-20 w-20 place-items-center rounded-3xl border border-line bg-white p-3 shadow-sm"><img src={university.logo} alt={`Logo ${detail.title}`} className="max-h-full max-w-full object-contain" /></div><p className="mt-6 font-body text-xs font-bold uppercase tracking-[0.18em] text-orange">{detail.type}</p><h1 className="mt-4 font-display text-4xl font-bold leading-tight sm:text-6xl">{detail.title}</h1><p className="mt-5 flex items-center gap-2 font-body text-base font-bold leading-6 text-slate2"><MapPin size={18} />{detail.city}, Türkiye</p><div className="mt-6 flex flex-wrap items-center gap-3"><a href={detail.website || "https://www.google.com"} target="_blank" rel="noreferrer" aria-label="Website kampus" className="grid h-10 w-10 place-items-center rounded-full border border-line bg-white text-navy transition-colors hover:border-navy hover:bg-lime"><Globe2 size={18} /></a><a href={detail.instagram || "https://www.instagram.com"} target="_blank" rel="noreferrer" aria-label="Instagram kampus" className="grid h-10 w-10 place-items-center rounded-full border border-line bg-white text-navy transition-colors hover:border-navy hover:bg-lime"><Instagram size={18} /></a><a href={detail.youtube || "https://www.youtube.com"} target="_blank" rel="noreferrer" aria-label="YouTube kampus" className="grid h-10 w-10 place-items-center rounded-full border border-line bg-white text-navy transition-colors hover:border-navy hover:bg-lime"><Youtube size={18} /></a><a href={shareUniversityHref} target="_blank" rel="noopener noreferrer" className="inline-flex h-10 items-center gap-2 rounded-full border border-line bg-white px-4 font-body text-xs font-bold text-navy transition-colors hover:border-navy hover:bg-lime"><Share2 size={15} />Share</a></div><p className="mt-7 font-body text-base font-bold leading-6 text-slate2">Berdiri sejak <span className="text-navy">{university.founded}</span></p></div></div>
        <div className="mt-14 grid gap-6 md:grid-cols-2"><div className="flex items-start gap-4 rounded-2xl border border-line bg-white p-6"><span className="grid h-20 w-20 shrink-0 place-items-center rounded-full bg-lime text-navy"><Trophy size={32} /></span><div><p className="font-body text-xs font-bold uppercase tracking-[0.12em] text-slate2">Ranking di Türkiye</p><p className="mt-2 font-display text-xl font-bold text-navy">{detail.turkeyRanking}</p><p className="mt-2 font-body text-xs text-slate2">Sumber: {detail.turkeySource}</p></div></div><div className="flex items-start gap-4 rounded-2xl border border-line bg-white p-6"><span className="grid h-20 w-20 shrink-0 place-items-center rounded-full bg-lime text-navy"><Globe2 size={32} /></span><div><p className="font-body text-xs font-bold uppercase tracking-[0.12em] text-slate2">Ranking dunia</p><p className="mt-2 font-display text-xl font-bold text-navy">{detail.worldRanking}</p><p className="mt-2 font-body text-xs text-slate2">Sumber: {detail.worldSource}</p></div></div></div>
                <p className="mt-8 font-body text-base leading-relaxed text-slate2">{detail.description}</p>
        <section className="mt-14 rounded-3xl bg-mint p-8 sm:p-12"><div className="flex items-center gap-3"><Home size={22} /><h2 className="font-display text-3xl font-bold">Perkiraan biaya hidup</h2></div><p className="mt-3 max-w-2xl font-body text-sm leading-relaxed text-slate2">Estimasi biaya hidup bulanan di sekitar {detail.city} untuk membantu menyusun anggaran selama kuliah.</p><div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{livingCostCards.map(({ category, value, icon }) => { const Icon = icon === "Bus" ? Bus : icon === "ShoppingBasket" ? ShoppingBasket : Home; return <div key={category} className="rounded-2xl bg-white p-5"><span className="grid h-11 w-11 place-items-center rounded-xl bg-lime text-navy"><Icon size={20} /></span><p className="mt-4 font-body text-sm font-bold text-navy">{category}</p><p className="mt-2 font-body text-sm font-bold text-slate2">{value}</p></div>; })}</div><p className="mt-6 font-body text-xs leading-relaxed text-slate2">Nominal bersifat perkiraan dan dapat berubah berdasarkan lokasi, gaya hidup, tipe tempat tinggal, serta kondisi ekonomi.</p></section>
        <section className="mt-14 rounded-3xl bg-mint p-8 sm:p-12"><div className="flex items-center gap-3"><CalendarDays size={22} /><h2 className="font-display text-3xl font-bold">Timeline pendaftaran dan dokumen</h2></div><div className="mt-7 flex gap-2 overflow-x-auto border-b border-line pb-1">{intakes.map((intake) => <button key={intake.id} type="button" onClick={() => setActiveIntakeId(intake.id)} className={`shrink-0 rounded-t-xl px-4 py-3 font-body text-sm font-bold transition-colors ${activeIntake.id === intake.id ? "bg-navy text-lime" : "text-slate2 hover:bg-white hover:text-navy"}`}>{intake.label}{!intake.closed && <span className="ml-2 rounded-full bg-lime px-2 py-0.5 text-[10px] text-navy">Aktif</span>}</button>)}</div><div className="mt-5 flex items-center gap-2 font-body text-xs font-bold text-slate2"><span className={`h-2.5 w-2.5 rounded-full ${activeIntake.closed ? "bg-orange" : "bg-lime"}`} />{activeIntake.period}</div><div className="mt-5 grid gap-8 lg:grid-cols-2"><div><p className="font-body text-sm font-bold uppercase tracking-[0.12em] text-slate2">Timeline pendaftaran</p><div className="mt-4 grid gap-3">{activeIntake.timeline.map(({ label, period }, index) => <div key={label} className="flex items-start gap-3 rounded-xl bg-white px-4 py-3"><span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-lime font-body text-sm font-bold text-navy">{index + 1}</span><div><p className="font-body text-sm font-bold text-navy">{label}</p><p className="mt-1 font-body text-xs text-slate2">{period}</p></div></div>)}</div></div><div><p className="flex items-center gap-2 font-body text-sm font-bold uppercase tracking-[0.12em] text-slate2"><FileCheck2 size={17} />Dokumen yang diterima</p><div className="mt-4 grid gap-3">{activeIntake.documents.map((document) => <div key={document} className="flex items-start gap-2 rounded-xl bg-white px-4 py-3 font-body text-sm"><Check size={16} className="mt-0.5 shrink-0 text-orange" /><span>{document}</span></div>)}</div></div></div><p className="mt-6 font-body text-xs leading-relaxed text-slate2">Timeline dan persyaratan dapat berbeda berdasarkan program studi, jenjang, kewarganegaraan, dan kebijakan universitas. Periksa pengumuman resmi kampus sebelum mendaftar.</p></section>
        <section className="mt-14 rounded-3xl bg-mint p-8 sm:p-12"><div className="flex flex-wrap items-center justify-between gap-4"><div className="flex items-center gap-3"><BookOpen size={22} /><h2 className="font-display text-3xl font-bold">Daftar jurusan dan biaya</h2></div><label className="relative block w-full sm:w-72"><Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate2" /><input value={programQuery} onChange={(event) => setProgramQuery(event.target.value)} placeholder="Cari jurusan, fakultas, atau jenjang" aria-label="Cari jurusan atau fakultas" className="w-full rounded-xl border border-line bg-white py-3 pl-10 pr-3 font-body text-sm text-navy outline-none focus:border-navy focus:ring-2 focus:ring-lime" /></label></div><div className="mt-7 overflow-x-auto rounded-xl bg-white"><div className="grid min-w-[680px] grid-cols-[1.2fr_1.3fr_0.5fr_0.75fr] border-b border-line px-4 py-3 font-body text-xs font-bold uppercase tracking-[0.12em] text-slate2"><span>Nama Jurusan</span><span>Nama Fakultas</span><span>Jenjang</span><span>Biaya</span></div><div className="grid min-w-[680px] gap-3 p-3">{paginatedPrograms.map((programItem, idx) => { const [program, faculty, cost, level] = Array.isArray(programItem) ? [programItem[0], programItem[1], programItem[2], ""] : [programItem.name, programItem.faculty, formatTuition(programItem.tuition_semester || programItem.tuition, programItem.currency), programItem.level || ""]; return <div key={`${program}-${faculty}-${programStartIndex + idx}`} className="grid grid-cols-[1.2fr_1.3fr_0.5fr_0.75fr] items-center gap-4 rounded-xl bg-paper px-4 py-3 font-body text-sm"><p className="flex items-center gap-2 font-bold"><Check size={16} className="shrink-0 text-orange" />{program}</p><p className="text-slate2">{faculty}</p><span>{level ? <span className="inline-flex rounded-full bg-lime px-2.5 py-0.5 text-xs font-bold text-navy">{level}</span> : <span className="text-xs font-bold text-slate2">-</span>}</span><span className="whitespace-nowrap text-xs font-bold text-slate2">{cost}</span></div>; })}{filteredPrograms.length === 0 && <p className="px-4 py-5 font-body text-sm text-slate2">Jurusan atau fakultas tidak ditemukan.</p>}</div></div>{filteredPrograms.length > PROGRAMS_PER_PAGE && <div className="mt-5 flex flex-col items-center justify-between gap-3 sm:flex-row" data-testid="university-programs-pagination"><p className="font-body text-xs text-slate2">Menampilkan <strong className="text-navy">{programStartIndex + 1}–{Math.min(programStartIndex + PROGRAMS_PER_PAGE, filteredPrograms.length)}</strong> dari <strong className="text-navy">{filteredPrograms.length}</strong> jurusan</p><div className="flex flex-wrap items-center gap-1.5"><button type="button" onClick={() => setProgramPage((p) => Math.max(1, p - 1))} disabled={safeProgramPage <= 1} className="rounded-full border border-line bg-white px-3.5 py-1.5 font-body text-xs font-bold text-navy transition-colors hover:border-navy disabled:cursor-not-allowed disabled:opacity-40">Sebelumnya</button>{Array.from({ length: totalProgramPages }, (_, idx) => idx + 1).filter((page) => page === 1 || page === totalProgramPages || Math.abs(page - safeProgramPage) <= 1).reduce((acc, page, idx, arr) => { if (idx > 0 && page - arr[idx - 1] > 1) acc.push(`ellipsis-${page}`); acc.push(page); return acc; }, []).map((item) => typeof item === "string" ? <span key={item} className="px-1 font-body text-xs text-slate2">...</span> : <button key={item} type="button" onClick={() => setProgramPage(item)} className={`grid h-8 min-w-8 place-items-center rounded-full px-2.5 font-body text-xs font-bold transition-colors ${item === safeProgramPage ? "bg-navy text-lime" : "border border-line bg-white text-navy hover:border-navy"}`}>{item}</button>)}<button type="button" onClick={() => setProgramPage((p) => Math.min(totalProgramPages, p + 1))} disabled={safeProgramPage >= totalProgramPages} className="rounded-full border border-line bg-white px-3.5 py-1.5 font-body text-xs font-bold text-navy transition-colors hover:border-navy disabled:cursor-not-allowed disabled:opacity-40">Berikutnya</button></div></div>}<p className="mt-5 font-body text-xs leading-relaxed text-slate2">Biaya di atas merupakan estimasi dan dapat berubah sesuai tahun akademik, kewarganegaraan, serta kebijakan universitas.</p></section>
                <div className="mt-12 rounded-[24px] bg-navy p-7 sm:p-9"><p className="font-body text-sm font-semibold text-orange">Butuh bantuan memilih kampus?</p><p className="mt-2 font-display text-2xl font-bold text-paper sm:text-3xl">Tanya langsung ke tim TurkiUp.</p><a href="https://wa.me/6281222990164?text=Halo%20Kak%20%F0%9F%91%8B%0AMau%20nanya%20nih%20terkait%20persiapan%20kuliah%20di%20T%C3%BCrkiye%3F%20%F0%9F%87%B9%F0%9F%87%B7" target="_blank" rel="noopener noreferrer" className="mt-6 inline-flex rounded-full bg-lime px-6 py-3 font-body text-sm font-bold text-navy transition-transform duration-300 hover:-translate-y-0.5">Mulai Chat WhatsApp</a></div>
      </div>
    </main>
  );
}

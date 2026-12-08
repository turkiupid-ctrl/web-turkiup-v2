import { ArrowLeft, ArrowRight, BookOpen, Check, Globe2, Instagram, MapPin, Trophy, Youtube } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { WORKS } from "../data/content";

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
    programs: [["Teknik", "₺45.000 / tahun"], ["Ilmu sosial", "₺35.000 / tahun"], ["Kedokteran", "₺85.000 / tahun"], ["Bahasa dan humaniora", "₺32.000 / tahun"]],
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
    programs: [["Computer Engineering", "₺75.000 / tahun"], ["Mechanical Engineering", "₺68.000 / tahun"], ["Architecture", "₺60.000 / tahun"], ["Economics", "₺48.000 / tahun"]],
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
    programs: [["Engineering", "₺42.000 / tahun"], ["Business", "₺36.000 / tahun"], ["Education", "₺30.000 / tahun"], ["Health sciences", "₺50.000 / tahun"]],
  },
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
  programs: [["Program sarjana", "Hubungi kami"], ["Program pascasarjana", "Hubungi kami"], ["Program bahasa", "Hubungi kami"]],
};

function UniversityCard({ university }) {
  const slug = slugify(university.title);
  return (
    <article className="group overflow-hidden rounded-3xl border border-line bg-white shadow-[0_20px_45px_-30px_rgba(11,13,26,0.45)]">
      <Link to={`/universitas/${slug}`} className="block">
        <div className="relative aspect-[16/10] overflow-hidden bg-navy"><img src={university.img} alt={university.title} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" /><div className="absolute inset-0 bg-gradient-to-t from-navy/70 via-transparent to-transparent" /><span className="absolute bottom-4 left-4 rounded-full bg-lime px-3 py-1 font-body text-xs font-bold text-navy">{university.type.split(" · ").pop()}</span></div>
        <div className="p-5"><div className="flex items-start gap-3"><div className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl border border-line bg-paper p-2"><img src={university.logo} alt={`Logo ${university.title}`} className="max-h-full max-w-full object-contain" /></div><div className="min-w-0"><h2 className="font-display text-xl font-bold text-navy">{university.title}</h2><p className="mt-2 flex items-center gap-1.5 font-body text-sm text-slate2"><MapPin size={15} />{university.type.split(" · ")[0]}</p></div></div><div className="mt-4 flex items-center justify-between gap-3 border-t border-line pt-4"><p className="font-body text-xs font-bold text-slate2">Berdiri sejak <span className="text-navy">{university.founded}</span></p><span className="inline-flex items-center gap-2 font-body text-sm font-bold text-navy">Profil <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" /></span></div></div>
      </Link>
    </article>
  );
}

export function UniversityList() {
  return (
    <main className="min-h-screen bg-paper px-5 pb-20 pt-32 text-navy sm:px-8 lg:px-12">
      <div className="mx-auto max-w-[1200px]">
        <div className="max-w-3xl"><p className="font-body text-xs font-bold uppercase tracking-[0.18em] text-orange">Database kampus</p><h1 className="mt-4 font-display text-4xl font-bold leading-tight sm:text-6xl">Temukan universitas yang cocok untukmu.</h1><p className="mt-5 max-w-2xl font-body text-base leading-relaxed text-slate2 sm:text-lg">Jelajahi kampus pilihan di Türkiye, mulai dari lokasi, karakter kampus, hingga gambaran program studi.</p></div>
        <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-3">{WORKS.map((university) => <UniversityCard key={university.title} university={university} />)}</div>
      </div>
    </main>
  );
}

export function UniversityDetail() {
  const { slug } = useParams();
  const university = WORKS.find((item) => slugify(item.title) === slug) || WORKS[0];
  const detail = getDetail(university);
  return (
    <main className="min-h-screen bg-paper px-5 pb-20 pt-28 text-navy sm:px-8 lg:px-12">
      <div className="mx-auto max-w-[1200px]"><Link to="/universitas" className="inline-flex items-center gap-2 font-body text-sm font-bold text-slate2 transition-colors hover:text-navy"><ArrowLeft size={16} />Kembali ke daftar universitas</Link>
        <div className="mt-8 grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-center"><div className="overflow-hidden rounded-[32px] bg-navy shadow-[0_30px_70px_-35px_rgba(11,13,26,0.6)]"><img src={university.img} alt={detail.title} className="h-full min-h-[280px] w-full object-cover lg:min-h-[430px]" /></div><div><div className="grid h-20 w-20 place-items-center rounded-3xl border border-line bg-white p-3 shadow-sm"><img src={university.logo} alt={`Logo ${detail.title}`} className="max-h-full max-w-full object-contain" /></div><p className="mt-6 font-body text-xs font-bold uppercase tracking-[0.18em] text-orange">{detail.type}</p><h1 className="mt-4 font-display text-4xl font-bold leading-tight sm:text-6xl">{detail.title}</h1><p className="mt-5 flex items-center gap-2 font-body text-sm font-bold text-slate2"><MapPin size={17} />{detail.city}, Türkiye</p><div className="mt-6 flex items-center gap-3"><a href={detail.website || "https://www.google.com"} target="_blank" rel="noreferrer" aria-label="Website kampus" className="grid h-10 w-10 place-items-center rounded-full border border-line bg-white text-navy transition-colors hover:border-navy hover:bg-lime"><Globe2 size={18} /></a><a href={detail.instagram || "https://www.instagram.com"} target="_blank" rel="noreferrer" aria-label="Instagram kampus" className="grid h-10 w-10 place-items-center rounded-full border border-line bg-white text-navy transition-colors hover:border-navy hover:bg-lime"><Instagram size={18} /></a><a href={detail.youtube || "https://www.youtube.com"} target="_blank" rel="noreferrer" aria-label="YouTube kampus" className="grid h-10 w-10 place-items-center rounded-full border border-line bg-white text-navy transition-colors hover:border-navy hover:bg-lime"><Youtube size={18} /></a></div><p className="mt-8 font-body text-sm font-bold text-slate2">Berdiri sejak <span className="text-navy">{university.founded}</span></p></div></div>
        <div className="mt-14 grid gap-6 md:grid-cols-2"><div className="flex items-start gap-4 rounded-2xl border border-line bg-white p-6"><span className="grid h-20 w-20 shrink-0 place-items-center rounded-full bg-lime text-navy"><Trophy size={32} /></span><div><p className="font-body text-xs font-bold uppercase tracking-[0.12em] text-slate2">Ranking di Türkiye</p><p className="mt-2 font-display text-xl font-bold text-navy">{detail.turkeyRanking}</p><p className="mt-2 font-body text-xs text-slate2">Sumber: {detail.turkeySource}</p></div></div><div className="flex items-start gap-4 rounded-2xl border border-line bg-white p-6"><span className="grid h-20 w-20 shrink-0 place-items-center rounded-full bg-lime text-navy"><Globe2 size={32} /></span><div><p className="font-body text-xs font-bold uppercase tracking-[0.12em] text-slate2">Ranking dunia</p><p className="mt-2 font-display text-xl font-bold text-navy">{detail.worldRanking}</p><p className="mt-2 font-body text-xs text-slate2">Sumber: {detail.worldSource}</p></div></div></div>
                <p className="mt-8 font-body text-base leading-relaxed text-slate2">{detail.description}</p>
        <section className="mt-14 rounded-3xl bg-mint p-8 sm:p-12"><div className="flex items-center gap-3"><BookOpen size={22} /><h2 className="font-display text-3xl font-bold">Daftar jurusan dan biaya</h2></div><div className="mt-7 grid gap-3">{detail.programs.map(([program, cost]) => <div key={program} className="flex items-center justify-between gap-4 rounded-xl bg-white px-4 py-3 font-body text-sm"><p className="flex items-center gap-2 font-bold"><Check size={16} className="text-orange" />{program}</p><span className="whitespace-nowrap text-xs font-bold text-slate2">{cost}</span></div>)}</div><p className="mt-5 font-body text-xs leading-relaxed text-slate2">Biaya di atas merupakan estimasi dan dapat berubah sesuai tahun akademik, kewarganegaraan, serta kebijakan universitas.</p></section>
                <div className="mt-12 rounded-[24px] bg-navy p-7 sm:p-9"><p className="font-body text-sm font-semibold text-orange">Butuh bantuan memilih kampus?</p><p className="mt-2 font-display text-2xl font-bold text-paper sm:text-3xl">Tanya langsung ke tim TurkiUp.</p><a href="https://wa.me/6281222990164?text=Halo%20Kak%20%F0%9F%91%8B%0AMau%20nanya%20nih%20terkait%20persiapan%20kuliah%20di%20T%C3%BCrkiye%3F%20%F0%9F%87%B9%F0%9F%87%B7" target="_blank" rel="noopener noreferrer" className="mt-6 inline-flex rounded-full bg-lime px-6 py-3 font-body text-sm font-bold text-navy transition-transform duration-300 hover:-translate-y-0.5">Mulai Chat WhatsApp</a></div>
      </div>
    </main>
  );
}

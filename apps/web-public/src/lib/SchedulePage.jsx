import { useEffect, useMemo, useState } from "react";
import { ArrowUpRight, BellRing, CalendarDays, Check, FileText, Search, Share2 } from "lucide-react";
import { WA_URL } from "../data/content";
import { supabase } from "./supabaseClient";
import { buildBreadcrumbSchema, SITE_URL, useSeo } from "./seo";

const DAY = 86400000;
const STATUS = {
  open: { label: "Sedang Buka", cls: "bg-lime text-navy", rank: 0 },
  soon: { label: "Segera Dibuka", cls: "bg-orange text-white", rank: 1 },
  tba: { label: "Jadwal Menyusul", cls: "bg-white text-slate2 ring-1 ring-line", rank: 2 },
  closed: { label: "Ditutup", cls: "bg-navy/10 text-slate2", rank: 3 },
};
const fmt = (value) => value ? new Date(value).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" }) : "Tanggal segera diumumkan";
const getStatus = (schedule, now) => {
  if (!schedule.open || !schedule.close) return { key: "tba" };
  const open = new Date(schedule.open).getTime();
  const close = new Date(schedule.close).getTime() + DAY - 1;
  if (now < open) return { key: "soon", note: `Buka ${Math.ceil((open - now) / DAY)} hari lagi` };
  if (now <= close) return { key: "open", note: `Tutup ${Math.ceil((close - now) / DAY)} hari lagi` };
  return { key: "closed" };
};

export default function SchedulePage() {
  useSeo({
    title: "Jadwal Pendaftaran Universitas di Turki | TurkiUp",
    description:
      "Pantau kalender jadwal pendaftaran kampus di Turki, tanggal buka, deadline pendaftaran, pengumuman hasil, dan dokumen yang dibutuhkan.",
    canonicalPath: "/jadwal",
    structuredData: [
      {
        "@context": "https://schema.org",
        "@type": "WebPage",
        name: "Jadwal Pendaftaran Kampus di Turki",
        url: `${SITE_URL}/jadwal`,
        inLanguage: "id",
      },
      buildBreadcrumbSchema([
        { name: "Beranda", path: "/" },
        { name: "Jadwal", path: "/jadwal" },
      ]),
    ],
  });
  const [query, setQuery] = useState("");
  const [schedules, setSchedules] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!supabase) {
      setLoading(false);
      return;
    }
    supabase.from("schedules").select("id, start_date, end_date, announcement_date, documents, status, universities(title, name, city, type, slug, website, logo_url)").order("start_date", { ascending: true, nullsFirst: false }).then(({ data }) => {
      setSchedules((data || []).map((item) => {
        const university = item.universities || {};
        const name = university.title || university.name || "Universitas";
        const initials = name.trim().split(/\s+/).filter(Boolean).map((part) => part[0]).join("").slice(0, 2).toUpperCase() || "TU";
        return { ...item, uni: name, slug: university.slug || item.id, city: `${university.city || ""} · ${university.type || ""}`, initials, logo: university.logo_url || "", open: item.start_date, close: item.end_date, href: university.website || `/universitas/${university.slug || ""}`, documents: Array.isArray(item.documents) ? item.documents : [] };
      }));
      setLoading(false);
    });
  }, []);

  const rows = useMemo(() => schedules.map((schedule) => ({ schedule, status: getStatus(schedule, Date.now()) })).sort((a, b) => STATUS[a.status.key].rank - STATUS[b.status.key].rank), [schedules]);
  const filtered = rows.filter(({ schedule }) => `${schedule.uni} ${schedule.city}`.toLowerCase().includes(query.toLowerCase()));

  return (
    <main className="min-h-screen bg-paper px-5 pb-20 pt-32 text-navy sm:px-8 lg:px-12">
      <div className="mx-auto max-w-[1200px]">
        <div className="max-w-3xl"><p className="font-body text-xs font-bold uppercase tracking-[0.18em] text-orange">Kalender akademik</p><h1 className="mt-4 font-display text-4xl font-bold leading-tight sm:text-6xl">Jadwal pendaftaran kampus.</h1><p className="mt-5 max-w-2xl font-body text-base leading-relaxed text-slate2 sm:text-lg">Pantau periode pendaftaran universitas di Türkiye dan siapkan dokumenmu sebelum deadline tiba.</p></div>
        <div className="mt-12 rounded-3xl bg-mint p-6 sm:p-8"><label className="relative block max-w-xl"><Search size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate2" /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Cari universitas atau kota" aria-label="Cari jadwal pendaftaran" className="w-full rounded-2xl border border-line bg-white py-4 pl-11 pr-4 font-body text-sm text-navy outline-none focus:border-navy focus:ring-2 focus:ring-lime" /></label></div>
        <div className="mt-12 flex items-end justify-between gap-4"><div><p className="font-body text-xs font-bold uppercase tracking-[0.15em] text-slate2">Jadwal pendaftaran kampus</p><h2 className="mt-2 font-display text-3xl font-bold">{filtered.length} jadwal kampus</h2></div></div>
        {loading && <div className="mt-6 rounded-2xl border border-line bg-white p-10 text-center"><p className="font-body text-sm text-slate2">Memuat jadwal dari database...</p></div>}
        <div className="mt-6 grid gap-5">{!loading && filtered.map(({ schedule, status }) => { const meta = STATUS[status.key]; const announcement = schedule.close ? new Date(new Date(schedule.close).getTime() + 14 * DAY) : null; const shareUrl = `${SITE_URL}/jadwal?kampus=${encodeURIComponent(schedule.slug || schedule.id)}`; const waShareText = `*Jadwal Pendaftaran ${schedule.uni}*\n${schedule.city}\nStatus: ${meta.label}\nBuka: ${fmt(schedule.open)}\nTutup: ${fmt(schedule.close)}\n\nLihat detail & dokumen lengkap di TurkiUp:\n${shareUrl}`; const waShareHref = `https://wa.me/?text=${encodeURIComponent(waShareText)}`; return <article key={schedule.uni} className="group rounded-3xl border border-line bg-white p-5 shadow-[0_20px_45px_-30px_rgba(11,13,26,0.4)] transition-shadow hover:shadow-[0_24px_50px_-28px_rgba(11,13,26,0.5)] sm:p-6"><div className="grid gap-5 sm:grid-cols-[auto_1fr_auto] sm:items-start"><span className={`grid h-14 w-14 place-items-center overflow-hidden rounded-2xl ${schedule.logo ? "border border-line bg-white p-1.5" : "bg-navy font-display font-bold text-lime"}`}>{schedule.logo ? <img src={schedule.logo} alt={`Logo ${schedule.uni}`} className="h-full w-full object-contain" /> : schedule.initials}</span><div><p className="font-display text-xl font-bold">{schedule.uni}</p><p className="mt-1 font-body text-sm text-slate2">{schedule.city}</p><span className={`mt-3 inline-flex rounded-full px-3 py-1.5 font-body text-xs font-bold ${meta.cls}`}>{meta.label}</span></div><div className="flex flex-col items-start gap-3 sm:items-end sm:justify-self-end"><a href={schedule.href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 font-body text-sm font-bold text-navy">Detail kampus <ArrowUpRight size={17} /></a><div className="flex flex-wrap items-center gap-2"><a href={waShareHref} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-4 py-2.5 font-body text-xs font-bold text-navy transition-colors hover:border-navy hover:bg-paper" title="Bagikan jadwal ke WhatsApp"><Share2 size={14} />Share</a><a href={WA_URL} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full bg-navy px-4 py-2.5 font-body text-xs font-bold text-lime"><BellRing size={14} />Aktifkan reminder</a></div></div></div><div className="mt-6 grid gap-3 border-t border-line pt-5 sm:grid-cols-3"><div className="flex items-start gap-2"><CalendarDays size={17} className="mt-0.5 shrink-0 text-orange" /><div><p className="font-body text-xs text-slate2">Tanggal buka</p><p className="mt-1 font-body text-sm font-bold text-navy">{fmt(schedule.open)}</p></div></div><div className="flex items-start gap-2"><CalendarDays size={17} className="mt-0.5 shrink-0 text-orange" /><div><p className="font-body text-xs text-slate2">Tanggal tutup</p><p className="mt-1 font-body text-sm font-bold text-navy">{fmt(schedule.close)}</p></div></div><div className="flex items-start gap-2"><CalendarDays size={17} className="mt-0.5 shrink-0 text-orange" /><div><p className="font-body text-xs text-slate2">Tanggal pengumuman</p><p className="mt-1 font-body text-sm font-bold text-navy">{fmt(announcement)}</p></div></div></div><div className="mt-5 rounded-2xl bg-paper p-4"><p className="flex items-center gap-2 font-body text-xs font-bold uppercase tracking-[0.12em] text-slate2"><FileText size={16} />Dokumen yang diterima</p><div className="mt-3 flex flex-wrap gap-x-5 gap-y-2">{schedule.documents.map((document) => <span key={document} className="flex items-center gap-2 font-body text-sm text-navy"><Check size={15} className="text-orange" />{document}</span>)}</div></div>{status.note && <p className="mt-4 font-body text-xs text-slate2">{status.note}</p>}</article>; })}</div>
        {filtered.length === 0 && <div className="mt-6 rounded-2xl border border-line bg-white p-10 text-center"><p className="font-display text-2xl font-bold">Jadwal tidak ditemukan</p><p className="mt-2 font-body text-sm text-slate2">Coba cari dengan nama universitas atau kota lain.</p></div>}
        <p className="mt-6 font-body text-xs leading-relaxed text-slate2">Jadwal dapat berubah sesuai pengumuman resmi universitas. Selalu periksa laman pendaftaran kampus sebelum mengirim aplikasi.</p>
      </div>
    </main>
  );
}

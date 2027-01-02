import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  BellRing,
  CalendarDays,
  ChevronRight,
} from "lucide-react";
import { Reveal, Eyebrow } from "./Reveal";
import { Squiggle } from "./Learn";
import { WA_URL } from "../../data/content";
import { supabase } from "../../lib/supabaseClient";

const DAY = 86400000;
const fmt = (d) =>
  new Date(d).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

const STATUS = {
  open: { label: "Sedang Buka", cls: "bg-lime text-navy", rank: 0 },
  soon: { label: "Segera Dibuka", cls: "bg-orange text-white", rank: 1 },
  tba: {
    label: "Jadwal Menyusul",
    cls: "bg-white text-slate2 ring-1 ring-line",
    rank: 2,
  },
  closed: { label: "Ditutup", cls: "bg-navy/10 text-slate2", rank: 3 },
};

const getStatus = (s, now) => {
  if (!s.open || !s.close) return { key: "tba" };
  const o = new Date(s.open).getTime();
  const c = new Date(s.close).getTime() + DAY - 1;
  if (now < o)
    return {
      key: "soon",
      note: `Buka ${Math.ceil((o - now) / DAY)} hari lagi`,
    };
  if (now <= c)
    return {
      key: "open",
      note: `Tutup ${Math.ceil((c - now) / DAY)} hari lagi`,
    };
  return { key: "closed" };
};

const FILTERS = [
  { key: "all", label: "Semua" },
  { key: "open", label: "Sedang Buka" },
  { key: "soon", label: "Segera Dibuka" },
];

const Row = ({ s, st, i }) => {
  const meta = STATUS[st.key];
  return (
    <motion.a
      layout
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      href={s.href}
      data-testid={`schedule-row-${i}`}
      className="group grid grid-cols-[auto_1fr_auto] items-center gap-4 rounded-2xl border border-line bg-white p-4 transition-shadow duration-300 hover:shadow-[0_20px_40px_-28px_rgba(11,13,26,0.45)] sm:grid-cols-[auto_1.4fr_1fr_auto_auto] sm:px-5"
    >
      <span className="grid h-11 w-11 place-items-center overflow-hidden rounded-xl bg-white p-1.5">
        {s.logo ? <img src={s.logo} alt={`Logo ${s.uni}`} width={40} height={40} loading="lazy" decoding="async" className="h-full w-full object-contain" /> : <span className="font-display text-sm font-bold text-navy">{s.initials}</span>}
      </span>
      <div className="min-w-0">
        <p className="line-clamp-2 font-display text-[15px] leading-snug sm:truncate font-semibold text-navy">
          {s.uni}
        </p>
        <p className="font-body text-xs text-slate2">{s.city}</p>
      </div>
      <div className="col-span-3 flex items-center gap-2 font-body text-[13px] text-navy sm:col-span-1">
        <CalendarDays size={15} className="shrink-0 text-orange" />
        {s.open && s.close ? (
          <span>
            {fmt(s.open)} – {fmt(s.close)}
          </span>
        ) : (
          <span className="text-slate2">Tanggal segera diumumkan</span>
        )}
      </div>
      <div className="col-start-3 row-start-1 flex flex-col items-end gap-1 sm:col-start-auto sm:row-start-auto">
        <span
          className={`whitespace-nowrap rounded-full px-3 py-1 font-body text-[11px] font-bold ${meta.cls}`}
          data-testid={`schedule-status-${i}`}
        >
          {meta.label}
        </span>
        {st.note && (
          <span className="font-body text-[11px] text-slate2">{st.note}</span>
        )}
      </div>
      <span className="hidden h-9 w-9 place-items-center rounded-full border border-line text-navy transition-colors duration-300 group-hover:bg-lime sm:grid">
        <ArrowUpRight size={15} />
      </span>
    </motion.a>
  );
};

export default function Schedule() {
  const [filter, setFilter] = useState("all");
  const [schedules, setSchedules] = useState([]);

  useEffect(() => {
    if (!supabase) return undefined;
    supabase.from("schedules").select("id, start_date, end_date, universities(title, name, city, type, slug, website, logo_url)").order("start_date", { ascending: true, nullsFirst: false }).then(({ data }) => {
      setSchedules((data || []).map((item) => {
        const university = item.universities || {};
        const name = university.title || university.name || "Universitas";
        const initials = name.trim().split(/\s+/).filter(Boolean).map((part) => part[0]).join("").slice(0, 2).toUpperCase() || "TU";
        const slug = university.slug || name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
        return { uni: name, city: `${university.city || ""} · ${university.type || ""}`, initials, logo: university.logo_url || "", open: item.start_date, close: item.end_date, href: `/universitas/${slug}` };
      }));
    });
  }, []);

  const rows = useMemo(() => {
    const now = Date.now();
    return schedules.map((s) => ({ s, st: getStatus(s, now) })).sort(
      (a, b) => STATUS[a.st.key].rank - STATUS[b.st.key].rank,
    );
  }, [schedules]);
  const shown = (filter === "all" ? rows : rows.filter((r) => r.st.key === filter)).slice(0, 5);
  const count = (k) => rows.filter((r) => r.st.key === k).length;

  return (
    <section
      id="jadwal"
      className="bg-paper py-16 sm:py-20"
      data-testid="schedule-section"
    >
      <div className="mx-auto grid max-w-[1200px] gap-10 px-5 lg:grid-cols-[230px_1fr] lg:px-8">
        <Reveal>
          <Eyebrow>Deadline</Eyebrow>
          <h2 className="mt-3 font-display text-[28px] font-bold leading-tight text-navy sm:text-[30px]">
            Jadwal
            <br />
            pendaftaran
          </h2>
          <Squiggle className="mt-2 h-3 w-16" color="#FF6B35" />
          <p className="mt-5 max-w-[210px] font-body text-sm leading-relaxed text-slate2">
            Pantau kampus yang sedang dibuka atau akan segera dibuka. Jangan
            sampai terlewat.
          </p>
          <a
            href="/jadwal"
            data-testid="schedule-see-all-btn"
            className="group mt-7 inline-flex items-center gap-2 rounded-full border border-line bg-white px-5 py-2.5 font-body text-xs font-bold text-navy transition-colors duration-300 hover:bg-navy hover:text-lime"
          >
            Lihat Semua Jadwal{" "}
            <ChevronRight
              size={14}
              className="transition-transform duration-300 group-hover:translate-x-1"
            />
          </a>
        </Reveal>
        <Reveal className="min-w-0">
          <div className="mt-5 space-y-3" data-testid="schedule-list">
            {shown.map(({ s, st }, i) => (
              <Row key={s.uni} s={s} st={st} i={i} />
            ))}
            {shown.length === 0 && (
              <div
                className="flex flex-col items-start gap-4 rounded-2xl border border-dashed border-line bg-white p-6 sm:flex-row sm:items-center sm:justify-between"
                data-testid="schedule-empty"
              >
                <p className="font-body text-sm text-slate2">
                  Belum ada pendaftaran di kategori ini. Aktifkan reminder agar
                  kamu dikabari saat pendaftaran dibuka.
                </p>
                <a
                  href={WA_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-testid="schedule-reminder-btn"
                  className="inline-flex shrink-0 items-center gap-2 rounded-full bg-lime px-5 py-2.5 font-body text-xs font-bold text-navy transition-transform duration-300 hover:-translate-y-0.5"
                >
                  <BellRing size={14} /> Aktifkan Reminder
                </a>
              </div>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  );
}

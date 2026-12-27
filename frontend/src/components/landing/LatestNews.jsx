import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { BellRing, ChevronRight } from "lucide-react";
import { Reveal, Eyebrow } from "./Reveal";
import { Squiggle } from "./Learn";
import { NewsCard } from "../news/NewsCard";
import { NEWS, mergeNews } from "../../data/news";
import { supabase } from "../../lib/supabaseClient";

const CIRCLE_URL = "https://chat.whatsapp.com/Fia4WiCjNVBL295siirlHs";

export default function LatestNews() {
  const [allNews, setAllNews] = useState(NEWS);
  useEffect(() => {
    if (!supabase) return;
    let active = true;
    supabase
      .from("news")
      .select("*")
      .eq("status", "Terbit")
      .order("date", { ascending: false })
      .then(({ data, error }) => {
        if (!active || error || !data) return;
        setAllNews(mergeNews(data));
      });
    return () => {
      active = false;
    };
  }, []);
  const latest = [...allNews]
    .sort((a, b) => String(b.date || "").localeCompare(String(a.date || "")))
    .slice(0, 3);
  if (latest.length === 0) return null;
  return (
    <section
      id="berita"
      className="bg-paper pt-16 sm:pt-20"
      data-testid="latest-news-section"
    >
      <div className="mx-auto max-w-[1200px] px-5 lg:px-8">
        <Reveal className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <Eyebrow>Kabar Kampus</Eyebrow>
            <h2 className="mt-3 font-display text-[28px] font-bold leading-tight text-navy sm:text-[30px]">
              Berita terbaru
            </h2>
            <Squiggle className="mt-2 h-3 w-16" color="#FF6B35" />
            <p className="mt-4 max-w-[420px] font-body text-sm leading-relaxed text-slate2">
              Informasi dan pengumuman seputar kuliah di Turki.
            </p>
          </div>
          <Link
            to="/berita"
            data-testid="latest-news-all-btn"
            className="group inline-flex w-fit items-center gap-2 rounded-full border border-line bg-white px-5 py-2.5 font-body text-xs font-bold text-navy transition-colors duration-300 hover:bg-navy hover:text-lime"
          >
            Semua Berita{" "}
            <ChevronRight
              size={14}
              className="transition-transform duration-300 group-hover:translate-x-1"
            />
          </Link>
        </Reveal>
        <div
          className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3"
          data-testid="latest-news-list"
        >
          {latest.map((a, i) => (
            <Reveal key={a.slug} delay={i * 0.1} className="h-full">
              <NewsCard a={a} />
            </Reveal>
          ))}
          {latest.length < 3 && (
            <Reveal delay={0.2} className="h-full">
              <div
                className="flex h-full flex-col justify-between rounded-[24px] bg-navy p-7"
                data-testid="latest-news-circle-card"
              >
                <div>
                  <span className="grid h-11 w-11 place-items-center rounded-full bg-lime text-navy">
                    <BellRing size={18} />
                  </span>
                  <p className="mt-6 font-display text-2xl font-bold leading-tight text-paper">
                    Jangan ketinggalan kabar terbaru.
                  </p>
                  <p className="mt-3 font-body text-sm leading-relaxed text-zinc-300">
                    Gabung Circle WhatsApp TurkiUp untuk info beasiswa,
                    pendaftaran, dan kehidupan mahasiswa di Turki.
                  </p>
                </div>
                <a
                  href={CIRCLE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-testid="latest-news-circle-btn"
                  className="mt-8 inline-flex w-fit rounded-full bg-lime px-6 py-3 font-body text-sm font-bold text-navy transition-transform duration-300 hover:-translate-y-0.5"
                >
                  Gabung Circle
                </a>
              </div>
            </Reveal>
          )}
        </div>
      </div>
    </section>
  );
}

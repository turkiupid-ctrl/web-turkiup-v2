import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Reveal, Eyebrow, EASE } from "../components/landing/Reveal";
import { Squiggle } from "../components/landing/Learn";
import { NewsCard } from "../components/news/NewsCard";
import { NEWS, CATEGORIES, mergeNews } from "../data/news";
import { supabase } from "./supabaseClient";
import { buildBreadcrumbSchema, SITE_URL, useSeo } from "./seo";

export default function NewsList() {
  const [cat, setCat] = useState("Semua");
  const [allNews, setAllNews] = useState(NEWS);
  useSeo({
    title: "Berita & Informasi Kuliah di Turki | TurkiUp",
    description:
      "Informasi dan pengumuman terbaru seputar kuliah di Turki: beasiswa Türkiye Bursları, pendaftaran kampus, asrama, dan tips untuk mahasiswa Indonesia.",
    canonicalPath: "/berita",
    structuredData: [
      {
        "@context": "https://schema.org",
        "@type": "CollectionPage",
        name: "Berita & Informasi Kuliah di Turki",
        url: `${SITE_URL}/berita`,
        inLanguage: "id",
      },
      buildBreadcrumbSchema([
        { name: "Beranda", path: "/" },
        { name: "Berita", path: "/berita" },
      ]),
    ],
  });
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
  const categories = Array.from(
    new Set([...CATEGORIES, ...allNews.map((a) => a.category).filter(Boolean)]),
  );
  const items = [...allNews]
    .sort((a, b) => String(b.date || "").localeCompare(String(a.date || "")))
    .filter((a) => cat === "Semua" || a.category === cat);
  const [first, ...rest] = items;

  return (
    <main
      className="bg-paper pb-20 pt-[110px] sm:pt-[130px]"
      data-testid="news-page"
    >
      <div className="mx-auto max-w-[1200px] px-5 lg:px-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <Eyebrow>Kabar Kampus</Eyebrow>
            <h1 className="mt-3 font-display text-[44px] font-bold leading-[1.02] tracking-tight text-navy sm:text-6xl">
              {["Berita &", "Informasi"].map((l, i) => (
                <span key={l} className="block overflow-hidden pb-1">
                  <motion.span
                    className="block"
                    initial={{ y: "110%" }}
                    animate={{ y: 0 }}
                    transition={{
                      duration: 1,
                      delay: 0.1 + i * 0.12,
                      ease: EASE,
                    }}
                  >
                    {l}
                  </motion.span>
                </span>
              ))}
            </h1>
            <Squiggle className="mt-2 h-3 w-28" />
            <p className="mt-4 max-w-[460px] font-body text-base leading-relaxed text-slate2">
              Informasi dan pengumuman terbaru seputar kuliah di Turki:
              beasiswa, pendaftaran, asrama, dan tips untuk mahasiswa Indonesia.
            </p>
          </div>
          <div className="flex flex-wrap gap-2" data-testid="news-filters">
            {categories.map((c) => (
              <button
                key={c}
                onClick={() => setCat(c)}
                data-testid={`news-filter-${c.toLowerCase()}`}
                className={`rounded-full px-5 py-2.5 font-body text-sm font-bold transition-colors duration-300 ${cat === c ? "bg-navy text-lime" : "border border-line bg-white text-navy hover:border-navy"}`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-12 space-y-8" data-testid="news-list">
          {first && (
            <Reveal key={`f-${first.slug}`}>
              <NewsCard a={first} featured />
            </Reveal>
          )}
          {rest.length > 0 && (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {rest.map((a, i) => (
                <Reveal key={a.slug} delay={i * 0.08}>
                  <NewsCard a={a} />
                </Reveal>
              ))}
            </div>
          )}
          {!first && (
            <p
              className="rounded-2xl border border-dashed border-line bg-white p-8 text-center font-body text-slate2"
              data-testid="news-empty"
            >
              Belum ada berita di kategori ini.
            </p>
          )}
        </div>
      </div>
    </main>
  );
}

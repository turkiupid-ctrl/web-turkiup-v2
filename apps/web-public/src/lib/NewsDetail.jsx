import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { motion, useScroll, useSpring } from "framer-motion";
import {
  ArrowLeft,
  Clock,
  Link2,
  Check,
  Send,
  Facebook,
  MessageCircle,
} from "lucide-react";
import { EASE } from "../components/landing/Reveal";
import { ArticleBody } from "../components/news/ArticleBody";
import { NewsCard } from "../components/news/NewsCard";
import { NEWS, formatDate, readTime, mergeNews } from "../data/news";
import { WA_URL } from "../data/content";
import { supabase } from "./supabaseClient";
import { buildBreadcrumbSchema, buildOrganizationSchema, toAbsoluteUrl, useSeo } from "./seo";

const Share = ({ title }) => {
  const [copied, setCopied] = useState(false);
  const url = typeof window !== "undefined" ? window.location.href : "";
  const enc = encodeURIComponent;
  const links = [
    {
      Icon: MessageCircle,
      label: "WhatsApp",
      href: `https://wa.me/?text=${enc(`${title} ${url}`)}`,
    },
    {
      Icon: Send,
      label: "Telegram",
      href: `https://t.me/share/url?url=${enc(url)}&text=${enc(title)}`,
    },
    {
      Icon: Facebook,
      label: "Facebook",
      href: `https://www.facebook.com/sharer/sharer.php?u=${enc(url)}`,
    },
  ];
  const copy = () => {
    navigator.clipboard?.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };
  const btn =
    "grid h-10 w-10 place-items-center rounded-full border border-line bg-white text-navy transition-colors duration-300 hover:bg-lime";
  return (
    <div className="flex items-center gap-2" data-testid="article-share">
      <span className="mr-1 font-body text-xs font-bold uppercase tracking-[0.14em] text-slate2">
        Bagikan
      </span>
      {links.map(({ Icon, label, href }) => (
        <a
          key={label}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={label}
          className={btn}
          data-testid={`share-${label.toLowerCase()}`}
        >
          <Icon size={15} />
        </a>
      ))}
      <button
        onClick={copy}
        aria-label="Salin link"
        className={btn}
        data-testid="share-copy"
      >
        {copied ? <Check size={15} /> : <Link2 size={15} />}
      </button>
    </div>
  );
};

const NotFound = () => (
  <main
    className="grid min-h-[70vh] place-items-center bg-paper px-5 pt-[110px] text-center"
    data-testid="article-not-found"
  >
    <div>
      <h1 className="font-display text-4xl font-bold text-navy">
        Artikel tidak ditemukan
      </h1>
      <Link
        to="/berita"
        className="mt-6 inline-flex rounded-full bg-lime px-6 py-3 font-body text-sm font-bold text-navy"
      >
        Kembali ke Berita
      </Link>
    </div>
  </main>
);

export default function NewsDetail() {
  const { slug } = useParams();
  const [allNews, setAllNews] = useState(NEWS);
  const [loading, setLoading] = useState(() => Boolean(supabase) && !NEWS.some((n) => n.slug === slug));
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 24 });

  useEffect(() => {
    if (!supabase) {
      setLoading(false);
      return;
    }
    let active = true;
    supabase
      .from("news")
      .select("*")
      .eq("status", "Terbit")
      .order("date", { ascending: false })
      .then(({ data, error }) => {
        if (!active) return;
        if (!error && data) setAllNews(mergeNews(data));
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [slug]);

  const a = allNews.find((n) => n.slug === slug);
  useSeo({
    title: a ? `${a.title} | TurkiUp` : !loading ? "Artikel Tidak Ditemukan | TurkiUp" : "Memuat Artikel | TurkiUp",
    description: a?.excerpt || "Informasi dan pengumuman terbaru seputar kuliah di Turki dari TurkiUp.",
    canonicalPath: a ? `/berita/${a.slug}` : `/berita/${slug || ""}`,
    ogType: a ? "article" : "website",
    ogImage: a?.img,
    noindex: !loading && !a,
    structuredData: a
      ? [
          {
            "@context": "https://schema.org",
            "@type": "NewsArticle",
            headline: a.title,
            description: a.excerpt,
            image: [toAbsoluteUrl(a.img)],
            datePublished: a.date || undefined,
            dateModified: a.updated_at || a.date || undefined,
            author: {
              "@type": "Organization",
              name: a.author || "Tim TurkiUp",
            },
            publisher: buildOrganizationSchema(),
            mainEntityOfPage: {
              "@type": "WebPage",
              "@id": toAbsoluteUrl(`/berita/${a.slug}`),
            },
            inLanguage: "id",
          },
          buildBreadcrumbSchema([
            { name: "Beranda", path: "/" },
            { name: "Berita", path: "/berita" },
            { name: a.title, path: `/berita/${a.slug}` },
          ]),
        ]
      : null,
  });
  if (loading && !a) {
    return (
      <main className="grid min-h-[70vh] place-items-center bg-paper px-5 pt-[110px] text-sm text-slate2">
        Memuat artikel...
      </main>
    );
  }
  if (!a) return <NotFound />;
  const related = allNews.filter((n) => n.slug !== a.slug).slice(0, 3);

  return (
    <main
      className="bg-paper pb-20 pt-[100px] sm:pt-[120px]"
      data-testid="article-page"
    >
      <motion.div
        style={{ scaleX: progress }}
        className="fixed inset-x-0 top-[72px] z-40 h-[3px] origin-left bg-orange"
        data-testid="reading-progress"
      />
      <article className="mx-auto max-w-[1200px] px-5 lg:px-8">
        <Link
          to="/berita"
          data-testid="article-back-btn"
          className="group inline-flex items-center gap-2 font-body text-sm font-semibold text-navy"
        >
          <ArrowLeft
            size={16}
            className="transition-transform duration-300 group-hover:-translate-x-1"
          />{" "}
          Semua Berita
        </Link>
        <header className="mx-auto mt-8 max-w-[820px] text-center">
          <motion.span
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-block rounded-full bg-lime px-3 py-1 font-body text-[11px] font-bold uppercase tracking-[0.12em] text-navy"
            data-testid="article-category"
          >
            {a.category}
          </motion.span>
          <h1
            className="mt-5 font-display text-[34px] font-bold leading-[1.08] tracking-tight text-navy sm:text-5xl lg:text-[56px]"
            data-testid="article-title"
          >
            <span className="block overflow-hidden pb-1">
              <motion.span
                className="block"
                initial={{ y: "110%" }}
                animate={{ y: 0 }}
                transition={{ duration: 1, ease: EASE }}
              >
                {a.title}
              </motion.span>
            </span>
          </h1>
          <p className="mt-5 flex flex-wrap items-center justify-center gap-3 font-body text-sm text-slate2">
            <span>{a.author || "Tim TurkiUp"}</span>
            <span className="h-1 w-1 rounded-full bg-orange" />
            <span data-testid="article-date">{formatDate(a.date)}</span>
            <span className="h-1 w-1 rounded-full bg-orange" />
            <span className="inline-flex items-center gap-1">
              <Clock size={13} /> {readTime(a)} menit baca
            </span>
          </p>
        </header>
        <motion.div
          initial={{ clipPath: "inset(12% 12% 12% 12% round 28px)" }}
          animate={{ clipPath: "inset(0% 0% 0% 0% round 28px)" }}
          transition={{ duration: 1.2, delay: 0.2, ease: EASE }}
          className="relative mx-auto mt-10 aspect-[16/9] max-w-[1040px] overflow-hidden rounded-[28px] bg-navy"
        >
          <img
            src={a.img}
            alt={a.title}
            className="h-full w-full object-cover object-top"
            data-testid="article-image"
          />
        </motion.div>
        <div className="mx-auto mt-10 max-w-[720px]">
          <div className="mb-10 flex flex-wrap items-center justify-between gap-4 border-b border-line pb-6">
            <Share title={a.title} />
          </div>
          <ArticleBody blocks={a.body} />
          <div
            className="mt-12 rounded-[24px] bg-navy p-7 sm:p-9"
            data-testid="article-cta"
          >
            <p className="font-body text-sm font-semibold text-orange">
              Butuh bantuan kuliah?
            </p>
            <p className="mt-2 font-display text-2xl font-bold text-paper sm:text-3xl">
              Tanya langsung ke tim TurkiUp.
            </p>
            <a
              href={WA_URL}
              target="_blank"
              rel="noopener noreferrer"
              data-testid="article-wa-btn"
              className="mt-6 inline-flex rounded-full bg-lime px-6 py-3 font-body text-sm font-bold text-navy transition-transform duration-300 hover:-translate-y-0.5"
            >
              Mulai Chat WhatsApp
            </a>
          </div>
        </div>
      </article>
      {related.length > 0 && (
        <section
          className="mx-auto mt-20 max-w-[1200px] px-5 lg:px-8"
          data-testid="related-news"
        >
          <h2 className="font-display text-[28px] font-bold text-navy">
            Baca juga
          </h2>
          <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {related.map((r) => (
              <NewsCard key={r.slug} a={r} />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}

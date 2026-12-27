import { Link } from "react-router-dom";
import { ArrowUpRight, Clock } from "lucide-react";
import { formatDate, readTime } from "../../data/news";

export const NewsCard = ({ a, featured = false }) => (
  <Link
    to={`/berita/${a.slug}`}
    data-testid={`news-card-${a.slug}`}
    className={`group grid h-full overflow-hidden rounded-[24px] border border-line bg-white transition-shadow duration-500 hover:shadow-[0_30px_60px_-35px_rgba(11,13,26,0.5)] ${featured ? "lg:grid-cols-[1.15fr_1fr]" : "grid-rows-[auto_1fr]"}`}
  >
    <div
      className={`relative overflow-hidden bg-navy ${featured ? "aspect-[16/10] lg:aspect-auto lg:min-h-[380px]" : "aspect-[16/10]"}`}
    >
      <img
        src={a.img}
        alt={a.title}
        loading="lazy"
        decoding="async"
        className="absolute inset-0 h-full w-full object-cover object-top transition-transform duration-[1.2s] ease-out group-hover:scale-105"
      />
      <span className="absolute left-4 top-4 rounded-full bg-lime px-3 py-1 font-body text-[11px] font-bold uppercase tracking-[0.12em] text-navy">
        {a.category}
      </span>
    </div>
    <div className={`flex flex-col p-6 ${featured ? "sm:p-10" : ""}`}>
      <p className="flex items-center gap-3 font-body text-xs text-slate2">
        <span>{formatDate(a.date)}</span>
        <span className="h-1 w-1 rounded-full bg-orange" />
        <span className="inline-flex items-center gap-1">
          <Clock size={12} /> {readTime(a)} menit baca
        </span>
      </p>
      <h3
        className={`mt-3 font-display font-bold leading-tight text-navy ${featured ? "text-2xl sm:text-[34px]" : "text-xl"}`}
      >
        {a.title}
      </h3>
      <p
        className={`mt-3 font-body text-sm leading-relaxed text-slate2 ${featured ? "sm:text-base" : "line-clamp-3"}`}
      >
        {a.excerpt}
      </p>
      <span className="mt-auto inline-flex items-center gap-2 pt-6 font-body text-sm font-bold text-navy">
        Baca selengkapnya
        <span className="grid h-8 w-8 place-items-center rounded-full bg-lime transition-transform duration-300 group-hover:rotate-45">
          <ArrowUpRight size={14} />
        </span>
      </span>
    </div>
  </Link>
);

import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ChevronRight } from "lucide-react";
import { Reveal, Eyebrow } from "./Reveal";
import { Squiggle } from "./Learn";
import { WORKS, SITE } from "../../data/content";

const WorkCard = ({ w, i }) => (
  <a
    href={w.href}
    target="_blank"
    rel="noopener noreferrer"
    className="group block w-[78vw] shrink-0 snap-start overflow-hidden rounded-2xl border border-line bg-white shadow-[0_20px_40px_-28px_rgba(11,13,26,0.4)] sm:w-[300px] lg:w-[calc((100%-2.5rem)/3)]"
    data-testid={`work-card-${i}`}
  >
    <div className="relative aspect-[4/3] overflow-hidden bg-navy">
      <img
        src={w.img}
        alt={w.title}
        loading="lazy"
        className="h-full w-full object-cover transition-transform duration-[1.2s] ease-out [clip-path:inset(0_0_0_0_round_0)] group-hover:scale-110"
      />
      <span className="absolute inset-0 bg-gradient-to-t from-navy/40 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
    </div>
    <div className="flex items-center justify-between gap-3 p-4">
      <div className="min-w-0">
        <h3 className="truncate font-display text-sm font-semibold text-navy">
          {w.title}
        </h3>
        <p className="mt-0.5 font-body text-xs text-slate2">{w.type}</p>
      </div>
      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-lime text-navy transition-transform duration-500 group-hover:-rotate-45">
        <ArrowRight size={15} />
      </span>
    </div>
  </a>
);

export default function Work() {
  const ref = useRef(null);
  const [active, setActive] = useState(0);
  const onScroll = () => {
    const el = ref.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    setActive(
      max > 0 ? Math.round((el.scrollLeft / max) * (WORKS.length - 1)) : 0,
    );
  };
  const slide = (dir) => {
    const el = ref.current;
    const card = el?.firstElementChild;
    if (card)
      el.scrollBy({ left: dir * (card.offsetWidth + 20), behavior: "smooth" });
  };
  const arrow =
    "grid h-10 w-10 place-items-center rounded-full border border-line bg-white text-navy transition-colors duration-300 hover:bg-lime";
  return (
    <section
      id="work"
      className="border-t border-line bg-[#EFEFE6] py-16 sm:py-20"
      data-testid="work-section"
    >
      <div className="mx-auto grid max-w-[1200px] gap-10 px-5 lg:grid-cols-[230px_1fr] lg:px-8">
        <Reveal>
          <Eyebrow>Kampus Pilihan</Eyebrow>
          <h2 className="mt-3 font-display text-[28px] font-bold leading-tight text-navy sm:text-[30px]">
            Universitas
            <br />
            pilihan
          </h2>
          <Squiggle className="mt-2 h-3 w-16" color="#FF6B35" />
          <p className="mt-5 max-w-[200px] font-body text-sm leading-relaxed text-slate2">
            Program studi, biaya, syarat masuk, hingga biaya hidup — dirangkum
            dari sumber resmi.
          </p>
          <a
            href={`${SITE}/universitas`}
            target="_blank"
            rel="noopener noreferrer"
            data-testid="see-all-universities-btn"
            className="group mt-7 inline-flex items-center gap-2 rounded-full border border-line bg-white px-5 py-2.5 font-body text-xs font-bold text-navy transition-colors duration-300 hover:bg-navy hover:text-lime"
          >
            Lihat Semua Universitas{" "}
            <ChevronRight
              size={14}
              className="transition-transform duration-300 group-hover:translate-x-1"
            />
          </a>
        </Reveal>
        <div className="relative min-w-0">
          <Reveal>
            <div
              ref={ref}
              onScroll={onScroll}
              className="-mx-5 flex snap-x snap-mandatory gap-5 overflow-x-auto scroll-px-5 px-5 pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:mx-0 lg:scroll-px-0 lg:px-0"
              data-testid="work-carousel"
            >
              {WORKS.map((w, i) => (
                <WorkCard key={w.title} w={w} i={i} />
              ))}
            </div>
          </Reveal>
          <button
            className={`${arrow} absolute -left-1 top-[38%] z-10 -translate-y-1/2 shadow-[0_10px_25px_-10px_rgba(11,13,26,0.5)] lg:-left-5`}
            aria-label="Kampus sebelumnya"
            data-testid="work-prev-btn"
            onClick={() => slide(-1)}
          >
            <ArrowLeft size={16} />
          </button>
          <button
            className={`${arrow} absolute -right-1 top-[38%] z-10 -translate-y-1/2 shadow-[0_10px_25px_-10px_rgba(11,13,26,0.5)] lg:-right-5`}
            aria-label="Kampus berikutnya"
            data-testid="work-next-btn"
            onClick={() => slide(1)}
          >
            <ArrowRight size={16} />
          </button>
          <div className="mt-5 flex justify-center gap-1.5">
            {WORKS.map((w, i) => (
              <span
                key={w.title}
                className={`h-1.5 rounded-full transition-all duration-300 ${active === i ? "w-6 bg-orange" : "w-1.5 bg-navy/20"}`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

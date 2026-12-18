import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUp, ArrowDown, ChevronRight, Heart } from "lucide-react";
import { Reveal, Eyebrow, Stars, EASE } from "./Reveal";
import { Squiggle } from "./Learn";
import { TESTIMONIALS, SITE } from "../../data/content";

const Quote = ({ t, idx }) => (
  <motion.figure
    layout
    initial={{ opacity: 0, y: 40 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -40 }}
    transition={{ duration: 0.6, ease: EASE }}
    className="flex h-full flex-col rounded-2xl border border-line bg-white p-6 shadow-[0_20px_40px_-30px_rgba(11,13,26,0.35)]"
    data-testid={`testimonial-card-${idx}`}
  >
    <span className="h-8 font-display text-7xl font-bold leading-[0.9] text-orange">
      &ldquo;
    </span>
    <blockquote className="mt-2 flex-1 font-body text-sm leading-relaxed text-navy">
      {t.quote}
    </blockquote>
    <figcaption className="mt-6 flex items-center gap-3">
      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-navy font-display text-sm font-bold text-lime">
        {t.initials}
      </span>
      <div>
        <p className="font-display text-sm font-semibold text-navy">{t.name}</p>
        <p className="font-body text-xs text-slate2">{t.role}</p>
        <Stars className="mt-1" />
      </div>
    </figcaption>
  </motion.figure>
);

export default function Testimonials() {
  const [start, setStart] = useState(0);
  const n = TESTIMONIALS.length;
  const visible = [0, 1].map((k) => ({
    t: TESTIMONIALS[(start + k) % n],
    key: (start + k) % n,
  }));
  const btn =
    "grid h-10 w-10 place-items-center rounded-full border border-line bg-white text-navy transition-colors duration-300 hover:bg-lime";
  return (
    <section
      id="testimonials"
      className="bg-[#EFEFE6] py-16 sm:py-20"
      data-testid="testimonials-section"
    >
      <div className="mx-auto grid max-w-[1200px] items-center gap-10 px-5 lg:grid-cols-[250px_1fr_48px] lg:px-8">
        <Reveal>
          <Eyebrow>Cerita Mereka</Eyebrow>
          <div className="mt-3 flex items-start gap-3">
            <div>
              <h2 className="font-display text-[30px] font-bold leading-tight text-navy">
                Calon Mahasiswa.
              </h2>
              <p className="-mt-1 font-script text-[44px] font-bold leading-none text-navy">
                Terbantu.
              </p>
              <Squiggle className="h-3 w-36" />
            </div>
            <motion.span
              animate={{ scale: [1, 1.15, 1] }}
              transition={{ duration: 1.6, repeat: Infinity }}
              className="mt-2 text-orange"
            >
              <Heart size={34} strokeWidth={1.8} />
            </motion.span>
          </div>
          <a
            href={`${SITE}/register`}
            target="_blank"
            rel="noopener noreferrer"
            data-testid="testimonials-register-btn"
            className="group mt-7 inline-flex items-center gap-2 rounded-full border border-line bg-white px-5 py-2.5 font-body text-xs font-bold text-navy transition-colors duration-300 hover:bg-navy hover:text-lime"
          >
            Mulai Gratis{" "}
            <ChevronRight
              size={14}
              className="transition-transform duration-300 group-hover:translate-x-1"
            />
          </a>
        </Reveal>
        <div
          className="grid gap-5 md:grid-cols-2"
          data-testid="testimonials-list"
        >
          <AnimatePresence initial={false} mode="popLayout">
            {visible.map(({ t, key }) => (
              <Quote key={key} t={t} idx={key} />
            ))}
          </AnimatePresence>
        </div>
        <div className="flex justify-center gap-3 lg:flex-col">
          <button
            className={btn}
            aria-label="Sebelumnya"
            data-testid="testimonial-prev-btn"
            onClick={() => setStart((s) => (s - 1 + n) % n)}
          >
            <ArrowUp size={16} />
          </button>
          <button
            className={btn}
            aria-label="Berikutnya"
            data-testid="testimonial-next-btn"
            onClick={() => setStart((s) => (s + 1) % n)}
          >
            <ArrowDown size={16} />
          </button>
        </div>
      </div>
    </section>
  );
}

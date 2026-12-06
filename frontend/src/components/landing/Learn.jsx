import { motion } from "framer-motion";
import * as Icons from "lucide-react";
import { Reveal, Eyebrow, Confetti, EASE } from "./Reveal";
import { LEARN } from "../../data/content";

export const Squiggle = ({ className = "", color = "#CDF500" }) => (
  <svg viewBox="0 0 120 12" className={className} aria-hidden>
    <motion.path
      d="M2 8 C 30 2, 60 2, 118 6"
      stroke={color}
      strokeWidth="4"
      fill="none"
      strokeLinecap="round"
      initial={{ pathLength: 0 }}
      whileInView={{ pathLength: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 1.2, ease: EASE }}
    />
  </svg>
);

export default function Learn() {
  return (
    <section
      id="learn"
      className="relative bg-paper py-20 sm:py-24"
      data-testid="learn-section"
    >
      <Confetti
        className="left-[9%] top-16 h-6 w-5"
        color="#FF6B35"
        rotate={-40}
      />
      <Confetti
        className="right-[18%] top-20 h-3 w-3"
        color="#0B0D1A"
        shape="dot"
      />
      <Confetti
        className="right-[3%] bottom-24 h-3 w-4"
        color="#FF6B35"
        rotate={70}
      />
      <div className="mx-auto max-w-[1200px] px-5 lg:px-8">
        <Reveal className="text-center">
          <Eyebrow className="normal-case tracking-normal !text-sm">
            Keunggulan TurkiUp
          </Eyebrow>
          <h2 className="mx-auto mt-3 max-w-[480px] font-display text-[28px] font-bold leading-tight text-navy sm:text-[34px]">
            Semua yang kamu butuhkan, dalam satu platform
          </h2>
          <Squiggle className="mx-auto mt-3 h-3 w-28" />
        </Reveal>
        <div className="mt-14 grid grid-cols-2 gap-y-10 sm:grid-cols-3 lg:grid-cols-6">
          {LEARN.map((item, i) => {
            const Icon = Icons[item.icon];
            return (
              <Reveal key={item.title} delay={i * 0.08} className="h-full">
                <div
                  className="group flex h-full flex-col items-center border-line px-3 text-center lg:border-r lg:last:border-r-0 [div:last-child>&]:border-r-0"
                  data-testid={`learn-item-${i}`}
                >
                  <span className="grid h-14 w-14 place-items-center rounded-2xl bg-white text-navy shadow-sm ring-1 ring-line transition-all duration-500 group-hover:-translate-y-1.5 group-hover:rotate-[-6deg] group-hover:bg-lime">
                    <Icon
                      size={26}
                      strokeWidth={1.8}
                      className="text-orange transition-colors duration-500 group-hover:text-navy"
                    />
                  </span>
                  <h3 className="mt-5 max-w-[140px] font-display text-[15px] font-semibold leading-snug text-navy">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 max-w-[150px] font-body text-[13px] leading-relaxed text-slate2">
                    {item.desc}
                  </p>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

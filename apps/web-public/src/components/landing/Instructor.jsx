import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import * as Icons from "lucide-react";
import { Reveal } from "./Reveal";
import { SARA_POINTS, WA_URL } from "../../data/content";

export default function Instructor() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], ["-8%", "8%"]);
  return (
    <section
      id="about"
      ref={ref}
      className="bg-paper px-5 py-16 sm:py-20"
      data-testid="instructor-section"
    >
      <Reveal className="mx-auto max-w-[1140px]">
        <div className="relative grid overflow-hidden rounded-[28px] bg-navy lg:grid-cols-[300px_1fr_260px] lg:items-center">
          <span className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-lime/10 blur-2xl" />
          <div className="relative h-[300px] overflow-hidden lg:h-full lg:min-h-[260px]">
            <motion.img
              style={{ y }}
              src="/images/student.webp"
              alt="Mahasiswi Indonesia merencanakan kuliah di Turki"
              loading="lazy"
              decoding="async"
              className="absolute inset-x-0 top-[-8%] h-[116%] w-full object-cover"
              data-testid="instructor-image"
            />
          </div>
          <div className="relative p-7 sm:p-10">
            <p className="font-body text-sm font-semibold text-[#FF8A5B]">
              Butuh bantuan kuliah?
            </p>
            <h2 className="mt-2 flex items-center gap-3 font-display text-4xl font-bold text-paper sm:text-[44px]">
              Halo, kami TurkiUp!
              <svg viewBox="0 0 40 40" className="h-9 w-9" aria-hidden>
                <circle cx="20" cy="20" r="19" fill="#CDF500" />
                <circle cx="14" cy="16" r="2.4" fill="#0B0D1A" />
                <circle cx="26" cy="16" r="2.4" fill="#0B0D1A" />
                <path
                  d="M11 23c4 6 14 6 18 0"
                  stroke="#0B0D1A"
                  strokeWidth="3"
                  fill="none"
                  strokeLinecap="round"
                />
              </svg>
            </h2>
            <p className="mt-4 max-w-[440px] font-body text-sm leading-relaxed text-zinc-300">
              TurkiUp bukan sekadar website informasi universitas, melainkan
              teman digital bagi calon mahasiswa Indonesia yang ingin
              merencanakan pendidikan tinggi di Turki — lebih mudah, terarah,
              dan terorganisir.
            </p>
            <a
              href={WA_URL}
              target="_blank"
              rel="noopener noreferrer"
              data-testid="whatsapp-chat-btn"
              className="mt-7 inline-flex rounded-full bg-lime px-7 py-3 font-body text-sm font-bold text-navy transition-transform duration-300 hover:-translate-y-0.5"
            >
              Mulai Chat WhatsApp
            </a>
          </div>
          <ul className="relative grid grid-cols-1 gap-5 border-t border-white/10 p-7 sm:grid-cols-2 lg:grid-cols-1 lg:border-l lg:border-t-0">
            {SARA_POINTS.map((p, i) => {
              const Icon = Icons[p.icon];
              return (
                <li
                  key={p.label}
                  className="flex items-center gap-3 font-body text-sm text-paper"
                  data-testid={`sara-point-${i}`}
                >
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white/10 text-lime">
                    <Icon size={17} />
                  </span>
                  {p.label}
                </li>
              );
            })}
          </ul>
        </div>
      </Reveal>
    </section>
  );
}

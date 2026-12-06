import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import HeroVisual from "./HeroVisual";
import { CtaButton } from "./Navbar";
import { Stars, Confetti, EASE } from "./Reveal";
import { AVATARS, SITE } from "../../data/content";

const LINES = ["Temukan kampus", "dan jurusan", "kuliah di Turki."];

const Smile = () => (
  <motion.svg
    initial={{ scale: 0, rotate: -90 }}
    animate={{ scale: 1, rotate: 0 }}
    transition={{ delay: 1.1, type: "spring", stiffness: 200 }}
    className="ml-3 inline-block h-[0.6em] w-[0.6em] align-middle"
    viewBox="0 0 40 40"
    aria-hidden
  >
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
  </motion.svg>
);

const Fade = ({ children, delay, className = "" }) => (
  <motion.div
    className={className}
    initial={{ opacity: 0, y: 24 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.9, delay, ease: EASE }}
  >
    {children}
  </motion.div>
);

export default function Hero() {
  return (
    <section
      id="home"
      className="relative overflow-hidden bg-paper pt-[100px] lg:pt-[96px]"
      data-testid="hero-section"
    >
      <Confetti
        className="left-[44%] top-[110px] hidden h-7 w-6 lg:block"
        color="#FF6B35"
        rotate={-30}
      />
      <Confetti
        className="left-[52%] top-[230px] hidden h-4 w-3 lg:block"
        color="#0B0D1A"
        rotate={60}
      />
      <div className="mx-auto grid max-w-[1200px] items-center gap-6 px-5 lg:grid-cols-[1.05fr_1fr] lg:px-8">
        <div className="pb-4 pt-6 lg:pb-16">
          <Fade delay={0.1}>
            <p className="font-body text-sm font-bold text-orange">
              Teman kuliah di Turki
            </p>
          </Fade>
          <h1
            className="mt-4 font-display text-[44px] font-bold leading-[1.02] tracking-tight text-navy sm:text-6xl lg:text-[68px]"
            data-testid="hero-title"
          >
            {LINES.map((l, i) => (
              <span key={l} className="block overflow-hidden pb-1">
                <motion.span
                  className="block"
                  initial={{ y: "110%" }}
                  animate={{ y: 0 }}
                  transition={{
                    duration: 1,
                    delay: 0.2 + i * 0.12,
                    ease: EASE,
                  }}
                >
                  {l}
                  {i === 2 && <Smile />}
                </motion.span>
              </span>
            ))}
          </h1>
          <Fade delay={0.6}>
            <p className="mt-6 max-w-[440px] font-body text-[15px] leading-relaxed text-slate2 sm:text-base">
              Cari universitas, cek deadline pendaftaran, biaya kuliah,
              persyaratan, dan beasiswa — semua lengkap & terverifikasi dalam
              satu platform.
            </p>
          </Fade>
          <Fade delay={0.75} className="mt-8 flex flex-wrap items-center gap-6">
            <CtaButton
              testid="hero-enroll-btn"
              className="!px-9 !py-4 text-[15px]"
            >
              Daftar Sekarang — Gratis
            </CtaButton>
            <a
              href={`${SITE}/universitas`}
              target="_blank"
              rel="noopener noreferrer"
              data-testid="hero-universities-btn"
              className="group inline-flex items-center gap-3 font-body text-sm font-semibold text-navy"
            >
              <span className="grid h-10 w-10 place-items-center rounded-full border border-line bg-white transition-colors duration-300 group-hover:bg-orange group-hover:text-white">
                <ArrowUpRight size={16} />
              </span>
              Lihat Universitas
            </a>
          </Fade>
          <Fade delay={0.9} className="mt-10 flex flex-wrap items-center gap-4">
            <div className="flex -space-x-2.5">
              {AVATARS.map((a, i) => (
                <img
                  key={a}
                  src={a}
                  alt={`Pengguna TurkiUp ${i + 1}`}
                  className="h-9 w-9 rounded-full border-2 border-paper object-cover"
                />
              ))}
            </div>
            <div>
              <Stars />
              <p
                className="mt-1 max-w-[190px] font-body text-xs leading-snug text-slate2"
                data-testid="hero-social-proof"
              >
                <b className="text-navy">Dipercaya</b> calon mahasiswa Indonesia
                yang ingin kuliah di Turki
              </p>
            </div>
          </Fade>
        </div>
        <HeroVisual />
      </div>
    </section>
  );
}

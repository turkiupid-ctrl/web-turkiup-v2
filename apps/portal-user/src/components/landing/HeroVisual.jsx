import { useEffect, useState } from "react";
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  useScroll,
} from "framer-motion";
import { BellRing } from "lucide-react";
import { Stars, Confetti, EASE } from "./Reveal";
import { supabase } from "../../lib/supabaseClient";

const Float = ({ children, className, delay, depth = 20, mx, my }) => {
  const x = useTransform(mx, (v) => v * depth);
  const y = useTransform(my, (v) => v * depth);
  return (
    <motion.div style={{ x, y }} className={`absolute z-20 ${className}`}>
      <motion.div
        initial={{ opacity: 0, scale: 0.8, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.9, delay, ease: EASE }}
        className="rounded-2xl border border-line bg-white/95 p-3 shadow-[0_24px_50px_-20px_rgba(11,13,26,0.35)] backdrop-blur sm:p-4"
      >
        {children}
      </motion.div>
    </motion.div>
  );
};

export default function HeroVisual() {
  const mx = useSpring(useMotionValue(0), { stiffness: 80, damping: 18 });
  const my = useSpring(useMotionValue(0), { stiffness: 80, damping: 18 });
  const rotY = useTransform(mx, (v) => v * 6);
  const rotX = useTransform(my, (v) => v * -6);
  const { scrollY } = useScroll();
  const imgY = useTransform(scrollY, [0, 700], [0, 70]);
  const blobY = useTransform(scrollY, [0, 700], [0, -40]);
  const [userCount, setUserCount] = useState("-");

  useEffect(() => {
    if (!supabase) return undefined;
    supabase
      .from("users")
      .select("id", { count: "exact", head: true })
      .then(({ count }) => {
        if (typeof count === "number")
          setUserCount(count.toLocaleString("id-ID"));
      });
  }, []);

  const onMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  };
  const onLeave = () => {
    mx.set(0);
    my.set(0);
  };

  return (
    <div
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      className="relative mx-auto h-[440px] w-full max-w-[560px] [perspective:1200px] sm:h-[540px] lg:h-[600px]"
      data-testid="hero-visual"
    >
      <motion.div
        style={{ rotateX: rotX, rotateY: rotY }}
        className="absolute inset-0 [transform-style:preserve-3d]"
      >
        <motion.div
          style={{ y: blobY }}
          initial={{ scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 1.2, ease: EASE }}
          className="absolute left-[6%] top-[8%] aspect-square w-[88%] rounded-full bg-navy"
        >
          <div className="absolute inset-[9%] rounded-full border border-dashed border-lime/40 animate-[spin_40s_linear_infinite]" />
          <span className="absolute right-[8%] top-[4%] h-10 w-10 rounded-full bg-lime" />
        </motion.div>
        <motion.img
          style={{ y: imgY }}
          initial={{ opacity: 0, y: 60 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.1, delay: 0.3, ease: EASE }}
          src="/images/hero_student.webp"
          alt="Calon mahasiswi Indonesia dengan laptop dan paspor"
          data-testid="hero-image"
          className="absolute inset-x-0 bottom-0 z-10 mx-auto h-[100%] w-auto max-w-none object-contain object-bottom drop-shadow-[0_30px_40px_rgba(11,13,26,0.25)]"
        />
      </motion.div>

      <Float
        mx={mx}
        my={my}
        depth={-24}
        delay={0.9}
        className="left-0 top-[8%] w-[150px] sm:left-[2%] sm:w-[180px]"
      >
        <div className="flex items-start gap-2.5">
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-orange/15 text-orange">
            <BellRing size={15} />
          </span>
          <p className="font-body text-[11px] leading-snug text-navy sm:text-xs">
            <b>Reminder deadline</b> pendaftaran via WhatsApp
          </p>
        </div>
      </Float>

      <Float
        mx={mx}
        my={my}
        depth={30}
        delay={1.05}
        className="left-0 top-[52%] w-[140px] sm:w-[170px]"
      >
        <p className="font-body text-[10px] text-slate2">Total user</p>
        <p
          className="font-display text-xl font-bold text-navy"
          data-testid="hero-user-count"
        >
          {userCount}
        </p>
        <p className="font-body text-[10px] font-semibold text-orange">
          Menggunakan TurkiUp
        </p>
        <svg viewBox="0 0 120 40" className="mt-1 w-full">
          <motion.path
            d="M2 34 L18 26 L30 30 L46 18 L60 24 L76 12 L90 16 L104 6 L118 4"
            fill="none"
            stroke="#0B0D1A"
            strokeWidth="2.5"
            strokeLinecap="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1.6, delay: 1.3, ease: EASE }}
          />
          <circle
            cx="118"
            cy="4"
            r="3.5"
            fill="#CDF500"
            stroke="#0B0D1A"
            strokeWidth="1.5"
          />
        </svg>
      </Float>

      <Float
        mx={mx}
        my={my}
        depth={18}
        delay={1.2}
        className="bottom-[6%] right-0 w-[170px] sm:w-[200px]"
      >
        <div className="flex gap-2.5">
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-lime font-display text-[11px] font-bold text-navy">
            AP
          </span>
          <div>
            <p className="font-body text-[11px] leading-snug text-navy sm:text-xs">
              Semua info universitas ada di satu tempat — saya jadi percaya diri
              memilih.
            </p>
            <p className="mt-1.5 font-body text-[11px] font-semibold text-slate2">
              – Aisyah Putri
            </p>
            <Stars className="mt-1" />
          </div>
        </div>
      </Float>

      <Confetti
        className="left-[10%] top-[52%] h-5 w-4"
        color="#CDF500"
        rotate={30}
      />
      <Confetti
        className="right-[4%] top-[58%] h-6 w-5"
        color="#FF6B35"
        rotate={-20}
      />
      <Confetti
        className="right-[30%] top-0 h-3 w-3"
        color="#FF6B35"
        shape="dot"
      />
    </div>
  );
}

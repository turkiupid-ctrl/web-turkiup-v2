import { motion } from "framer-motion";

export const EASE = [0.22, 1, 0.36, 1];

export const Reveal = ({ children, delay = 0, y = 28, className = "" }) => (
  <motion.div
    className={className}
    initial={{ opacity: 0, y }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, amount: 0.15 }}
    transition={{ duration: 0.9, delay, ease: EASE }}
  >
    {children}
  </motion.div>
);

export const Eyebrow = ({ children, className = "" }) => (
  <p
    className={`font-body text-[11px] sm:text-xs font-bold uppercase tracking-[0.18em] text-orange ${className}`}
  >
    {children}
  </p>
);

export const Confetti = ({
  className = "",
  color = "#FF6B35",
  shape = "leaf",
  rotate = 0,
}) => (
  <motion.span
    aria-hidden
    className={`pointer-events-none absolute block ${className}`}
    animate={{ y: [0, -10, 0], rotate: [rotate, rotate + 14, rotate] }}
    transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
  >
    {shape === "leaf" ? (
      <svg width="100%" height="100%" viewBox="0 0 24 30">
        <path
          d="M12 0C20 6 24 16 18 26 13 33 2 28 1 19 0 10 6 4 12 0Z"
          fill={color}
        />
      </svg>
    ) : (
      <svg width="100%" height="100%" viewBox="0 0 24 24">
        <circle cx="12" cy="12" r="12" fill={color} />
      </svg>
    )}
  </motion.span>
);

export const Stars = ({ className = "" }) => (
  <span
    className={`inline-flex gap-0.5 text-orange ${className}`}
    role="img"
    aria-label="Peringkat 5 dari 5 bintang"
    title="Peringkat 5 dari 5 bintang"
  >
    {[0, 1, 2, 3, 4].map((i) => (
      <svg
        key={i}
        width="13"
        height="13"
        viewBox="0 0 24 24"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M12 2l2.9 6.6 7.1.6-5.4 4.7 1.6 7L12 17.3 5.8 21l1.6-7L2 9.2l7.1-.6z" aria-hidden="true" />
      </svg>
    ))}
  </span>
);

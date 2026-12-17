import { AnimatePresence, motion } from "framer-motion";

const SPRING = { type: "spring", stiffness: 120, damping: 22 };

export const MapPin = ({ c, x, y, active, highlighted, onSelect, onHover }) => (
  <motion.button
    type="button"
    onClick={() => onSelect(c.city)}
    onMouseEnter={() => onHover(c.key)}
    onMouseLeave={() => onHover(null)}
    data-testid={`map-pin-${c.key}`}
    aria-label={c.uni}
    initial={false}
    animate={{ x, y }}
    transition={SPRING}
    className={`group absolute left-0 top-0 ${highlighted ? "z-40" : active ? "z-30" : "z-20 hover:z-40"}`}
  >
    <span className="relative flex -translate-x-1/2 -translate-y-full flex-col items-center">
      <AnimatePresence>
        {highlighted && (
          <motion.span
            key="logo"
            initial={{ opacity: 0, y: 8, scale: 0.6 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.6 }}
            transition={{ duration: 0.25 }}
            className="absolute bottom-full mb-1.5 flex flex-col items-center"
            data-testid="map-pin-logo"
          >
            <span className="grid h-12 w-12 place-items-center overflow-hidden rounded-full border-[3px] border-lime bg-white shadow-[0_12px_24px_-8px_rgba(11,13,26,0.6)]">
              <img
                src={c.logo}
                alt={`Logo ${c.uni}`}
                className="h-full w-full object-contain p-0.5"
              />
            </span>
            <span className="mt-1 max-w-[180px] truncate whitespace-nowrap rounded-full bg-navy px-2.5 py-0.5 font-body text-[10px] font-bold text-paper">
              {c.uni}
            </span>
          </motion.span>
        )}
      </AnimatePresence>
      <svg
        viewBox="0 0 24 32"
        className={`drop-shadow-[0_4px_6px_rgba(11,13,26,0.35)] transition-transform duration-300 group-hover:scale-110 ${active ? "h-7 w-[21px]" : "h-5 w-[15px]"}`}
        aria-hidden
      >
        <path
          d="M12 0C5.4 0 0 5.3 0 11.9 0 20.8 12 32 12 32s12-11.2 12-20.1C24 5.3 18.6 0 12 0Z"
          fill={highlighted || active ? "#CDF500" : "#0B0D1A"}
          stroke="#0B0D1A"
          strokeWidth="1.5"
        />
        <circle
          cx="12"
          cy="11.5"
          r="4.2"
          fill={highlighted || active ? "#0B0D1A" : "#FFFFFF"}
        />
      </svg>
    </span>
  </motion.button>
);

import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, MapPin as MapPinIcon } from "lucide-react";

export const CityPanel = ({ city, items, onHover = () => {} }) => (
  <div
    className="rounded-[24px] border border-line bg-white p-5"
    data-testid="map-city-panel"
  >
    <AnimatePresence initial={false}>
      <motion.div
        key={city || "all"}
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
      >
        <p className="flex items-center gap-2 font-body text-xs font-bold uppercase tracking-[0.16em] text-orange">
          <MapPinIcon size={14} /> {city || "Semua kota"}
        </p>
        <p
          className="mt-1 font-display text-2xl font-bold text-navy"
          data-testid="map-city-title"
        >
          {items.length} kampus di {city || "Turki"}
        </p>
        <p className="mt-1 font-body text-xs text-slate2">
          Arahkan kursor ke kampus untuk melihat logonya di peta.
        </p>
        <div
          className="-mr-2 mt-5 max-h-[340px] space-y-3 overflow-y-auto pr-2"
          data-lenis-prevent
        >
          {items.map((c) => (
            <div key={c.key}>
              <a
                href={c.href}
                target="_blank"
                rel="noopener noreferrer"
                data-testid={`map-campus-${c.key}`}
                onMouseEnter={() => onHover(c.key)}
                onMouseLeave={() => onHover(null)}
                onFocus={() => onHover(c.key)}
                onBlur={() => onHover(null)}
                className="group flex items-center gap-3 overflow-hidden rounded-2xl border border-line p-2 pr-3 transition-colors duration-300 hover:border-navy"
              >
                <span className="relative h-16 w-20 shrink-0 overflow-hidden rounded-xl bg-navy">
                  <img
                    src={c.img}
                    alt={c.uni}
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-2">
                    <img
                      src={c.logo}
                      alt=""
                      className="h-6 w-6 shrink-0 rounded-full border border-line object-contain"
                    />
                    <span className="line-clamp-2 font-display text-sm font-semibold leading-snug text-navy">
                      {c.uni}
                    </span>
                  </span>
                  <span className="mt-1 block font-body text-xs text-slate2">
                    {c.campus} · {c.city}
                  </span>
                </span>
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-lime text-navy transition-transform duration-300 group-hover:rotate-45">
                  <ArrowUpRight size={14} />
                </span>
              </a>
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${c.lat},${c.lng}`}
                target="_blank"
                rel="noopener noreferrer"
                data-testid={`map-gmaps-${c.key}`}
                className="ml-2 mt-1.5 inline-flex items-center gap-1.5 font-body text-[11px] font-semibold text-slate2 transition-colors duration-300 hover:text-orange"
              >
                <MapPinIcon size={12} /> Buka di Google Maps ·{" "}
                {c.lat.toFixed(4)}, {c.lng.toFixed(4)}
              </a>
            </div>
          ))}
        </div>
      </motion.div>
    </AnimatePresence>
  </div>
);

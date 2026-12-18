import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Maximize2 } from "lucide-react";
import { Reveal, Eyebrow } from "./Reveal";
import { Squiggle } from "./Learn";
import { MapPin } from "./MapPin";
import { CityPanel } from "./CityPanel";
import { MAP_CAMPUSES } from "../../data/content";
import { MAP_W, MAP_H, PROVINCES, project } from "../../data/turkeyMap";

const norm = (s) => s.toLocaleLowerCase("tr");
const SPRING = { type: "spring", stiffness: 120, damping: 22 };

const useBox = (ref) => {
  const [box, setBox] = useState({ w: 0, h: 0 });
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const ro = new ResizeObserver(([e]) =>
      setBox({ w: e.contentRect.width, h: e.contentRect.height }),
    );
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  return box;
};

export default function TurkeyMap() {
  const campuses = useMemo(
    () => MAP_CAMPUSES.map((c) => ({ ...c, xy: project(c.lat, c.lng) })),
    [],
  );
  const cities = useMemo(
    () => [...new Set(campuses.map((c) => c.city))],
    [campuses],
  );
  const [city, setCity] = useState(null);
  const [hover, setHover] = useState(null);
  const [hoverCampus, setHoverCampus] = useState(null);
  const ref = useRef(null);
  const { w, h } = useBox(ref);

  const inCity = city ? campuses.filter((c) => c.city === city) : campuses;
  const campusCities = new Set(cities.map(norm));
  const base = Math.min(w / MAP_W, h / MAP_H) * 0.94 || 0;
  const k = city ? Math.max(base * 3, 4.5) : base;
  const fx = city
    ? inCity.reduce((a, c) => a + c.xy[0], 0) / inCity.length
    : MAP_W / 2;
  const fy = city
    ? inCity.reduce((a, c) => a + c.xy[1], 0) / inCity.length
    : MAP_H / 2;
  const tx = w / 2 - k * fx;
  const ty = h / 2 - k * fy;

  const fillFor = (name) => {
    const n = norm(name);
    if (city && n === norm(city)) return "#CDF500";
    if (campusCities.has(n)) return "#E8F99A";
    return hover === name ? "#E2E8F0" : "#FFFFFF";
  };
  const onProvince = (name) => {
    const m = cities.find((c) => norm(c) === norm(name));
    if (m) setCity(m);
  };
  const btn = (on) =>
    `rounded-full px-4 py-2 font-body text-xs font-bold transition-colors duration-300 ${on ? "bg-navy text-lime" : "border border-line bg-white text-navy hover:border-navy"}`;

  return (
    <section
      id="peta"
      className="bg-paper py-16 sm:py-20"
      data-testid="map-section"
    >
      <div className="mx-auto max-w-[1200px] px-5 lg:px-8">
        <Reveal className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <Eyebrow>Peta Kampus</Eyebrow>
            <h2 className="mt-3 font-display text-[28px] font-bold leading-tight text-navy sm:text-[30px]">
              Lokasi kampus di Turki
            </h2>
            <Squiggle className="mt-2 h-3 w-16" color="#FF6B35" />
            <p className="mt-4 max-w-[460px] font-body text-sm leading-relaxed text-slate2">
              Setiap pin berada tepat di koordinat kampusnya. Pilih kota untuk
              memperbesar peta, lalu arahkan kursor ke kampus untuk melihat
              logonya.
            </p>
          </div>
          <div className="flex flex-wrap gap-2" data-testid="map-city-filters">
            <button
              onClick={() => setCity(null)}
              className={btn(!city)}
              data-testid="map-city-btn-semua"
            >
              Semua ({campuses.length})
            </button>
            {cities.map((c) => (
              <button
                key={c}
                onClick={() => setCity(c)}
                className={btn(city === c)}
                data-testid={`map-city-btn-${c.toLowerCase()}`}
              >
                {c} ({campuses.filter((x) => x.city === c).length})
              </button>
            ))}
          </div>
        </Reveal>

        <div className="mt-10 grid gap-6 lg:grid-cols-[1fr_340px] lg:items-start">
          <Reveal className="min-w-0">
            <div
              ref={ref}
              className="relative h-[240px] overflow-hidden rounded-[28px] border border-line bg-mint sm:h-[420px] lg:h-[460px]"
              data-testid="map-viewport"
            >
              <span
                className="pointer-events-none absolute left-4 top-4 z-50 rounded-full bg-white/90 px-3 py-1.5 font-body text-xs font-semibold text-navy shadow-sm backdrop-blur"
                data-testid="map-hover-label"
              >
                {hover || (city ? `Kota: ${city}` : "Arahkan ke provinsi")}
              </span>
              {city && (
                <button
                  onClick={() => setCity(null)}
                  data-testid="map-reset-btn"
                  className="absolute right-4 top-4 z-50 inline-flex items-center gap-1.5 rounded-full bg-navy px-3 py-1.5 font-body text-xs font-bold text-lime transition-transform duration-300 hover:-translate-y-0.5"
                >
                  <Maximize2 size={12} /> Seluruh Turki
                </button>
              )}
              {w > 0 && (
                <>
                  <motion.div
                    initial={false}
                    animate={{ x: tx, y: ty, scale: k }}
                    transition={SPRING}
                    style={{
                      originX: 0,
                      originY: 0,
                      width: MAP_W,
                      height: MAP_H,
                    }}
                    className="absolute left-0 top-0"
                  >
                    <svg
                      viewBox={`0 0 ${MAP_W} ${MAP_H}`}
                      width={MAP_W}
                      height={MAP_H}
                      style={{ width: MAP_W, height: MAP_H, maxWidth: "none" }}
                      className="block"
                      role="img"
                      aria-label="Peta provinsi Turki"
                      data-testid="turkey-map-svg"
                    >
                      {PROVINCES.map((p) => (
                        <path
                          key={p.name}
                          d={p.d}
                          fill={fillFor(p.name)}
                          stroke="#0B0D1A"
                          strokeOpacity="0.28"
                          strokeWidth="0.8"
                          strokeLinejoin="round"
                          vectorEffect="non-scaling-stroke"
                          className={`transition-[fill] duration-300 ${campusCities.has(norm(p.name)) ? "cursor-pointer" : ""}`}
                          onMouseEnter={() => setHover(p.name)}
                          onMouseLeave={() => setHover(null)}
                          onClick={() => onProvince(p.name)}
                        >
                          <title>{p.name}</title>
                        </path>
                      ))}
                    </svg>
                  </motion.div>
                  {campuses.map((c) => (
                    <MapPin
                      key={c.key}
                      c={c}
                      x={tx + k * c.xy[0]}
                      y={ty + k * c.xy[1]}
                      active={c.city === city}
                      highlighted={hoverCampus === c.key}
                      onSelect={setCity}
                      onHover={setHoverCampus}
                    />
                  ))}
                </>
              )}
            </div>
          </Reveal>
          <Reveal delay={0.1}>
            <CityPanel city={city} items={inCity} onHover={setHoverCampus} />
          </Reveal>
        </div>
      </div>
    </section>
  );
}

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import * as Icons from "lucide-react";
import { Reveal, Eyebrow } from "./Reveal";
import { Squiggle } from "./Learn";
import { PACKAGES, SITE } from "../../data/content";
import { supabase } from "../../lib/supabaseClient";

const Card = ({ p, i }) => {
  const Icon = Icons[p.icon];
  return (
    <motion.div
      whileHover={{ y: -8 }}
      transition={{ type: "spring", stiffness: 260, damping: 20 }}
      className={`relative flex h-full flex-col rounded-2xl bg-white p-6 ${p.popular ? "shadow-[0_30px_60px_-30px_rgba(11,13,26,0.55)] ring-2 ring-navy" : "border border-line shadow-[0_20px_40px_-30px_rgba(11,13,26,0.35)]"}`}
      data-testid={`package-card-${p.id}`}
    >
      {p.popular && (
        <span className="absolute -top-4 left-1/2 inline-flex -translate-x-1/2 items-center gap-1.5 whitespace-nowrap rounded-full bg-navy px-4 py-1.5 font-body text-[10px] font-bold uppercase tracking-[0.14em] text-lime">
          <span className="h-1.5 w-1.5 rounded-full bg-lime" /> Paling Populer
        </span>
      )}
      <div className="flex items-center justify-between">
        <p
          className={`font-body text-xs font-bold uppercase tracking-[0.12em] ${p.popular ? "text-orange" : "text-orange"}`}
        >
          {p.name}
        </p>
        <span
          className={`grid h-9 w-9 shrink-0 place-items-center rounded-full ${p.popular ? "bg-lime text-navy" : "bg-orange text-white"}`}
        >
          <Icon size={16} />
        </span>
      </div>
      <p
        className="mt-4 font-display text-[34px] font-bold tracking-tight text-navy"
        data-testid={`package-price-${p.id}`}
      >
        {p.price}
      </p>
      <p className="font-body text-xs text-slate2">{p.note}</p>
      <ul className="mt-6 flex-1 space-y-2">
        {p.features.map((f) => (
          <li
            key={f}
            className="flex items-center gap-2 font-body text-[13px] text-navy"
          >
            <Icons.Check size={14} strokeWidth={3} className="text-orange" />
            {f}
          </li>
        ))}
      </ul>
      <a
        href={p.href}
        target="_blank"
        rel="noopener noreferrer"
        data-testid={`package-cta-${p.id}`}
        className={`mt-7 rounded-full py-3 text-center font-body text-sm font-bold transition-colors duration-300 ${p.popular ? "bg-lime text-navy hover:bg-navy hover:text-lime" : "border border-line text-navy hover:border-navy hover:bg-navy hover:text-paper"}`}
      >
        {p.cta}
      </a>
    </motion.div>
  );
};

export default function Pricing() {
  const [packages, setPackages] = useState(PACKAGES);

  useEffect(() => {
    if (!supabase) return undefined;

    let active = true;
    supabase
      .from("services")
      .select("name, price, note, features, status")
      .eq("status", "Aktif")
      .then(({ data }) => {
        if (!active || !data?.length) return;

        const updatedPackages = PACKAGES.map((pkg) => {
          if (pkg.popular) return pkg;
          const service = data.find((item) => {
            const name = item.name?.toLowerCase() || "";
            return pkg.id === "notaris"
              ? name.includes("notaris")
              : name.includes("apostille") || name.includes("apostile");
          });
          if (!service) return pkg;

          return {
            ...pkg,
            name: service.name || pkg.name,
            price: service.price || pkg.price,
            note: service.note || pkg.note,
            features: Array.isArray(service.features) && service.features.length
              ? service.features
              : pkg.features,
          };
        });
        setPackages(updatedPackages);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <section
      id="packages"
      className="bg-mint py-20 sm:py-24"
      data-testid="packages-section"
    >
      <div className="mx-auto grid max-w-[1200px] items-center gap-12 px-5 lg:grid-cols-[250px_1fr] lg:px-8">
        <Reveal>
          <Eyebrow>Layanan Profesional</Eyebrow>
          <h2 className="mt-3 font-display text-[30px] font-bold leading-tight text-navy">
            Urus dokumen.
          </h2>
          <p className="-mt-1 font-script text-[46px] font-bold leading-none text-navy">
            Tanpa ribet.
          </p>
          <Squiggle className="h-3 w-36" />
          <p className="mt-8 max-w-[210px] font-body text-sm leading-relaxed text-slate2">
            Pilih layanan yang kamu butuhkan dan lanjutkan ke checkout dengan
            pembayaran aman.
          </p>
          <svg
            viewBox="0 0 90 30"
            className="mt-3 hidden h-8 w-24 lg:block"
            aria-hidden
          >
            <path
              d="M2 10 C 25 32, 55 30, 84 18 M74 12 L86 17 L78 27"
              stroke="#0B0D1A"
              strokeWidth="2.2"
              fill="none"
              strokeLinecap="round"
            />
          </svg>
          <a
            href={`${SITE}/layanan`}
            target="_blank"
            rel="noopener noreferrer"
            data-testid="services-see-all-btn"
            className="group mt-7 inline-flex items-center gap-2 rounded-full border border-line bg-white px-5 py-2.5 font-body text-xs font-bold text-navy transition-colors duration-300 hover:bg-navy hover:text-lime"
          >
            Lihat Semua Layanan
            <Icons.ChevronRight
              size={14}
              className="transition-transform duration-300 group-hover:translate-x-1"
              aria-hidden="true"
            />
          </a>
        </Reveal>
        <div className="grid gap-8 pt-4 md:grid-cols-3 md:gap-5">
          {packages.map((p, i) => (
            <Reveal key={p.name} delay={i * 0.12} className="h-full">
              <Card p={p} i={i} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

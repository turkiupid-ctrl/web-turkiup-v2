const BRANDS = [
  ["Ankara University", "logo-Ankara University.webp"],
  ["Bilkent University", "logo-Bilkent University.webp"],
  ["Boğaziçi University", "logo-Boğaziçi University.webp"],
  ["Hacettepe University", "logo-Hacettepe-University.webp"],
  ["Istanbul Technical University", "logo-Istanbul_Technical_University.webp"],
  ["Koç University", "logo-Koç_University.webp"],
  ["METU", "Logo_METU.webp"],
  ["Sabancı University", "logo-Sabancı_University.webp"],
  ["Yıldız Technical University", "logo-Yıldız_Technical_University.webp"],
  ["İstanbul Üniversitesi", "logo-İstanbul_Üniversitesi.webp"],
].map(([name, file]) => ({
  name,
  src: `/logo%20univ/${encodeURIComponent(file)}`,
}));

export default function Trusted() {
  const row = [...BRANDS, ...BRANDS, ...BRANDS];
  return (
    <section
      className="border-y border-line bg-mint py-9"
      data-testid="trusted-section"
    >
      <div
        className="group relative overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_12%,#000_88%,transparent)]"
        data-testid="trusted-marquee"
      >
        <div className="flex w-max animate-marquee items-center gap-16 group-hover:[animation-play-state:paused] sm:gap-24">
          {[...row, ...row].map((b, i) => (
            <span
              key={i}
              className="flex items-center gap-3 text-navy/80 transition-opacity duration-300 hover:opacity-70"
              title={b.name}
            >
              <img
                src={b.src}
                alt={b.name}
                width={144}
                height={56}
                loading="lazy"
                decoding="async"
                className="h-12 w-28 object-contain sm:h-14 sm:w-36"
              />
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}

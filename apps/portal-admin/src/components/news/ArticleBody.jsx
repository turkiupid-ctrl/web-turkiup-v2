import { ArrowUpRight } from "lucide-react";

export const Inline = ({ text }) =>
  text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    part.startsWith("**") ? (
      <strong key={i} className="font-semibold text-navy">
        {part.slice(2, -2)}
      </strong>
    ) : (
      part
    ),
  );

const LinkList = ({ items }) => (
  <div className="my-8 grid gap-3 sm:grid-cols-2">
    {items.map((l, i) => (
      <a
        key={l.href}
        href={l.href}
        target="_blank"
        rel="noopener noreferrer"
        data-testid={`article-link-${i}`}
        className="group flex items-start justify-between gap-3 rounded-2xl border border-line bg-white p-4 transition-all duration-300 hover:-translate-y-0.5 hover:border-navy"
      >
        <span>
          <span className="block font-display text-[15px] font-semibold leading-snug text-navy">
            {l.title}
          </span>
          <span className="mt-1 block font-body text-[13px] leading-relaxed text-slate2">
            {l.desc}
          </span>
        </span>
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-lime text-navy transition-transform duration-300 group-hover:rotate-45">
          <ArrowUpRight size={14} />
        </span>
      </a>
    ))}
  </div>
);

const getYouTubeEmbedUrl = (url = "") => {
  const trimmed = String(url).trim();
  if (!trimmed) return "";
  const match = trimmed.match(
    /(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/,
  );
  return match ? `https://www.youtube.com/embed/${match[1]}` : "";
};

const BLOCKS = {
  lead: (b) => (
    <p className="mb-6 font-body text-lg leading-relaxed text-navy sm:text-xl">
      <Inline text={b.text} />
    </p>
  ),
  p: (b) => (
    <p className="mb-5 font-body text-base leading-[1.8] text-slate2 sm:text-[17px]">
      <Inline text={b.text} />
    </p>
  ),
  h2: (b) => (
    <h2 className="mb-4 mt-12 font-display text-2xl font-bold leading-tight text-navy sm:text-[28px]">
      {b.text}
    </h2>
  ),
  ol: (b) => (
    <ol className="my-6 space-y-3">
      {b.items.map((t, i) => (
        <li
          key={`${t}-${i}`}
          className="flex gap-4 font-body text-base leading-relaxed text-slate2 sm:text-[17px]"
        >
          <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-navy font-display text-sm font-bold text-lime">
            {i + 1}
          </span>
          <span>
            <Inline text={t} />
          </span>
        </li>
      ))}
    </ol>
  ),
  ul: (b) => (
    <ul className="my-6 space-y-3">
      {b.items.map((t, i) => (
        <li
          key={`${t}-${i}`}
          className="flex gap-3.5 font-body text-base leading-relaxed text-slate2 sm:text-[17px]"
        >
          <span className="mt-2.5 h-2 w-2 shrink-0 rounded-full bg-orange" />
          <span>
            <Inline text={t} />
          </span>
        </li>
      ))}
    </ul>
  ),
  links: (b) => <LinkList items={b.items} />,
  note: (b) => (
    <div className="my-8 rounded-2xl border-l-4 border-orange bg-orange/10 p-5 font-body text-[15px] leading-relaxed text-navy">
      <Inline text={b.text} />
    </div>
  ),
  quote: (b) => (
    <blockquote className="my-10 border-l-4 border-lime pl-6 font-script text-3xl font-bold leading-tight text-navy sm:text-4xl">
      “{b.text}”
    </blockquote>
  ),
  stats: (b) => (
    <div className="my-8 grid grid-cols-3 gap-3">
      {b.items.map((s) => (
        <div
          key={s.label}
          className="rounded-2xl bg-navy p-4 text-center sm:p-6"
        >
          <p className="font-display text-2xl font-bold text-lime sm:text-4xl">
            {s.value}
          </p>
          <p className="mt-1 font-body text-xs text-zinc-300 sm:text-sm">
            {s.label}
          </p>
        </div>
      ))}
    </div>
  ),
  image: (b) =>
    b.src ? (
      <figure className="my-8">
        <div className="overflow-hidden rounded-[24px] border border-line bg-navy">
          <img
            src={b.src}
            alt={b.alt || b.caption || "Gambar berita"}
            loading="lazy"
            className="h-auto w-full object-cover"
          />
        </div>
        {b.caption && (
          <figcaption className="mt-2.5 text-center font-body text-xs text-slate2">
            <Inline text={b.caption} />
          </figcaption>
        )}
      </figure>
    ) : null,
  video: (b) => {
    if (!b.src) return null;
    const ytEmbed = getYouTubeEmbedUrl(b.src);
    return (
      <figure className="my-8">
        <div className="aspect-video overflow-hidden rounded-[24px] border border-line bg-navy">
          {ytEmbed ? (
            <iframe
              src={ytEmbed}
              title={b.caption || "Video YouTube"}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              loading="lazy"
              className="h-full w-full border-0"
            />
          ) : (
            <video
              src={b.src}
              controls
              playsInline
              preload="metadata"
              className="h-full w-full"
            />
          )}
        </div>
        {b.caption && (
          <figcaption className="mt-2.5 text-center font-body text-xs text-slate2">
            <Inline text={b.caption} />
          </figcaption>
        )}
      </figure>
    );
  },
  ad: (b) => {
    if (!b.src) return null;
    const img = (
      <img
        src={b.src}
        alt={b.alt || "Iklan"}
        loading="lazy"
        className="h-auto w-full object-cover"
      />
    );
    return (
      <figure className="my-8">
        {b.href ? (
          <a
            href={b.href}
            target="_blank"
            rel="noopener noreferrer"
            className="block overflow-hidden rounded-[24px] border border-line bg-white transition-transform duration-300 hover:-translate-y-0.5"
          >
            {img}
          </a>
        ) : (
          <div className="overflow-hidden rounded-[24px] border border-line bg-white">
            {img}
          </div>
        )}
      </figure>
    );
  },
};

export const ArticleBody = ({ blocks }) => (
  <div data-testid="article-body">
    {blocks.map((b, i) => (
      <div key={i}>{BLOCKS[b.type]?.(b)}</div>
    ))}
  </div>
);

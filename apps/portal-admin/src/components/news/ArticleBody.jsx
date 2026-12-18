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
          key={t}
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
};

export const ArticleBody = ({ blocks }) => (
  <div data-testid="article-body">
    {blocks.map((b, i) => (
      <div key={i}>{BLOCKS[b.type]?.(b)}</div>
    ))}
  </div>
);

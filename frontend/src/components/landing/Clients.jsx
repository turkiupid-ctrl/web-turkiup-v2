import * as Icons from "lucide-react";
import { Reveal } from "./Reveal";
import { CLIENTS } from "../../data/content";

const STYLES = [
  "flex-col tracking-[0.06em]",
  "flex-col font-semibold",
  "flex-col",
  "flex-col tracking-[0.04em]",
  "flex-col",
  "flex-col font-semibold",
];

export default function Clients() {
  return (
    <section
      className="border-b border-line bg-paper py-10"
      data-testid="clients-section"
    >
      <Reveal className="mx-auto grid max-w-[1200px] grid-cols-3 gap-y-8 px-5 md:grid-cols-6 lg:px-8">
        {CLIENTS.map((c, i) => {
          const Icon = Icons[c.icon];
          return (
            <div
              key={c.label}
              className={`group flex items-center justify-center gap-1 text-center font-display text-sm text-navy/80 transition-colors duration-300 hover:text-navy sm:text-base ${STYLES[i]}`}
              data-testid={`client-logo-${i}`}
            >
              <Icon
                size={24}
                strokeWidth={1.6}
                className="transition-transform duration-500 group-hover:-translate-y-1 group-hover:text-orange"
              />
              <span>{c.label}</span>
            </div>
          );
        })}
      </Reveal>
    </section>
  );
}

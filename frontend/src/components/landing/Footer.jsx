import { Link } from "react-router-dom";
import {
  Mail,
  MapPin,
  Phone,
  MessageCircle,
  Users,
  Globe,
  GraduationCap,
} from "lucide-react";
import { FOOTER_COLS, SITE, WA_URL } from "../../data/content";
import { LogoMark } from "./Logo";

const SOCIALS = [
  { Icon: MessageCircle, href: WA_URL, label: "WhatsApp" },
  {
    Icon: Users,
    href: "https://chat.whatsapp.com/Fia4WiCjNVBL295siirlHs",
    label: "Gabung Circle",
  },
  { Icon: Mail, href: "mailto:rakaalbantani23@gmail.com", label: "Email" },
  { Icon: Globe, href: SITE, label: "Website" },
];

const Socials = ({ prefix }) => (
  <div className="mt-6 flex gap-2.5">
    {SOCIALS.map(({ Icon, href, label }, i) => (
      <a
        key={label}
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={label}
        data-testid={`${prefix}-social-${i}`}
        className="grid h-8 w-8 place-items-center rounded-full border border-white/25 text-paper transition-colors duration-300 hover:border-lime hover:bg-lime hover:text-navy"
      >
        <Icon size={14} />
      </a>
    ))}
  </div>
);

const Badge = () => (
  <div
    className="relative grid h-[128px] w-[128px] place-items-center"
    data-testid="footer-badge"
  >
    <svg
      viewBox="0 0 120 120"
      className="absolute inset-0 animate-[spin_18s_linear_infinite]"
    >
      <defs>
        <path
          id="circ"
          d="M60 60 m-46 0 a46 46 0 1 1 92 0 a46 46 0 1 1 -92 0"
        />
      </defs>
      <circle
        cx="60"
        cy="60"
        r="58"
        fill="none"
        stroke="#CDF500"
        strokeOpacity="0.5"
      />
      <text className="fill-paper font-body text-[10.5px] font-semibold uppercase tracking-[0.2em]">
        <textPath href="#circ">Teman kuliah Turki · TurkiUp ·</textPath>
      </text>
    </svg>
    <GraduationCap size={28} className="text-lime" />
  </div>
);

export default function Footer() {
  return (
    <footer id="footer" className="bg-navy text-paper" data-testid="footer">
      <div className="mx-auto grid max-w-[1200px] gap-10 px-5 py-14 sm:grid-cols-2 lg:grid-cols-[1.3fr_0.8fr_0.9fr_1.2fr_auto] lg:px-8">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="inline-flex rounded-xl">
              <LogoMark className="h-auto w-[180px]" />
            </span>
          </div>
          <p className="mt-4 max-w-[240px] font-body text-sm leading-relaxed text-zinc-300">
            Platform informasi kuliah di Turki untuk calon mahasiswa
          </p>
          <Socials prefix="brand" />
        </div>
        {FOOTER_COLS.map((c) => (
          <div key={c.title}>
            <p className="font-body text-xs font-bold uppercase tracking-[0.16em] text-lime">
              {c.title}
            </p>
            <ul className="mt-5 space-y-2.5">
              {c.links.map((l) => (
                <li key={l.label}>
                  {l.internal ? (
                    <Link
                      to={l.href}
                      className="font-body text-sm text-zinc-300 transition-colors duration-300 hover:text-lime"
                    >
                      {l.label}
                    </Link>
                  ) : (
                    <a
                      href={l.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-body text-sm text-zinc-300 transition-colors duration-300 hover:text-lime"
                    >
                      {l.label}
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
        <div>
          <p className="font-body text-xs font-bold uppercase tracking-[0.16em] text-lime">
            Hubungi Kami
          </p>
          <ul className="mt-5 space-y-3 font-body text-sm text-zinc-300">
            <li>
              <a
                href="mailto:rakaalbantani23@gmail.com"
                className="flex items-center gap-2.5 break-all hover:text-lime"
              >
                <Mail size={15} className="shrink-0 text-orange" />
                rakaalbantani23@gmail.com
              </a>
            </li>
            <li className="flex items-start gap-2.5">
              <MapPin size={15} className="mt-0.5 shrink-0 text-orange" />
              Laban, Kec. Tirtayasa, Kabupaten Serang, Banten 42193
            </li>
            <li>
              <a
                href="tel:+6281222990164"
                className="flex items-center gap-2.5 hover:text-lime"
              >
                <Phone size={15} className="shrink-0 text-orange" />
                +62 812-2299-0164
              </a>
            </li>
          </ul>
          <Socials prefix="connect" />
        </div>
        <Badge />
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-3 px-5 py-5 font-body text-xs text-zinc-400 sm:flex-row sm:justify-between lg:px-8">
          <p>© {new Date().getFullYear()} TurkiUp. Hak cipta dilindungi.</p>
          <a
            href={SITE}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-lime"
          >
            www.turkiup.my.id
          </a>
        </div>
      </div>
    </footer>
  );
}

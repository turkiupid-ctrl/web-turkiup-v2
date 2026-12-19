import { Link } from "react-router-dom";

export const LogoMark = ({ className = "h-auto w-[150px]" }) => (
  <img
    src="/logo.svg"
    alt="TurkiUp - Teman Kuliah Turki"
    className={className}
  />
);

export const Logo = () => (
  <Link
    to={process.env.REACT_APP_PUBLIC_URL || "https://www.turkiup.id/"}
    data-testid="nav-logo"
    className="flex items-center rounded-xl bg-navy px-2.5 py-1.5 transition-transform duration-300 hover:-translate-y-0.5"
  >
    <LogoMark className="h-auto w-[138px]" />
  </Link>
);

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Link, useLocation } from "react-router-dom";
import { ChevronDown, Menu, X } from "lucide-react";
import { Logo } from "./Logo";
import { NAV, SITE } from "../../data/content";
import { supabase } from "../../lib/supabaseClient";

export const CtaButton = ({
  children,
  className = "",
  testid,
  href = `${SITE}/register`,
}) => (
  <a
    href={href}
    target="_blank"
    rel="noopener noreferrer"
    data-testid={testid}
    className={`group relative inline-flex items-center justify-center overflow-hidden rounded-full bg-lime px-7 py-3 font-body text-sm font-bold text-navy shadow-[0_10px_30px_-10px_rgba(205,245,0,0.9)] transition-transform duration-300 hover:-translate-y-0.5 ${className}`}
  >
    <span className="absolute inset-[-1px] -translate-x-full rounded-full bg-navy transition-transform duration-500 ease-out group-hover:translate-x-0" />
    <span className="relative transition-colors duration-500 group-hover:text-lime">
      {children}
    </span>
  </a>
);

export const NavItem = ({ n, className, testid, onClick }) => {
  const { pathname } = useLocation();
  const isHash = n.href.startsWith("#");
  if (isHash && pathname === "/")
    return (
      <a
        href={n.href}
        onClick={onClick}
        className={className}
        data-testid={testid}
      >
        {n.children}
      </a>
    );
  if (n.external) {
    return (
      <a
        href={n.href}
        target="_blank"
        rel="noopener noreferrer"
        onClick={onClick}
        className={className}
        data-testid={testid}
      >
        {n.children}
      </a>
    );
  }
  return (
    <Link
      to={isHash ? `/${n.href}` : n.href}
      onClick={onClick}
      className={className}
      data-testid={testid}
    >
      {n.children}
    </Link>
  );
};

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (!supabase) return undefined;
    supabase.auth.getSession().then(({ data }) => setIsLoggedIn(Boolean(data.session)));
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => setIsLoggedIn(Boolean(session)));
    return () => listener.subscription.unsubscribe();
  }, []);
  const isActive = (n) =>
    n.external
      ? false
      : n.href.startsWith("/")
        ? pathname.startsWith(n.href)
        : pathname === "/" && (hash ? hash === n.href : n.href === "#home");
  return (
    <header
      className="fixed inset-x-0 top-0 z-50 border-b border-line/70 bg-paper/80 backdrop-blur-xl"
      data-testid="navbar"
    >
      <div className="mx-auto flex h-[72px] max-w-[1200px] items-center justify-between px-5 lg:px-8">
        <Logo />
        <nav className="hidden items-center gap-6 lg:flex xl:gap-8">
          {NAV.map((n) => {
            const testid = `nav-link-${n.label.toLowerCase().replace(/[^a-z]/g, "")}`;
            const isArahKuliah = n.label === "ArahKuliah AI";
            const label = (
              <>
                <span className={isArahKuliah ? "font-script text-[20px] font-bold leading-none text-orange transition-colors duration-300 group-hover:text-lime" : undefined}>
                  {n.label}
                </span>
                {n.children && <ChevronDown size={14} className="ml-1" />}
                {!isArahKuliah && <span
                  className={`absolute -bottom-1.5 left-0 h-[2px] w-full origin-left bg-orange transition-transform duration-300 group-hover:scale-x-100 ${isActive(n) ? "scale-x-100" : "scale-x-0"}`}
                />}
              </>
            );
            if (!n.children) {
              return (
                <NavItem
                  key={n.label}
                  n={{ ...n, children: label }}
                  testid={testid}
                  className={`group relative font-body text-[13px] text-navy ${isActive(n) ? "font-bold" : "font-medium"}`}
                />
              );
            }
            return (
              <div key={n.label} className="group relative">
                <NavItem
                  n={{ ...n, children: label }}
                  testid={testid}
                  className={`group flex items-center font-body text-[13px] text-navy ${isActive(n) ? "font-bold" : "font-medium"}`}
                />
                <div className="invisible absolute left-1/2 top-full z-50 w-44 -translate-x-1/2 translate-y-2 rounded-2xl border border-line bg-white p-2 opacity-0 shadow-[0_20px_40px_-28px_rgba(11,13,26,0.45)] transition-[opacity,transform,visibility] duration-300 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100">
                  {n.children.map((item) => (
                    <NavItem
                      key={item.label}
                      n={{ ...item, children: item.label }}
                      testid={`${testid}-${item.label.toLowerCase()}`}
                      className="block rounded-xl px-3 py-2.5 font-body text-[13px] font-medium text-navy transition-colors duration-300 hover:bg-lime"
                    />
                  ))}
                </div>
              </div>
            );
          })}
        </nav>
        <div className="hidden items-center gap-2 lg:flex">
          {isLoggedIn ? (
            <a
              href="https://my.turkiup.id/"
              data-testid="nav-login-btn"
              className="inline-flex items-center justify-center rounded-full border border-line bg-white px-5 py-2.5 font-body text-xs font-bold text-navy transition-colors duration-300 hover:bg-navy hover:text-lime"
            >
              Portal
            </a>
          ) : (
            <Link
              to="/login"
              data-testid="nav-login-btn"
              className="inline-flex items-center justify-center rounded-full border border-line bg-white px-5 py-2.5 font-body text-xs font-bold text-navy transition-colors duration-300 hover:bg-navy hover:text-lime"
            >
              Masuk
            </Link>
          )}
          <Link
            to="/register"
            data-testid="nav-enroll-btn"
            className="group relative inline-flex items-center justify-center overflow-hidden rounded-full bg-lime px-7 py-3 font-body text-sm font-bold text-navy shadow-[0_10px_30px_-10px_rgba(205,245,0,0.9)] transition-transform duration-300 hover:-translate-y-0.5 !py-2.5"
          >
            <span className="absolute inset-[-1px] -translate-x-full rounded-full bg-navy transition-transform duration-500 ease-out group-hover:translate-x-0" />
            <span className="relative transition-colors duration-500 group-hover:text-lime">
              Daftar Gratis
            </span>
          </Link>
        </div>
        <button
          data-testid="mobile-menu-toggle"
          onClick={() => setOpen(!open)}
          className="grid h-11 w-11 place-items-center rounded-full border border-line bg-white lg:hidden"
          aria-label={open ? "Tutup menu" : "Buka menu"}
          aria-expanded={open}
        >
          {open ? <X size={18} /> : <Menu size={18} />}
        </button>
      </div>
      <AnimatePresence>
        {open && (
          <motion.nav
            initial={{ height: 0 }}
            animate={{ height: "auto" }}
            exit={{ height: 0 }}
            className="overflow-hidden border-t border-line bg-paper lg:hidden"
            data-testid="mobile-menu"
          >
            <div className="flex flex-col gap-1 px-5 py-5">
              {NAV.map((n) => (
                <div key={n.label}>
                  <NavItem
                    n={{ ...n, children: n.label }}
                    onClick={() => setOpen(false)}
                    className={`py-2 ${n.label === "ArahKuliah AI" ? "font-script text-3xl font-bold text-orange" : "font-display text-2xl font-semibold text-navy"}`}
                    testid={`mobile-link-${n.label.toLowerCase().replace(/[^a-z]/g, "")}`}
                  />
                  {n.children && !n.external && (
                    <div className="ml-4 flex flex-col border-l border-line pl-4">
                      {n.children.map((item) => (
                        <NavItem
                          key={item.label}
                          n={{ ...item, children: item.label }}
                          onClick={() => setOpen(false)}
                          className="py-1.5 font-body text-sm font-medium text-slate2"
                          testid={`mobile-link-${item.label.toLowerCase()}`}
                        />
                      ))}
                    </div>
                  )}
                </div>
              ))}
              <div className="mt-3 grid grid-cols-2 gap-2">
                {isLoggedIn ? (
                  <a
                    href="https://my.turkiup.id/"
                    onClick={() => setOpen(false)}
                    data-testid="mobile-login-btn"
                    className="inline-flex items-center justify-center rounded-full border border-line bg-white px-5 py-3 font-body text-xs font-bold text-navy transition-colors duration-300 hover:bg-navy hover:text-lime"
                  >
                    Portal
                  </a>
                ) : (
                  <Link
                    to="/login"
                    onClick={() => setOpen(false)}
                    data-testid="mobile-login-btn"
                    className="inline-flex items-center justify-center rounded-full border border-line bg-white px-5 py-3 font-body text-xs font-bold text-navy transition-colors duration-300 hover:bg-navy hover:text-lime"
                  >
                    Masuk
                  </Link>
                )}
                <Link
                  to="/register"
                  onClick={() => setOpen(false)}
                  data-testid="mobile-enroll-btn"
                  className="inline-flex items-center justify-center rounded-full bg-lime px-5 py-3 font-body text-xs font-bold text-navy transition-transform duration-300 hover:-translate-y-0.5"
                >
                  Daftar Gratis
                </Link>
              </div>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}

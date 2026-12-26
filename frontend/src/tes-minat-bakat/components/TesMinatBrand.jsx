import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { GraduationCap } from "lucide-react";
import { supabase } from "../../lib/supabaseClient";
import { LogoMark } from "../../components/landing/Logo";

export function TesMinatBrand() {
  const [userName, setUserName] = useState("");

  useEffect(() => {
    if (!supabase) return undefined;
    let active = true;
    supabase.auth.getUser().then(({ data }) => {
      if (active) setUserName(data.user?.user_metadata?.name || data.user?.email?.split("@")[0] || "");
    });
    return () => { active = false; };
  }, []);

  return (
    <div className="flex items-center gap-2 sm:gap-3" data-testid="tes-minat-brand">
      <Link
        to="/tes-minat-bakat"
        data-testid="tes-minat-brand-logo"
        className="flex items-center gap-2 transition-transform duration-300 hover:-translate-y-0.5 sm:gap-2.5"
      >
        <div className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-navy text-lime sm:h-9 sm:w-9">
          <GraduationCap size={17} />
        </div>
        <span className="font-display text-base font-bold tracking-tight text-navy sm:text-lg">
          ArahKuliah <span className="text-orange">AI</span>
        </span>
      </Link>

      {userName && <span className="hidden rounded-full bg-lime px-3 py-1 font-body text-[11px] font-bold text-navy sm:inline">Halo, {userName}</span>}

      <div className="flex items-center gap-1.5 border-l border-line pl-2 sm:gap-2 sm:pl-3">
        <span className="hidden font-body text-[11px] font-medium text-slate2 sm:inline">
          Supported by
        </span>
        <Link
          to="/"
          data-testid="tes-minat-supported-by-turkiup"
          aria-label="Supported by TurkiUp"
          className="inline-flex items-center rounded-lg bg-navy px-1.5 py-1 transition-transform duration-300 hover:-translate-y-0.5 sm:px-2"
        >
          <LogoMark className="h-auto w-[58px] sm:w-[78px]" />
        </Link>
      </div>
    </div>
  );
}

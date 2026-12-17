import { useEffect, useState } from "react";
import { Search } from "lucide-react";
import { supabase } from "../../lib/supabaseClient";

export default function RegionAutocomplete({ label, value, onChange, level, parentCode, inputCls }) {
  const [query, setQuery] = useState(value || "");
  const [options, setOptions] = useState([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => setQuery(value || ""), [value]);
  useEffect(() => {
    if (!supabase || query.trim().length < 3 || (level !== "province" && !parentCode)) {
      setOptions([]);
      return undefined;
    }
    const timer = setTimeout(async () => {
      setLoading(true);
      let request = supabase.from("regions").select("code, name").eq("level", level).ilike("name", `%${query.trim()}%`).order("name").limit(10);
      if (parentCode) request = request.eq("parent_code", parentCode);
      const { data } = await request;
      setOptions(data || []);
      setLoading(false);
    }, 300);
    return () => clearTimeout(timer);
  }, [query, level, parentCode]);

  return (
    <label className="relative block">
      <span className="text-xs font-bold uppercase tracking-[0.1em] text-slate2">{label}</span>
      <div className="relative mt-2">
        <Search size={15} className="pointer-events-none absolute left-4 top-1/2 z-10 -translate-y-1/2 text-slate2" />
        <input value={query} onChange={(event) => { setQuery(event.target.value); onChange({ name: level, value: event.target.value, code: "" }); setOpen(true); }} onFocus={() => setOpen(true)} onBlur={() => setTimeout(() => setOpen(false), 150)} placeholder={label} autoComplete="off" className={`${inputCls} !mt-0 pl-10`} />
        {open && query.trim().length >= 3 && (loading || options.length > 0) && (
          <div className="absolute left-0 right-0 top-full z-20 mt-1 max-h-48 overflow-y-auto rounded-xl border border-line bg-white py-1 shadow-xl">
            {loading ? <p className="px-4 py-2 text-xs text-slate2">Mencari...</p> : options.map((option) => <button type="button" key={option.code} onMouseDown={() => { setQuery(option.name); onChange({ name: level, value: option.name, code: option.code }); setOpen(false); }} className="block w-full px-4 py-2 text-left text-sm text-navy hover:bg-paper">{option.name}</button>)}
          </div>
        )}
      </div>
    </label>
  );
}

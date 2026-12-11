import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ChevronDown } from "lucide-react";
export const ADMIN_REGIONAL_API_BASE = "https://api-services.sumopod.com";
export const ADMIN_REGIONAL_API_KEY = process.env.REACT_APP_REGIONAL_API_KEY || "";
export function adminRegionOptions(payload) { const items = Array.isArray(payload) ? payload : Array.isArray(payload?.data) ? payload.data : payload?.data?.data; return Array.isArray(items) ? items.map((item) => ({ label: item.nama || item.name, value: item.nama || item.name, code: item.kode || item.code })).filter((item) => item.label && item.code) : []; }

export function AdminRegionField({ label, name, value, options = [], onChange, disabled, loading }) {
  const [open, setOpen] = useState(false);
  const selected = options.find((option) => option.value === value);
  return <span className="relative mt-2 block"><button type="button" aria-haspopup="listbox" aria-expanded={open} disabled={disabled || loading} onClick={() => setOpen((current) => !current)} className={`relative mt-0 flex min-h-[50px] w-full items-center justify-between gap-3 rounded-xl border border-line bg-white px-4 py-3 pr-12 text-left text-sm font-normal text-navy outline-none transition-colors focus:border-navy focus:ring-2 focus:ring-lime ${disabled || loading ? "cursor-not-allowed opacity-60" : "cursor-pointer"}`}><span className={value ? "text-navy" : "text-slate2"}>{loading ? "Memuat..." : selected?.label || (disabled ? "Pilih wilayah sebelumnya" : "Pilih...")}</span><span className="pointer-events-none absolute right-4 top-1/2 z-10 flex h-5 w-7 -translate-y-1/2 items-center justify-center"><ChevronDown size={16} className="text-slate2" /></span></button>{open && !disabled && !loading && <span role="listbox" className="absolute left-0 right-0 top-full z-30 mt-1 max-h-48 overflow-y-auto rounded-xl border border-line bg-white p-1 shadow-xl">{options.map((option) => <button key={option.value} type="button" role="option" aria-selected={option.value === value} onMouseDown={(event) => event.preventDefault()} onClick={() => { onChange({ target: { name, value: option.value } }); setOpen(false); }} className="block w-full rounded-lg px-3 py-2 text-left text-sm font-normal text-navy hover:bg-mint">{option.label}</button>)}</span>}</span>;
}

export function AdminManualRegionField({ name, value, onChange, placeholder, required }) {
  return <span className="relative mt-2 block"><input name={name} value={value} onChange={onChange} required={required} placeholder={placeholder} className="mt-0 w-full rounded-xl border border-line bg-white px-4 py-3 text-sm font-normal text-navy outline-none focus:border-navy focus:ring-2 focus:ring-lime" /></span>;
}

export function AdminSelectField({ name, value, options = [], placeholder, onChange, required }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const menuRef = useRef(null);
  const [menuRect, setMenuRect] = useState(null);
  const selected = options.find((option) => option === value);
  useEffect(() => {
    if (!open) return undefined;
    const updatePosition = () => { const rect = ref.current?.getBoundingClientRect(); if (rect) setMenuRect({ top: rect.bottom + 4, left: rect.left, width: rect.width }); };
    const close = (event) => { if (!ref.current?.contains(event.target) && !menuRef.current?.contains(event.target)) setOpen(false); };
    updatePosition(); document.addEventListener("mousedown", close); window.addEventListener("resize", updatePosition); window.addEventListener("scroll", updatePosition, true);
    return () => { document.removeEventListener("mousedown", close); window.removeEventListener("resize", updatePosition); window.removeEventListener("scroll", updatePosition, true); };
  }, [open]);
  return <span ref={ref} className="relative block"><button type="button" aria-haspopup="listbox" aria-expanded={open} onClick={() => setOpen((current) => !current)} className="relative mt-0 flex min-h-[50px] w-full items-center justify-between gap-3 rounded-xl border border-line bg-white px-4 py-3 pr-12 text-left text-sm font-normal text-navy outline-none transition-colors focus:border-navy focus:ring-2 focus:ring-lime"><span className={selected ? "text-navy" : "text-slate2"}>{selected || placeholder}</span><span className="pointer-events-none absolute right-4 top-1/2 z-10 flex h-5 w-7 -translate-y-1/2 items-center justify-center"><ChevronDown size={16} className="text-slate2" /></span></button><input tabIndex={-1} aria-hidden="true" name={name} value={value} onChange={() => {}} required={required} className="pointer-events-none absolute h-0 w-0 opacity-0" />{open && menuRect && createPortal(<span ref={menuRef} role="listbox" className="fixed z-[100] max-h-48 overflow-y-auto rounded-xl border border-line bg-white p-1 shadow-xl" style={{ top: menuRect.top, left: menuRect.left, width: menuRect.width }}>{options.map((option) => <button key={option} type="button" role="option" aria-selected={option === value} onMouseDown={(event) => event.preventDefault()} onClick={() => { onChange({ target: { name, value: option } }); setOpen(false); }} className="block w-full rounded-lg px-3 py-2 text-left text-sm font-normal text-navy hover:bg-mint">{option}</button>)}</span>, document.body)}</span>;
}
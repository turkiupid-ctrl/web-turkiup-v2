import { useEffect, useRef, useState } from "react";
import html2canvas from "html2canvas";
import { jsPDF } from "jspdf";
import {
  Activity,
  Bell,
  Building2,
  CalendarDays,
  ChevronDown,
  Copy,
  Download,
  ExternalLink,
  FileText,
  GraduationCap,
  LayoutDashboard,
  Link,
  LogOut,
  Map,
  Menu,
  MessageSquareQuote,
  QrCode,
  ReceiptText,
  Search,
  Settings,
  ShieldCheck,
  Tags,
  UserPlus,
  Users,
  WalletCards,
  Wrench,
  X,
} from "lucide-react";
import { ADMIN_ACTIVITY, ADMIN_NAV, ADMIN_PROGRAMS, ADMIN_SCHEDULES, ADMIN_STATS, ADMIN_UNIVERSITIES } from "../data/adminMock";

const ICONS = {
  Activity,
  Building2,
  CalendarDays,
  FileText,
  GraduationCap,
  LayoutDashboard,
  Map,
  MessageSquareQuote,
  QrCode,
  ShieldCheck,
  Tags,
  UserPlus,
  Users,
  WalletCards,
  Wrench,
  Link,
  ReceiptText,
};

const toneClasses = {
  lime: "bg-lime text-navy",
  orange: "bg-orange text-white",
  navy: "bg-navy text-paper",
  paper: "bg-paper text-navy",
  slate: "bg-slate-100 text-slate2",
};

function ShortlinkPage() {
  const [search, setSearch] = useState("");
  const [title, setTitle] = useState("");
  const [destination, setDestination] = useState("");
  const [alias, setAlias] = useState("");
  const [shortlinks, setShortlinks] = useState([
    { id: 1, title: "Pendaftaran Kampus", alias: "daftar-kampus", destination: "https://turkiup.id/daftar-kampus", clicks: 1284 },
    { id: 2, title: "Türkiye Bursları 2026", alias: "burslari-2026", destination: "https://turkiup.id/beasiswa/turkiye-burslari", clicks: 867 },
  ]);
  const [notice, setNotice] = useState("");

  const createShortlink = (event) => {
    event.preventDefault();
    if (!destination.trim()) return;
    const nextAlias = alias.trim() || `link-${shortlinks.length + 1}`;
    setShortlinks((items) => [{ id: Date.now(), title: title.trim() || "Shortlink baru", alias: nextAlias, destination: destination.trim(), clicks: 0 }, ...items]);
    setTitle("");
    setDestination("");
    setAlias("");
    setNotice("Shortlink berhasil dibuat.");
  };

  const copyShortlink = async (item) => {
    const url = `${window.location.origin}/s/${item.alias}`;
    await navigator.clipboard?.writeText(url);
    setNotice(`Link /s/${item.alias} disalin.`);
  };

  const filteredShortlinks = shortlinks.filter((item) => `${item.title} ${item.destination} ${item.alias}`.toLowerCase().includes(search.toLowerCase()));

  return (
    <main className="mx-auto max-w-[1440px] px-5 py-8 lg:px-8 lg:py-10" data-testid="admin-shortlink-page">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div><p className="text-[11px] text-slate2">Buat dan kelola tautan pendek untuk kampanye TurkiUp.</p></div>
        <span className="rounded-full bg-mint px-3 py-2 text-[9px] font-bold text-navy">{shortlinks.length} shortlink aktif</span>
      </div>
      <section className="rounded-[24px] bg-navy p-5 text-paper sm:p-6" data-testid="admin-shortlink-form">
        <div className="flex items-start gap-3"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-lime text-navy"><Link size={18} /></span><div><p className="text-[9px] font-bold uppercase tracking-[0.16em] text-lime">Buat shortlink</p><h2 className="mt-1 font-display text-[21px] font-bold">Bagikan link lebih mudah</h2></div></div>
        <form onSubmit={createShortlink} className="mt-6 grid gap-3 md:grid-cols-[1fr_1.5fr_auto]">
          <div className="grid gap-3">
            <input value={title} onChange={(event) => setTitle(event.target.value)} required placeholder="Judul shortlink" className="min-w-0 rounded-xl border border-white/15 bg-white/10 px-4 py-3 text-[11px] text-paper outline-none placeholder:text-zinc-400 focus:border-lime" aria-label="Judul shortlink" data-testid="shortlink-title" />
            <div className="flex min-w-0 items-center gap-2 text-[11px] text-paper">
              <span className="shrink-0 font-bold text-lime">turkiup.id/s/</span>
              <input value={alias} onChange={(event) => setAlias(event.target.value.replace(/[^a-zA-Z0-9-]/g, "-"))} placeholder="alias" className="min-w-0 flex-1 rounded-xl border border-white/15 bg-white/10 px-4 py-3 text-paper outline-none placeholder:text-zinc-400 focus:border-lime" aria-label="Alias shortlink" data-testid="shortlink-alias" />
            </div>
          </div>
          <input value={destination} onChange={(event) => setDestination(event.target.value)} type="url" required placeholder="https://turkiup.id/halaman-tujuan" className="min-w-0 self-start rounded-xl border border-white/15 bg-white/10 px-4 py-3 text-[11px] text-paper outline-none placeholder:text-zinc-400 focus:border-lime" aria-label="URL tujuan" data-testid="shortlink-destination" />
          <button type="submit" className="inline-flex self-start items-center justify-center gap-2 rounded-xl bg-lime px-5 py-3 text-[11px] font-bold text-navy transition-transform hover:-translate-y-0.5" data-testid="shortlink-create"><Link size={15} /> Buat link</button>
        </form>
      </section>
      {notice && <p className="mt-4 rounded-xl bg-mint px-4 py-3 text-[10px] font-bold text-navy" role="status">{notice}</p>}
      <section className="mt-6 rounded-[24px] border border-line bg-white p-5 sm:p-6" data-testid="admin-shortlink-list">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"><div><p className="text-[9px] font-bold uppercase tracking-[0.16em] text-orange">Shortlink kamu</p><h2 className="mt-1 font-display text-[17px] font-bold">Tautan yang tersimpan</h2></div><div className="flex items-center gap-2 rounded-full border border-line bg-[#F8F8F3] px-4 py-2.5 sm:w-72"><Search size={15} className="text-slate2" /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Cari shortlink..." className="min-w-0 flex-1 bg-transparent text-[10px] outline-none placeholder:text-slate2" aria-label="Cari shortlink" data-testid="shortlink-search" /><ExternalLink size={18} className="text-slate2" /></div></div>
        <div className="mt-5 divide-y divide-line">{filteredShortlinks.map((item) => <div key={item.id} className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-paper text-navy"><Link size={16} /></span><div className="min-w-0 flex-1"><p className="truncate text-[11px] font-bold text-navy">{item.title}</p><p className="truncate text-[9px] text-slate2">Asli: {item.destination}</p><p className="truncate text-[9px] font-bold text-orange">Shortlink: {window.location.origin}/s/{item.alias}</p></div><span className="text-[9px] font-bold text-slate2">{item.clicks.toLocaleString("id-ID")} klik</span><button onClick={() => copyShortlink(item)} className="inline-flex items-center justify-center gap-2 rounded-full border border-line px-3 py-2 text-[9px] font-bold text-navy transition-colors hover:border-navy" data-testid={`shortlink-copy-${item.alias}`}><Copy size={13} /> Salin</button></div>)}</div>
      </section>
    </main>
  );
}

function QrCodePage() {
  const [search, setSearch] = useState("");
  const [title, setTitle] = useState("");
  const [destination, setDestination] = useState("");
  const [qrCodes, setQrCodes] = useState([
    { id: 1, title: "Pendaftaran Kampus", destination: "https://turkiup.id/daftar-kampus" },
    { id: 2, title: "Türkiye Bursları 2026", destination: "https://turkiup.id/beasiswa/turkiye-burslari" },
  ]);
  const [notice, setNotice] = useState("");

  const createQrCode = (event) => {
    event.preventDefault();
    if (!title.trim() || !destination.trim()) return;
    setQrCodes((items) => [{ id: Date.now(), title: title.trim(), destination: destination.trim() }, ...items]);
    setTitle("");
    setDestination("");
    setNotice("QR Code berhasil dibuat.");
  };

  const downloadQrCode = (item) => {
    const encodedData = encodeURIComponent(item.destination);
    const qrImage = new Image();
    const logoImage = new Image();
    qrImage.crossOrigin = "anonymous";
    qrImage.src = `https://api.qrserver.com/v1/create-qr-code/?size=500x500&data=${encodedData}`;
    logoImage.src = "/logo.svg";

    Promise.all([
      new Promise((resolve, reject) => { qrImage.onload = resolve; qrImage.onerror = reject; }),
      new Promise((resolve, reject) => { logoImage.onload = resolve; logoImage.onerror = reject; }),
    ]).then(() => {
      const canvas = document.createElement("canvas");
      canvas.width = 500;
      canvas.height = 500;
      const context = canvas.getContext("2d");
      context.drawImage(qrImage, 0, 0, 500, 500);
      const logoMaxWidth = 150;
      const logoMaxHeight = 56;
      const logoScale = Math.min(logoMaxWidth / logoImage.naturalWidth, logoMaxHeight / logoImage.naturalHeight);
      const logoWidth = logoImage.naturalWidth * logoScale;
      const logoHeight = logoImage.naturalHeight * logoScale;
      const frameX = 165;
      const frameY = 215;
      const frameWidth = 170;
      const frameHeight = 70;
      context.fillStyle = "#0B0D1A";
      context.fillRect(frameX, frameY, frameWidth, frameHeight);
      context.drawImage(logoImage, frameX + (frameWidth - logoWidth) / 2, frameY + (frameHeight - logoHeight) / 2, logoWidth, logoHeight);

      const link = document.createElement("a");
      link.href = canvas.toDataURL("image/png");
      link.download = `${item.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.png`;
      link.click();
      setNotice(`QR Code untuk ${item.title} siap diunduh.`);
    }).catch(() => setNotice("QR Code gagal diunduh. Silakan coba lagi."));
  };

  const filteredQrCodes = qrCodes.filter((item) => `${item.title} ${item.destination}`.toLowerCase().includes(search.toLowerCase()));

  return (
    <main className="mx-auto max-w-[1440px] px-5 py-8 lg:px-8 lg:py-10" data-testid="admin-qr-code-page">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"><div><p className="text-[11px] text-slate2">Buat QR Code untuk membagikan halaman TurkiUp dengan cepat.</p></div><span className="rounded-full bg-mint px-3 py-2 text-[9px] font-bold text-navy">{qrCodes.length} QR Code tersimpan</span></div>
      <section className="rounded-[24px] bg-navy p-5 text-paper sm:p-6" data-testid="admin-qr-code-form">
        <div className="flex items-start gap-3"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-lime text-navy"><QrCode size={18} /></span><div><p className="text-[9px] font-bold uppercase tracking-[0.16em] text-lime">Buat QR Code</p><h2 className="mt-1 font-display text-[21px] font-bold">Bagikan halaman secara visual</h2></div></div>
        <form onSubmit={createQrCode} className="mt-6 grid gap-3 md:grid-cols-[1fr_1.5fr_auto]"><input value={title} onChange={(event) => setTitle(event.target.value)} required placeholder="Judul QR Code" className="min-w-0 self-start rounded-xl border border-white/15 bg-white/10 px-4 py-3 text-[11px] text-paper outline-none placeholder:text-zinc-400 focus:border-lime" aria-label="Judul QR Code" data-testid="qr-code-title" /><input value={destination} onChange={(event) => setDestination(event.target.value)} type="url" required placeholder="https://turkiup.id/halaman-tujuan" className="min-w-0 self-start rounded-xl border border-white/15 bg-white/10 px-4 py-3 text-[11px] text-paper outline-none placeholder:text-zinc-400 focus:border-lime" aria-label="URL tujuan QR Code" data-testid="qr-code-destination" /><button type="submit" className="inline-flex self-start items-center justify-center gap-2 rounded-xl bg-lime px-5 py-3 text-[11px] font-bold text-navy transition-transform hover:-translate-y-0.5" data-testid="qr-code-create"><QrCode size={15} /> Buat QR Code</button></form>
      </section>
      {notice && <p className="mt-4 rounded-xl bg-mint px-4 py-3 text-[10px] font-bold text-navy" role="status">{notice}</p>}
      <section className="mt-6 rounded-[24px] border border-line bg-white p-5 sm:p-6" data-testid="admin-qr-code-list"><div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"><div><p className="text-[9px] font-bold uppercase tracking-[0.16em] text-orange">QR Code kamu</p><h2 className="mt-1 font-display text-[17px] font-bold">Kode yang tersimpan</h2></div><div className="flex items-center gap-2 rounded-full border border-line bg-[#F8F8F3] px-4 py-2.5 sm:w-72"><Search size={15} className="text-slate2" /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Cari QR Code..." className="min-w-0 flex-1 bg-transparent text-[10px] outline-none placeholder:text-slate2" aria-label="Cari QR Code" data-testid="qr-code-search" /><QrCode size={18} className="text-slate2" /></div></div><div className="mt-5 divide-y divide-line">{filteredQrCodes.map((item) => <div key={item.id} className="flex flex-col gap-4 py-4 sm:flex-row sm:items-center"><div className="relative grid h-20 w-20 shrink-0 place-items-center rounded-xl bg-paper"><img src={`https://api.qrserver.com/v1/create-qr-code/?size=120x120&data=${encodeURIComponent(item.destination)}`} alt={`QR Code ${item.title}`} className="h-16 w-16" /><span className="absolute grid h-8 w-8 place-items-center rounded-md border-2 border-navy bg-navy p-1 shadow-md"><img src="/favicon.svg" alt="Logo TurkiUp" className="h-full w-full object-contain" /></span></div><div className="min-w-0 flex-1"><p className="truncate text-[11px] font-bold text-navy">{item.title}</p><p className="truncate text-[9px] text-slate2">{item.destination}</p></div><button onClick={() => downloadQrCode(item)} className="inline-flex items-center justify-center gap-2 rounded-full border border-line px-3 py-2 text-[9px] font-bold text-navy transition-colors hover:border-navy" data-testid={`qr-code-download-${item.id}`}><Download size={13} /> Unduh PNG</button></div>)}</div></section>
    </main>
  );
}

const ADMIN_REGIONAL_API_BASE = "https://api-services.sumopod.com";
const ADMIN_REGIONAL_API_KEY = process.env.REACT_APP_REGIONAL_API_KEY || "";

function adminRegionOptions(payload) {
  const items = Array.isArray(payload) ? payload : payload?.data;
  return Array.isArray(items)
    ? items.map((item) => ({ label: item.nama, value: item.kode })).filter((item) => item.label && item.value)
    : [];
}

function AdminRegionField({ label, name, value, options = [], onChange, disabled, loading }) {
  const [open, setOpen] = useState(false);
  const selected = options.find((option) => option.value === value);
  return <span className="relative mt-2 block"><button type="button" aria-haspopup="listbox" aria-expanded={open} disabled={disabled || loading} onClick={() => setOpen((current) => !current)} className={`relative mt-0 flex min-h-[50px] w-full items-center justify-between gap-3 rounded-xl border border-line bg-white px-4 py-3 pr-12 text-left text-sm font-normal text-navy outline-none transition-colors focus:border-navy focus:ring-2 focus:ring-lime ${disabled || loading ? "cursor-not-allowed opacity-60" : "cursor-pointer"}`}><span className={value ? "text-navy" : "text-slate2"}>{loading ? "Memuat..." : selected?.label || (disabled ? "Pilih wilayah sebelumnya" : "Pilih...")}</span><span className="pointer-events-none absolute right-4 top-1/2 z-10 flex h-5 w-7 -translate-y-1/2 items-center justify-center"><ChevronDown size={16} className="text-slate2" /></span></button>{open && !disabled && !loading && <span role="listbox" className="absolute left-0 right-0 top-full z-30 mt-1 max-h-48 overflow-y-auto rounded-xl border border-line bg-white p-1 shadow-xl">{options.map((option) => <button key={option.value} type="button" role="option" aria-selected={option.value === value} onMouseDown={(event) => event.preventDefault()} onClick={() => { onChange({ target: { name, value: option.value } }); setOpen(false); }} className="block w-full rounded-lg px-3 py-2 text-left text-sm font-normal text-navy hover:bg-mint">{option.label}</button>)}</span>}</span>;
}

function AdminManualRegionField({ name, value, onChange, placeholder, required }) {
  return <span className="relative mt-2 block"><input name={name} value={value} onChange={onChange} required={required} placeholder={placeholder} className="mt-0 w-full rounded-xl border border-line bg-white px-4 py-3 text-sm font-normal text-navy outline-none focus:border-navy focus:ring-2 focus:ring-lime" /></span>;
}

function AdminSelectField({ name, value, options = [], placeholder, onChange, required }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const selected = options.find((option) => option === value);
  useEffect(() => {
    if (!open) return undefined;
    const close = (event) => { if (!ref.current?.contains(event.target)) setOpen(false); };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [open]);
  return <span ref={ref} className="relative block"><button type="button" aria-haspopup="listbox" aria-expanded={open} onClick={() => setOpen((current) => !current)} className="relative mt-0 flex min-h-[50px] w-full items-center justify-between gap-3 rounded-xl border border-line bg-white px-4 py-3 pr-12 text-left text-sm font-normal text-navy outline-none transition-colors focus:border-navy focus:ring-2 focus:ring-lime"><span className={selected ? "text-navy" : "text-slate2"}>{selected || placeholder}</span><span className="pointer-events-none absolute right-4 top-1/2 z-10 flex h-5 w-7 -translate-y-1/2 items-center justify-center"><ChevronDown size={16} className="text-slate2" /></span></button><input tabIndex={-1} aria-hidden="true" name={name} value={value} onChange={() => {}} required={required} className="pointer-events-none absolute h-0 w-0 opacity-0" />{open && <span role="listbox" className="absolute left-0 right-0 top-full z-30 mt-1 max-h-48 overflow-y-auto rounded-xl border border-line bg-white p-1 shadow-xl">{options.map((option) => <button key={option} type="button" role="option" aria-selected={option === value} onMouseDown={(event) => event.preventDefault()} onClick={() => { onChange({ target: { name, value: option } }); setOpen(false); }} className="block w-full rounded-lg px-3 py-2 text-left text-sm font-normal text-navy hover:bg-mint">{option}</button>)}</span>}</span>;
}

function UsersPage() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("Semua status");
  const [showAddUser, setShowAddUser] = useState(false);
  const [countryOpen, setCountryOpen] = useState(false);
  const [phoneCodeOpen, setPhoneCodeOpen] = useState(false);
  const [genderOpen, setGenderOpen] = useState(false);
  const [emailError, setEmailError] = useState("");
  const [regions, setRegions] = useState({ provinces: [], cities: [], districts: [] });
  const [regionLoading, setRegionLoading] = useState("");
  const [regionError, setRegionError] = useState("");
  const regionRequestRef = useRef(0);
  const [phoneCodeSearch, setPhoneCodeSearch] = useState("");
  const [phoneCode, setPhoneCode] = useState("+62");
  const phoneCodeRef = useRef(null);
  const genderRef = useRef(null);
  const emptyNewUser = { name: "", gender: "", phone: "", email: "", country: "Indonesia", address: "", province: "", city: "", district: "", village: "", rt: "", rw: "", postalCode: "", school: "", schoolCity: "", educationStatus: "", intake: "", level: "", source: "", otherSource: "" };
  const [newUser, setNewUser] = useState(emptyNewUser);
  const [users, setUsers] = useState([
    { id: "TU-1284", name: "Ahmad Fauzan", email: "ahmad.fauzan@gmail.com", phone: "0812-3456-7890", city: "Jakarta", joined: "Hari ini, 09:24", status: "Aktif" },
        { id: "TU-1283", name: "Nabila Putri", email: "nabila.putri@gmail.com", phone: "0813-9876-5432", city: "Bandung", joined: "09 Des 2026", status: "Aktif" },
        { id: "TU-1282", name: "Budi Santoso", email: "budi.santoso@gmail.com", phone: "0821-2345-6789", city: "Surabaya", joined: "08 Des 2026", status: "Menunggu" },
        { id: "TU-1281", name: "Citra Lestari", email: "citra.lestari@gmail.com", phone: "0857-1122-3344", city: "Yogyakarta", joined: "07 Des 2026", status: "Aktif" },
        { id: "TU-1280", name: "Dimas Pratama", email: "dimas.pratama@gmail.com", phone: "0819-5566-7788", city: "Makassar", joined: "06 Des 2026", status: "Nonaktif" },
  ]);
  const filteredUsers = users.filter((user) => `${user.name} ${user.email} ${user.id} ${user.city}`.toLowerCase().includes(search.toLowerCase()) && (status === "Semua status" || user.status === status));
  const toggleStatus = (id) => setUsers((items) => items.map((user) => user.id === id ? { ...user, status: user.status === "Nonaktif" ? "Aktif" : "Nonaktif" } : user));
  useEffect(() => {
    if (!phoneCodeOpen && !genderOpen) return undefined;
    const handleOutsideClick = (event) => {
      if (phoneCodeOpen && !phoneCodeRef.current?.contains(event.target)) {
        setPhoneCodeOpen(false);
        setPhoneCodeSearch("");
      }
      if (genderOpen && !genderRef.current?.contains(event.target)) setGenderOpen(false);
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, [phoneCodeOpen, genderOpen]);
  useEffect(() => {
    if (newUser.country !== "Indonesia") {
      regionRequestRef.current += 1;
      setRegions({ provinces: [], cities: [], districts: [] });
      setRegionError("");
      setRegionLoading("");
      setNewUser((current) => ({ ...current, province: "", city: "", district: "" }));
      return;
    }
    const requestId = regionRequestRef.current + 1;
    regionRequestRef.current = requestId;
    setRegionLoading("provinces");
    fetch(`${ADMIN_REGIONAL_API_BASE}/api/v1/wilayah/provinsi?per_page=100`, { headers: { "x-api-key": ADMIN_REGIONAL_API_KEY } })
      .then((response) => { if (!response.ok) throw new Error("Regional API error"); return response.json(); })
      .then((payload) => { if (requestId === regionRequestRef.current) setRegions((current) => ({ ...current, provinces: adminRegionOptions(payload) })); })
      .catch(() => { if (requestId === regionRequestRef.current) setRegionError("Data wilayah belum dapat dimuat. Silakan coba lagi."); })
      .finally(() => { if (requestId === regionRequestRef.current) setRegionLoading(""); });
  }, [newUser.country]);
  useEffect(() => {
    if (newUser.country !== "Indonesia" || !newUser.province) return;
    const requestId = regionRequestRef.current + 1;
    regionRequestRef.current = requestId;
    setRegionLoading("cities");
    fetch(`${ADMIN_REGIONAL_API_BASE}/api/v1/wilayah/provinsi/${newUser.province}/kota?per_page=100`, { headers: { "x-api-key": ADMIN_REGIONAL_API_KEY } })
      .then((response) => { if (!response.ok) throw new Error("Regional API error"); return response.json(); })
      .then((payload) => { if (requestId === regionRequestRef.current) setRegions((current) => ({ ...current, cities: adminRegionOptions(payload), districts: [] })); })
      .catch(() => { if (requestId === regionRequestRef.current) setRegionError("Data wilayah belum dapat dimuat. Silakan coba lagi."); })
      .finally(() => { if (requestId === regionRequestRef.current) setRegionLoading(""); });
  }, [newUser.country, newUser.province]);
  useEffect(() => {
    if (newUser.country !== "Indonesia" || !newUser.city) return;
    const requestId = regionRequestRef.current + 1;
    regionRequestRef.current = requestId;
    setRegionLoading("districts");
    fetch(`${ADMIN_REGIONAL_API_BASE}/api/v1/wilayah/kota/${newUser.city}/kecamatan?per_page=100`, { headers: { "x-api-key": ADMIN_REGIONAL_API_KEY } })
      .then((response) => { if (!response.ok) throw new Error("Regional API error"); return response.json(); })
      .then((payload) => { if (requestId === regionRequestRef.current) setRegions((current) => ({ ...current, districts: adminRegionOptions(payload) })); })
      .catch(() => { if (requestId === regionRequestRef.current) setRegionError("Data wilayah belum dapat dimuat. Silakan coba lagi."); })
      .finally(() => { if (requestId === regionRequestRef.current) setRegionLoading(""); });
  }, [newUser.country, newUser.province, newUser.city]);
  const titleCaseFields = new Set(["name", "address", "province", "city", "district", "village", "school", "schoolCity"]);
  const toTitleCase = (value) => value.toLocaleLowerCase("id-ID").replace(/(^|[\s'-])([^\s'-])/g, (_, separator, character) => `${separator}${character.toLocaleUpperCase("id-ID")}`);
  const updateNewUser = (event) => {
    const { name, value } = event.target;
    setNewUser((current) => ({ ...current, [name]: titleCaseFields.has(name) ? toTitleCase(value) : value }));
  };
  const updateRegionField = (event) => {
    const { name, value } = event.target;
    const resets = name === "province" ? { city: "", district: "" } : name === "city" ? { district: "" } : {};
    setNewUser((current) => ({ ...current, [name]: value, ...resets }));
    if (name === "province") setRegions((current) => ({ ...current, cities: [], districts: [] }));
    if (name === "city") setRegions((current) => ({ ...current, districts: [] }));
  };
  const validateEmail = (event) => {
    const value = event.target.value.trim();
    setEmailError(value && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value) ? "Format email belum valid. Contoh: nama@email.com" : "");
  };
  const createUser = (event) => {
    event.preventDefault();
    if (!newUser.name.trim() || !newUser.phone.trim() || !newUser.email.trim()) return;
    setUsers((items) => [{ id: `TU-${1285 + items.length}`, ...newUser, name: newUser.name.trim(), status: "Aktif", joined: "Baru saja" }, ...items]);
    setNewUser(emptyNewUser);
    setShowAddUser(false);
  };
  const countryOptions = ["Indonesia", "Turki", "Malaysia", "Singapura", "Brunei", "Thailand", "Filipina", "Vietnam", "Jepang", "Korea Selatan", "China", "India", "Arab Saudi", "Uni Emirat Arab", "Qatar", "Australia", "Selandia Baru", "Amerika Serikat", "Kanada", "Inggris", "Jerman", "Belanda", "Perancis", "Italia", "Spanyol", "Rusia", "Ukraina", "Mesir", "Afrika Selatan", "Lainnya"];
  const formSections = [
    { title: "Data utama", description: "Informasi kontak dan alamat tempat tinggal.", fields: [["name", "Nama Lengkap", "Nama lengkap", "text", true, null, "sm:col-span-2"], ["gender", "Jenis Kelamin", "Pilih jenis kelamin", "gender", true, ["Laki-laki", "Perempuan"]], ["phone", "No. WhatsApp", "81234567890", "phone", true], ["email", "Email", "nama@email.com", "email", true], ["country", "Negara", "Cari negara...", "country", true, countryOptions], ["address", "Alamat Lengkap", "Jalan, nomor rumah, RT/RW", "text", true, null, "sm:col-span-2"], ["province", "Provinsi", "Pilih provinsi", "select", true], ["city", "Kota/Kabupaten", "Pilih kota/kabupaten", "select", true], ["district", "Kecamatan", "Pilih kecamatan", "select", true], ["village", "Kelurahan/Desa", "Masukkan kelurahan/desa", "text", true], ["rt", "RT (opsional)", "Contoh: 001", "text", false], ["rw", "RW (opsional)", "Contoh: 002", "text", false], ["postalCode", "Kode Pos (opsional)", "Contoh: 40123", "text", false]] },
    { title: "Latar belakang pendidikan", description: "Bantu kami memahami rencana studi user.", fields: [["school", "Nama Sekolah/Universitas", "Nama sekolah atau universitas", "text", true, null, "sm:col-span-2"], ["schoolCity", "Kota Sekolah/Universitas", "Contoh: Bandung", "text", true], ["educationStatus", "Status Pendidikan", "Pilih status pendidikan", "select", true, ["Siswa SMA/MA", "Lulusan SMA/MA", "Mahasiswa", "Lulusan S1", "Lainnya"]], ["intake", "Target Intake", "Pilih target intake", "select", true, ["Fall 2026", "Spring 2027", "Fall 2027", "Belum menentukan"]], ["level", "Jenjang", "Pilih jenjang", "select", true, ["S1", "S2", "S3", "Program bahasa"]], ["source", "Tau TurkiUp dari mana?", "Pilih sumber", "select", false, ["Instagram", "TikTok", "Website", "Teman", "YouTube", "Pencarian Google", "Lainnya"]]] },
  ];

  return (
    <main className="mx-auto max-w-[1440px] px-5 py-8 lg:px-8 lg:py-10" data-testid="admin-users-page">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div />
        <button onClick={() => setShowAddUser(true)} className="inline-flex items-center justify-center gap-2 rounded-full bg-navy px-5 py-3 text-[11px] font-bold text-lime" data-testid="admin-add-user"><UserPlus size={15} /> Tambah user</button>
      </div>
      {showAddUser && <div className="fixed inset-0 z-50 grid place-items-center bg-navy/60 p-4" role="dialog" aria-modal="true" aria-label="Tambah user"><form onSubmit={createUser} onWheel={(event) => event.stopPropagation()} onTouchMove={(event) => event.stopPropagation()} data-lenis-prevent className="max-h-[90vh] w-full max-w-4xl touch-pan-y overflow-y-auto overscroll-contain rounded-[28px] bg-white p-5 shadow-2xl scrollbar-none sm:p-8"><div className="flex items-start justify-between gap-4"><div><p className="text-[9px] font-bold uppercase tracking-[0.16em] text-orange">Data pendaftar</p><h2 className="mt-1 font-display text-2xl font-bold">Tambah user baru</h2></div><button type="button" onClick={() => setShowAddUser(false)} className="grid h-9 w-9 place-items-center rounded-full border border-line text-lg" aria-label="Tutup form">×</button></div>{formSections.map((section, index) => <section key={section.title} className={index ? "mt-10 border-t border-line pt-8" : ""}><h2 className="font-display text-2xl font-bold">{section.title}</h2><p className="mt-1 text-sm text-slate2">{section.description}</p><div className="mt-6 grid gap-5 sm:grid-cols-2">{section.fields.map(([name, label, placeholder, type, required, options, span]) => <label key={name} className={`block text-sm font-bold text-navy ${span || ""} ${name === "source" && newUser.source === "Lainnya" ? "sm:col-span-2" : ""}`}><span>{label}</span>{type === "gender" ? <div ref={genderRef} className="relative mt-2"><button type="button" onClick={() => setGenderOpen((open) => !open)} className="mt-0 flex min-h-[50px] w-full items-center justify-between gap-3 rounded-xl border border-line bg-white px-4 py-3 text-left text-sm font-normal text-navy outline-none transition-colors focus:border-navy focus:ring-2 focus:ring-lime"><span className={newUser[name] ? "text-navy" : "text-slate2"}>{newUser[name] || placeholder}</span><ChevronDown size={16} className="text-slate2" /></button>{genderOpen && <div className="absolute left-0 right-0 top-full z-20 mt-1 rounded-xl border border-line bg-white py-1 shadow-xl">{options.map((option) => <button type="button" key={option} onMouseDown={() => { setNewUser((current) => ({ ...current, [name]: option })); setGenderOpen(false); }} className="block w-full px-4 py-2 text-left text-sm font-normal text-navy hover:bg-paper">{option}</button>)}</div>}</div> : type === "phone" ? <div className="mt-2 flex gap-2"><div ref={phoneCodeRef} className="relative w-[112px] shrink-0"><button type="button" onClick={() => setPhoneCodeOpen((open) => !open)} className="flex h-[46px] w-full items-center justify-between rounded-xl border border-line bg-white px-3 text-sm font-normal text-navy outline-none transition-colors focus:border-navy focus:ring-2 focus:ring-lime"><span>{phoneCode}</span><ChevronDown size={15} className="text-slate2" /></button>{phoneCodeOpen && <div className="absolute left-0 top-full z-20 mt-1 w-56 rounded-xl border border-line bg-white p-2 shadow-xl"><div className="relative"><Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate2" /><input value={phoneCodeSearch} onChange={(event) => setPhoneCodeSearch(event.target.value)} onMouseDown={(event) => event.stopPropagation()} autoFocus placeholder="Cari negara..." className="w-full rounded-lg border border-line bg-paper px-3 py-2 pl-9 text-xs font-normal text-navy outline-none focus:border-navy" aria-label="Cari kode negara" /></div><div className="mt-1 max-h-40 overflow-y-auto">{[["+62", "Indonesia"], ["+90", "Turki"], ["+60", "Malaysia"], ["+65", "Singapura"], ["+673", "Brunei"], ["+66", "Thailand"], ["+63", "Filipina"], ["+84", "Vietnam"], ["+81", "Jepang"], ["+82", "Korea Selatan"], ["+86", "China"], ["+91", "India"], ["+966", "Arab Saudi"], ["+971", "Uni Emirat Arab"], ["+974", "Qatar"], ["+61", "Australia"], ["+64", "Selandia Baru"], ["+1", "Amerika Serikat / Kanada"], ["+44", "Inggris"], ["+49", "Jerman"], ["+31", "Belanda"], ["+33", "Perancis"], ["+39", "Italia"], ["+34", "Spanyol"], ["+7", "Rusia"]].filter(([code, label]) => `${code} ${label}`.toLowerCase().includes(phoneCodeSearch.toLowerCase())).map(([code, label]) => <button type="button" key={code} onMouseDown={() => { setPhoneCode(code); setPhoneCodeSearch(""); setPhoneCodeOpen(false); }} className="flex w-full items-center justify-between px-3 py-2 text-left text-sm font-normal text-navy hover:bg-paper"><span>{code}</span><span className="ml-3 truncate text-slate2">{label}</span></button>)}</div></div>}</div><input name={name} value={newUser[name]} onChange={(event) => updateNewUser({ target: { name, value: event.target.value.replace(/\D/g, "") } })} inputMode="numeric" pattern="[0-9]*" type="tel" required={required} className="mt-0 min-w-0 w-full rounded-xl border border-line bg-white px-4 py-3 text-sm font-normal text-navy outline-none focus:border-navy focus:ring-2 focus:ring-lime" placeholder={placeholder} /></div> : type === "country" ? <div className="relative mt-2"><Search size={16} className="pointer-events-none absolute left-4 top-1/2 z-10 -translate-y-1/2 text-slate2" /><input name={name} value={newUser[name]} onChange={updateNewUser} onFocus={() => setCountryOpen(true)} onBlur={() => setTimeout(() => setCountryOpen(false), 150)} required={required} autoComplete="off" role="combobox" aria-label="Pilih negara" className="mt-0 w-full rounded-xl border border-line bg-white px-4 py-3 pl-11 pr-12 text-sm font-normal text-navy outline-none focus:border-navy focus:ring-2 focus:ring-lime" placeholder={placeholder} />{countryOpen && <div className="absolute left-0 right-0 top-full z-20 mt-1 max-h-48 overflow-y-auto rounded-xl border border-line bg-white py-1 shadow-xl">{options.filter((option) => option.toLowerCase().includes(newUser[name].toLowerCase())).map((option) => <button type="button" key={option} onMouseDown={() => { setNewUser((current) => ({ ...current, [name]: option })); setCountryOpen(false); }} className="block w-full px-4 py-2 text-left text-sm font-normal text-navy hover:bg-paper">{option}</button>)}</div>}</div> : type === "select" ? (name === "province" || name === "city" || name === "district" ? (newUser.country === "Indonesia" ? <AdminRegionField label={label} name={name} value={newUser[name]} options={regions[name === "province" ? "provinces" : name === "city" ? "cities" : "districts"]} onChange={updateRegionField} disabled={name === "city" ? !newUser.province : name === "district" ? !newUser.city : false} loading={regionLoading === (name === "province" ? "provinces" : name === "city" ? "cities" : "districts")} /> : <AdminManualRegionField name={name} value={newUser[name]} onChange={updateNewUser} placeholder={`${label} dari ${newUser.country || "negara"}`} required={required} />) : <span className={name === "source" && newUser.source === "Lainnya" ? "grid gap-5 sm:grid-cols-2" : "block"}><AdminSelectField name={name} value={newUser[name]} options={options || []} placeholder={placeholder} onChange={updateNewUser} required={required} />{name === "source" && newUser.source === "Lainnya" && <input name="otherSource" value={newUser.otherSource} onChange={updateNewUser} required placeholder="Tuliskan sumber lainnya" className="mt-2 w-full rounded-xl border border-line bg-white px-4 py-3 text-sm font-normal text-navy outline-none focus:border-navy focus:ring-2 focus:ring-lime sm:mt-0" />}</span>) : <><input name={name} value={newUser[name]} onChange={updateNewUser} onBlur={name === "email" ? validateEmail : undefined} type={type} required={required} pattern={type === "email" ? "^[^\\s@]+@[^\\s@]+\\.[^\\s@]{2,}$" : undefined} title={type === "email" ? "Masukkan alamat email yang valid, contoh: nama@email.com" : undefined} className={`mt-2 w-full rounded-xl border bg-white px-4 py-3 text-sm font-normal text-navy outline-none focus:ring-2 focus:ring-lime ${name === "email" && emailError ? "border-orange focus:border-orange" : "border-line focus:border-navy"}`} placeholder={placeholder} />{name === "email" && emailError && <p className="mt-1 text-xs font-normal text-orange">{emailError}</p>}</> }</label>)}</div></section>)}<div className="mt-6 flex justify-end gap-2"><button type="button" onClick={() => setShowAddUser(false)} className="rounded-full border border-line px-4 py-2.5 text-[10px] font-bold">Batal</button><button type="submit" className="rounded-full bg-navy px-5 py-2.5 text-[10px] font-bold text-lime">Simpan user</button></div></form></div>}
      <section className="grid gap-4 sm:grid-cols-3">
        {[['Total user', '1.284', 'terdaftar'], ['User aktif', '1.176', '+12,8% bulan ini'], ['Pendaftaran aktif', '384', 'dari 1.284 user']].map(([label, value, detail], index) => <article key={label} className="rounded-[22px] border border-line bg-white p-5"><div className="flex items-start justify-between"><p className="text-[11px] text-slate2">{label}</p><span className={`grid h-9 w-9 place-items-center rounded-xl ${index === 1 ? 'bg-lime text-navy' : index === 2 ? 'bg-orange text-white' : 'bg-mint text-navy'}`}><Users size={16} /></span></div><p className="mt-5 font-display text-[27px] font-bold">{value}</p><p className="mt-1 text-[9px] font-bold text-orange">{detail}</p></article>)}
      </section>
      <section className="mt-6 rounded-[24px] border border-line bg-white p-5 sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between"><div><p className="text-[9px] font-bold uppercase tracking-[0.16em] text-orange">Database pengguna</p><h2 className="mt-1 font-display text-[19px] font-bold">Daftar user</h2></div><div className="flex flex-col gap-2 sm:flex-row"><label className="flex items-center gap-2 rounded-full border border-line bg-[#F8F8F3] px-4 py-2.5 sm:w-72"><Search size={15} className="text-slate2" /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Cari nama, email, atau ID..." className="min-w-0 flex-1 bg-transparent text-[10px] outline-none placeholder:text-slate2" aria-label="Cari user" data-testid="user-search" /></label><select value={status} onChange={(event) => setStatus(event.target.value)} className="rounded-full border border-line bg-white px-4 py-2.5 text-[10px] font-bold outline-none" aria-label="Filter status user"><option>Semua status</option><option>Aktif</option><option>Menunggu</option><option>Nonaktif</option></select></div></div>
        <div className="mt-5 overflow-x-auto"><table className="w-full min-w-[720px] text-left"><thead><tr className="border-b border-line text-[9px] uppercase tracking-[0.12em] text-slate2"><th className="pb-3 font-bold">Pengguna</th><th className="pb-3 font-bold">Lokasi</th><th className="pb-3 font-bold">Bergabung</th><th className="pb-3 font-bold">No. WA</th><th className="pb-3 text-right font-bold">Aksi</th></tr></thead><tbody className="divide-y divide-line">{filteredUsers.map((user) => <tr key={user.id} className="text-[10px]"><td className="py-4"><div className="flex items-center gap-3"><span className="grid h-9 w-9 place-items-center rounded-full bg-navy font-bold text-[9px] text-lime">{user.name.split(' ').map((word) => word[0]).slice(0, 2).join('')}</span><div><p className="font-bold text-[11px]">{user.name}</p><p className="mt-0.5 text-[9px] text-slate2">{user.email} · {user.id}</p></div></div></td><td className="py-4 text-slate2">{user.city}</td><td className="py-4 text-slate2">{user.joined}</td><td className="py-4 font-bold text-slate2">{user.phone}</td><td className="py-4 text-right"><div className="flex justify-end gap-1"><button className="inline-flex items-center justify-center rounded-full border border-line p-2 text-navy transition-colors hover:border-navy hover:bg-paper" aria-label={`Lihat profil ${user.name}`}><Users size={13} /></button><button className="inline-flex items-center justify-center rounded-full border border-line p-2 text-navy transition-colors hover:border-navy hover:bg-paper" aria-label={`Reset password ${user.name}`}><ShieldCheck size={13} /></button></div></td></tr>)}</tbody></table>{filteredUsers.length === 0 && <p className="py-10 text-center text-[11px] text-slate2">User tidak ditemukan.</p>}</div>
      </section>
    </main>
  );
}

function ServicesPage() {
  const [services, setServices] = useState([
    { id: 1, name: "Jasa Cap Notaris", price: "Rp 50.000", note: "Cap notaris untuk legalisasi dokumen", features: ["Cap notaris dokumen", "Untuk kebutuhan legalisasi", "Checkout online", "Pembayaran aman"], status: "Aktif" },
    { id: 2, name: "Akun TurkiUp", price: "Gratis", note: "Untuk semua calon mahasiswa Indonesia", features: ["Cari universitas & jurusan", "Bandingkan hingga 4 kampus", "Simpan universitas favorit"], status: "Aktif" },
    { id: 3, name: "Jasa Apostille Reguler", price: "Rp 700.000", note: "Pengurusan apostille reguler dokumen", features: ["Pengurusan apostille reguler", "Untuk dokumen pendaftaran", "Checkout online", "Pembayaran aman"], status: "Aktif" },
  ]);
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [note, setNote] = useState("");
  const [features, setFeatures] = useState("");
  const [status, setStatus] = useState("Aktif");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingServiceId, setEditingServiceId] = useState(null);

  const openEditService = (service) => {
    setEditingServiceId(service.id);
    setName(service.name);
    setPrice(service.price);
    setNote(service.note);
    setFeatures(service.features?.join("\n") || "");
    setStatus(service.status);
    setModalOpen(true);
  };

  const formatPrice = (value) => {
    const digits = value.replace(/\D/g, "");
    return digits ? `Rp ${Number(digits).toLocaleString("id-ID")}` : "";
  };

  const addService = (event) => {
    event.preventDefault();
    if (!name.trim() || !price.trim()) return;
    const serviceData = { name: name.trim(), price: price.trim(), note: note.trim() || "Layanan TurkiUp", features: features.split("\n").map((feature) => feature.trim()).filter(Boolean), status };
    setServices((items) => editingServiceId === null ? [...items, { id: Date.now(), ...serviceData }] : items.map((item) => item.id === editingServiceId ? { ...item, ...serviceData } : item));
    setName("");
    setPrice("");
    setNote("");
    setFeatures("");
    setStatus("Aktif");
    setEditingServiceId(null);
    setModalOpen(false);
  };

  return (
    <main className="mx-auto max-w-[1440px] px-5 py-8 lg:px-8 lg:py-10" data-testid="admin-services-page">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"><div><p className="text-[11px] text-slate2">Kelola layanan dan harga yang tersedia untuk pengguna TurkiUp.</p></div><span className="rounded-full bg-mint px-3 py-2 text-[9px] font-bold text-navy">{services.length} layanan</span></div>
      <section className="rounded-[24px] bg-navy p-5 text-paper sm:p-6" data-testid="admin-services-form"><div className="flex items-center justify-between gap-4"><div><p className="text-[9px] font-bold uppercase tracking-[0.16em] text-lime">Tambah layanan</p><h2 className="mt-1 font-display text-[21px] font-bold">Atur penawaran TurkiUp</h2></div><button type="button" onClick={() => setModalOpen(true)} className="inline-flex shrink-0 items-center justify-center rounded-xl bg-lime px-5 py-3 text-[11px] font-bold text-navy transition-transform hover:-translate-y-0.5" data-testid="service-open-modal">Tambah layanan</button></div></section>
      {modalOpen && <div className="fixed inset-0 z-[60] grid place-items-center bg-navy/60 p-5" role="dialog" aria-modal="true" aria-labelledby="service-modal-title"><div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl bg-white p-6 text-navy shadow-2xl sm:p-7"><div className="flex items-start justify-between gap-4"><div><p className="text-[9px] font-bold uppercase tracking-[0.16em] text-orange">Tambah layanan</p><h2 id="service-modal-title" className="mt-1 font-display text-2xl font-bold">{editingServiceId === null ? "Buat kartu layanan" : "Edit kartu layanan"}</h2></div><button type="button" onClick={() => setModalOpen(false)} className="rounded-full border border-line px-3 py-1 text-lg leading-none text-slate2" aria-label="Tutup popup">×</button></div><form onSubmit={addService} className="mt-6 space-y-4"><input value={name} onChange={(event) => setName(event.target.value)} required placeholder="Nama layanan" className="w-full rounded-xl border border-line bg-[#F8F8F3] px-4 py-3 text-sm outline-none focus:border-navy" aria-label="Nama layanan" data-testid="service-name" /><input value={price} onChange={(event) => setPrice(formatPrice(event.target.value))} required inputMode="numeric" placeholder="Rp 50.000" className="w-full rounded-xl border border-line bg-[#F8F8F3] px-4 py-3 text-sm outline-none focus:border-navy" aria-label="Harga layanan" data-testid="service-price" /><textarea value={note} onChange={(event) => setNote(event.target.value)} placeholder="Deskripsi singkat" className="min-h-24 w-full resize-y rounded-xl border border-line bg-[#F8F8F3] px-4 py-3 text-sm outline-none focus:border-navy" aria-label="Deskripsi layanan" data-testid="service-note" /><textarea value={features} onChange={(event) => setFeatures(event.target.value)} placeholder="Fitur layanan, satu fitur per baris" className="min-h-32 w-full resize-y rounded-xl border border-line bg-[#F8F8F3] px-4 py-3 text-sm outline-none focus:border-navy" aria-label="Fitur layanan" data-testid="service-features" /><div className="flex items-center justify-between rounded-xl border border-line bg-[#F8F8F3] px-4 py-3"><div><span className="block text-sm font-bold">Status layanan</span><span className={`text-[10px] font-bold ${status === "Aktif" ? "text-emerald-600" : "text-slate2"}`}>{status}</span></div><button type="button" onClick={() => setStatus((currentStatus) => currentStatus === "Aktif" ? "Nonaktif" : "Aktif")} className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full p-1 transition-colors ${status === "Aktif" ? "bg-lime" : "bg-slate-300"}`} aria-label={`Status layanan ${status}`} aria-pressed={status === "Aktif"} data-testid="service-status"><span className={`block h-5 w-5 rounded-full bg-navy shadow-sm transition-transform ${status === "Aktif" ? "translate-x-5" : "translate-x-0"}`} /></button></div><div className="flex justify-end gap-2"><button type="button" onClick={() => setModalOpen(false)} className="rounded-full border border-line px-4 py-2 text-xs font-bold text-slate2">Batal</button><button type="submit" className="rounded-full bg-navy px-5 py-2 text-xs font-bold text-lime" data-testid="service-create">Simpan layanan</button></div></form></div></div>}
      <section className="mt-6 rounded-[24px] border border-line bg-white p-5 sm:p-6" data-testid="admin-services-list"><div className="flex items-center justify-between"><div><p className="text-[9px] font-bold uppercase tracking-[0.16em] text-orange">Layanan TurkiUp</p><h2 className="mt-1 font-display text-[17px] font-bold">Daftar layanan</h2></div><Tags size={18} className="text-slate2" /></div><div className="mt-5 overflow-x-auto"><table className="w-full min-w-[680px] text-left"><thead><tr className="border-b border-line text-[7px] font-bold uppercase tracking-[0.14em] text-slate2"><th className="pb-3">Layanan</th><th className="pb-3">Harga</th><th className="pb-3">Deskripsi</th><th className="pb-3">Status</th><th className="pb-3 text-right">Aksi</th></tr></thead><tbody className="divide-y divide-line">{services.map((service) => <tr key={service.id}><td className="py-4 text-[11px] font-bold">{service.name}</td><td className="py-4 text-[11px] font-bold text-navy">{service.price}</td><td className="py-4 text-[10px] text-slate2">{service.note}{service.features?.length > 0 && <span className="mt-1 block text-[9px] text-slate2">{service.features.join(" · ")}</span>}</td><td className="py-4"><span className={`rounded-full px-2.5 py-1 text-[7px] font-bold ${service.status === "Aktif" ? "bg-lime text-navy" : "bg-slate-100 text-slate2"}`}>{service.status}</span></td><td className="py-4 text-right"><button onClick={() => openEditService(service)} className="rounded-full border border-line px-3 py-1.5 text-[9px] font-bold text-slate2 hover:border-navy hover:text-navy" data-testid={`service-edit-${service.id}`}>Edit</button></td></tr>)}</tbody></table></div></section>
    </main>
  );
}

function ProgramsPage({ search, setSearch, level, setLevel }) {
  const [currency, setCurrency] = useState("IDR");
  const currencyConfig = {
    IDR: { symbol: "Rp", locale: "id-ID", rate: 17500 },
    TRY: { symbol: "₺", locale: "tr-TR", rate: 38 },
    USD: { symbol: "$", locale: "en-US", rate: 1.08 },
  };
  const selectedCurrency = currencyConfig[currency] || currencyConfig.IDR;
  const formatTuition = (amount) => `${selectedCurrency.symbol}${Math.round(amount * selectedCurrency.rate).toLocaleString(selectedCurrency.locale)}`;
  const filtered = ADMIN_PROGRAMS.filter((program) =>
    `${program.name} ${program.university} ${program.faculty}`.toLowerCase().includes(search.toLowerCase()) &&
    (level === "Semua" || program.level === level),
  );

  return (
    <main className="mx-auto max-w-[1440px] px-5 py-8 lg:px-8 lg:py-10" data-testid="admin-programs-page">
      <div className="flex justify-end">
        <button className="inline-flex items-center justify-center gap-2 rounded-full bg-navy px-5 py-3 text-[11px] font-bold text-lime transition-transform duration-300 hover:-translate-y-0.5" data-testid="admin-add-program"><GraduationCap size={16} /> Tambah jurusan</button>
      </div>
      <section className="mt-8 rounded-[24px] border border-line bg-white p-5 sm:p-6" data-testid="admin-program-list">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between"><div className="flex items-center gap-2 rounded-full border border-line bg-[#F8F8F3] px-4 py-2.5 md:w-80"><Search size={16} className="text-slate2" /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Cari jurusan..." className="min-w-0 flex-1 bg-transparent text-[11px] outline-none placeholder:text-slate2" data-testid="admin-program-search" /></div><div className="flex flex-wrap gap-2"><div className="flex gap-2">{["Semua", "S1", "S2"].map((option) => <button key={option} onClick={() => setLevel(option)} className={`rounded-full px-4 py-2 text-[9px] font-bold transition-colors duration-300 ${level === option ? "bg-navy text-lime" : "border border-line text-navy hover:border-navy"}`} data-testid={`admin-program-filter-${option.toLowerCase()}`}>{option}</button>)}</div><select value={currency} onChange={(event) => setCurrency(event.target.value)} className="rounded-full border border-line bg-white px-4 py-2 text-[9px] font-bold text-navy outline-none" aria-label="Pilih mata uang" data-testid="admin-program-currency"><option value="IDR">Rupiah (Rp)</option><option value="TRY">Lira (₺)</option><option value="USD">Dollar ($)</option></select></div></div>
        <div className="mt-6 overflow-x-auto"><table className="w-full min-w-[940px] text-left"><thead><tr className="border-b border-line text-[7px] font-bold uppercase tracking-[0.14em] text-slate2"><th className="pb-3">Jurusan</th><th className="pb-3">Universitas</th><th className="pb-3">Fakultas</th><th className="pb-3">Jenjang</th><th className="pb-3">Bahasa</th><th className="pb-3">Biaya / semester</th><th className="pb-3">Status</th><th className="pb-3 text-right">Aksi</th></tr></thead><tbody className="divide-y divide-line">{filtered.map((program) => <tr key={`${program.university}-${program.name}`}><td className="py-4 font-bold">{program.name}</td><td className="py-4 text-[11px] text-slate2">{program.university}</td><td className="py-4 text-[11px] text-slate2">{program.faculty}</td><td className="py-4"><span className="rounded-full bg-mint px-2.5 py-1 text-[7px] font-bold">{program.level}</span></td><td className="py-4 text-[11px] text-slate2">{program.language}</td><td className="py-4 text-[11px] font-bold text-navy">{formatTuition(program.tuitionSemester)}</td><td className="py-4"><span className={`rounded-full px-2.5 py-1 text-[7px] font-bold ${program.status === "Aktif" ? "bg-lime text-navy" : "bg-orange/10 text-orange"}`}>{program.status}</span></td><td className="py-4 text-right"><button className="rounded-full border border-line px-3 py-1.5 text-[9px] font-bold text-slate2 transition-colors duration-300 hover:border-navy hover:text-navy" data-testid={`admin-edit-program-${program.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}>Edit</button></td></tr>)}</tbody></table>{filtered.length === 0 && <p className="py-12 text-center text-[11px] text-slate2">Jurusan tidak ditemukan.</p>}</div>
      </section>
    </main>
  );
}

function SchedulesPage() {
  const [search, setSearch] = useState("");
  const statusStyles = { "Sedang buka": "bg-lime text-navy", "Segera dibuka": "bg-orange text-white", "Jadwal menyusul": "bg-slate-100 text-slate2", Ditutup: "bg-slate-100 text-slate2" };
  const filteredSchedules = ADMIN_SCHEDULES.filter((item) =>
    `${item.university} ${item.city} ${item.intake} ${item.status}`.toLowerCase().includes(search.toLowerCase()),
  );
  const groupedSchedules = filteredSchedules.reduce((groups, item) => {
    const key = `${item.university}-${item.city}`;
    if (!groups[key]) groups[key] = { university: item.university, city: item.city, schedules: [] };
    groups[key].schedules.push(item);
    return groups;
  }, {});

  return (
    <main className="mx-auto max-w-[1440px] px-5 py-8 lg:px-8 lg:py-10" data-testid="admin-schedules-page">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"><div className="flex items-center gap-2 rounded-full border border-line bg-white px-4 py-2.5 sm:w-80"><Search size={15} className="text-slate2" /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Cari jadwal..." className="min-w-0 flex-1 bg-transparent text-[11px] outline-none placeholder:text-slate2" data-testid="admin-schedule-search" /></div><button className="inline-flex items-center justify-center gap-2 rounded-full bg-navy px-5 py-3 text-[11px] font-bold text-lime transition-transform duration-300 hover:-translate-y-0.5" data-testid="admin-add-schedule"><CalendarDays size={16} /> Tambah jadwal</button></div>
      <section className="mt-8 rounded-[24px] border border-line bg-white p-5 sm:p-6" data-testid="admin-schedule-list">
        <div className="space-y-4">{Object.values(groupedSchedules).map((group) => <article key={`${group.university}-${group.city}`} className="overflow-hidden rounded-2xl border border-line" data-testid={`admin-schedule-group-${group.university.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}><div className="flex flex-col gap-2 bg-[#F8F8F3] px-4 py-4 sm:flex-row sm:items-center sm:justify-between"><div><p className="font-bold">{group.university}</p></div><span className="w-fit rounded-full bg-mint px-2.5 py-1 text-[7px] font-bold text-navy">{group.schedules.length} jadwal</span></div><div className="overflow-x-auto"><table className="w-full min-w-[980px] table-fixed text-left"><colgroup><col className="w-[20%]" /><col className="w-[13%]" /><col className="w-[13%]" /><col className="w-[27%]" /><col className="w-[15%]" /><col className="w-[12%]" /></colgroup><thead><tr className="border-b border-line text-[7px] font-bold uppercase tracking-[0.14em] text-slate2"><th className="px-4 pb-3 pt-4">Periode</th><th className="pb-3 pt-4">Tanggal mulai</th><th className="pb-3 pt-4">Tanggal berakhir</th><th className="pb-3 pt-4">Dokumen diterima</th><th className="pb-3 pt-4">Status</th><th className="pb-3 pr-4 pt-4 text-right">Aksi</th></tr></thead><tbody className="divide-y divide-line">{group.schedules.map((item) => <tr key={item.id}><td className="px-4 py-4 font-bold">{item.intake}</td><td className="py-4 text-[11px] text-slate2">{item.startDate}</td><td className="py-4 text-[11px] text-slate2">{item.endDate}</td><td className="py-4 pr-3"><div className="flex max-w-[260px] flex-wrap gap-1.5">{item.documents.map((document) => <span key={document} className="rounded-full border border-line bg-[#F8F8F3] px-2 py-1 text-[7px] font-bold text-slate2">{document}</span>)}</div></td><td className="py-4"><span className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-[7px] font-bold ${statusStyles[item.status]}`}>{item.status}</span></td><td className="py-4 pr-4 text-right"><button className="rounded-full border border-line px-3 py-1.5 text-[9px] font-bold text-slate2 transition-colors duration-300 hover:border-navy hover:text-navy" data-testid={`admin-edit-schedule-${item.id}`}>Edit</button></td></tr>)}</tbody></table></div></article>)}</div>
      </section>
    </main>
  );
}

function UniversitiesPage({ search, setSearch, type, setType }) {
  const filtered = ADMIN_UNIVERSITIES.filter((university) =>
    `${university.name} ${university.city}`.toLowerCase().includes(search.toLowerCase()) &&
    (type === "Semua" || university.type === type),
  );

  return (
    <main className="mx-auto max-w-[1440px] px-5 py-8 lg:px-8 lg:py-10" data-testid="admin-universities-page">
      <div className="flex justify-end">
        <button className="inline-flex items-center justify-center gap-2 rounded-full bg-navy px-5 py-3 text-[11px] font-bold text-lime transition-transform duration-300 hover:-translate-y-0.5" data-testid="admin-add-university"><Building2 size={16} /> Tambah universitas</button>
      </div>
      <section className="mt-8 rounded-[24px] border border-line bg-white p-5 sm:p-6" data-testid="admin-university-list">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between"><div className="flex items-center gap-2 rounded-full border border-line bg-[#F8F8F3] px-4 py-2.5 md:w-80"><Search size={16} className="text-slate2" /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Cari universitas..." className="min-w-0 flex-1 bg-transparent text-[11px] outline-none placeholder:text-slate2" data-testid="admin-university-search" /></div><div className="flex gap-2">{["Semua", "Negeri", "Swasta"].map((option) => <button key={option} onClick={() => setType(option)} className={`rounded-full px-4 py-2 text-[9px] font-bold transition-colors duration-300 ${type === option ? "bg-navy text-lime" : "border border-line text-navy hover:border-navy"}`} data-testid={`admin-university-filter-${option.toLowerCase()}`}>{option}</button>)}</div></div>
        <div className="mt-6 overflow-x-auto"><table className="w-full min-w-[700px] text-left"><thead><tr className="border-b border-line text-[7px] font-bold uppercase tracking-[0.14em] text-slate2"><th className="pb-3">Universitas</th><th className="pb-3">Kota</th><th className="pb-3">Tipe</th><th className="pb-3">Jurusan</th><th className="pb-3">Status</th><th className="pb-3 text-right">Aksi</th></tr></thead><tbody className="divide-y divide-line">{filtered.map((university) => <tr key={university.name} className="group"><td className="py-4"><div className="flex items-center gap-3"><span className="grid h-11 w-11 place-items-center rounded-xl bg-paper p-1"><img src={university.logo} alt={university.name} className="h-full w-full object-contain" /></span><span className="font-bold">{university.name}</span></div></td><td className="py-4 text-[11px] text-slate2">{university.city}</td><td className="py-4 text-[11px] text-slate2">{university.type}</td><td className="py-4 text-[11px] font-bold">{university.programs}</td><td className="py-4"><span className={`rounded-full px-2.5 py-1 text-[7px] font-bold ${university.status === "Aktif" ? "bg-lime text-navy" : "bg-orange/10 text-orange"}`}>{university.status}</span></td><td className="py-4 text-right"><button className="rounded-full border border-line px-3 py-1.5 text-[9px] font-bold text-slate2 transition-colors duration-300 hover:border-navy hover:text-navy" data-testid={`admin-edit-university-${university.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}>Edit</button></td></tr>)} </tbody></table>{filtered.length === 0 && <p className="py-12 text-center text-[11px] text-slate2">Universitas tidak ditemukan.</p>}</div>
      </section>
    </main>
  );
}

function FinancePage() {
  const transactions = [
    { id: "TRX-2026-001", description: "Pembayaran Akun TurkiUp", type: "Pendapatan", amount: "Rp 1.250.000", date: "09 Des 2026", status: "Berhasil" },
    { id: "TRX-2026-002", description: "Jasa Apostille Reguler", type: "Pendapatan", amount: "Rp 850.000", date: "08 Des 2026", status: "Berhasil" },
    { id: "TRX-2026-003", description: "Biaya operasional platform", type: "Pengeluaran", amount: "Rp 420.000", date: "07 Des 2026", status: "Diproses" },
  ];

  return (
    <main className="mx-auto max-w-[1440px] px-5 py-8 lg:px-8 lg:py-10" data-testid="admin-finance-page">
      <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between"><div><p className="text-[11px] text-slate2">Ringkasan pemasukan dan pengeluaran platform.</p><h2 className="mt-1 font-display text-2xl font-bold">Finance overview</h2></div><button className="inline-flex items-center justify-center gap-2 self-start rounded-full bg-navy px-5 py-3 text-[11px] font-bold text-lime"><Download size={15} /> Export laporan</button></div>
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[['Pendapatan bulan ini', 'Rp 18.450.000', '+18,4%', 'bg-lime'], ['Pengeluaran bulan ini', 'Rp 6.240.000', '-4,2%', 'bg-orange'], ['Saldo berjalan', 'Rp 42.680.000', '+12,8%', 'bg-mint'], ['Invoice belum lunas', '12', 'Perlu ditindaklanjuti', 'bg-paper']].map(([label, value, change, tone]) => <article key={label} className="rounded-[22px] border border-line bg-white p-5"><div className="flex items-start justify-between gap-3"><p className="max-w-[150px] text-[11px] text-slate2">{label}</p><span className={`grid h-9 w-9 place-items-center rounded-xl ${tone}`}><WalletCards size={16} /></span></div><p className="mt-6 font-display text-[23px] font-bold tracking-tight">{value}</p><p className="mt-1 text-[9px] font-bold text-orange">{change}</p></article>)}
      </section>
      <section className="mt-6 rounded-[24px] border border-line bg-white p-5 sm:p-6"><div className="flex items-center justify-between"><div><p className="text-[9px] font-bold uppercase tracking-[0.16em] text-orange">Aktivitas keuangan</p><h2 className="mt-1 font-display text-[17px] font-bold">Transaksi terbaru</h2></div><button className="text-[9px] font-bold text-orange">Lihat semua</button></div><div className="mt-5 overflow-x-auto"><table className="w-full min-w-[700px] text-left"><thead><tr className="border-b border-line text-[7px] font-bold uppercase tracking-[0.14em] text-slate2"><th className="pb-3">Transaksi</th><th className="pb-3">Tipe</th><th className="pb-3">Nominal</th><th className="pb-3">Tanggal</th><th className="pb-3">Status</th></tr></thead><tbody className="divide-y divide-line">{transactions.map((transaction) => <tr key={transaction.id}><td className="py-4"><p className="text-[11px] font-bold">{transaction.description}</p><p className="mt-1 text-[9px] text-slate2">{transaction.id}</p></td><td className="py-4 text-[10px] text-slate2">{transaction.type}</td><td className="py-4 text-[11px] font-bold">{transaction.amount}</td><td className="py-4 text-[10px] text-slate2">{transaction.date}</td><td className="py-4"><span className={`rounded-full px-2.5 py-1 text-[7px] font-bold ${transaction.status === "Berhasil" ? "bg-lime text-navy" : "bg-orange/10 text-orange"}`}>{transaction.status}</span></td></tr>)}</tbody></table></div></section>
    </main>
  );
}

function InvoicePage() {
  const [search, setSearch] = useState("");
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [previewInvoice, setPreviewInvoice] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [paymentForm, setPaymentForm] = useState({ amount: "", date: new Date().toISOString().slice(0, 10) });
  const [invoices, setInvoices] = useState([
    { id: "INV-2026-001", customer: "Ahmad Fauzan", service: "Akun TurkiUp", items: [{ detail: "Akun TurkiUp", quantity: "1", price: "Rp 1.250.000", discount: "", total: 1250000 }], amount: "Rp 1.250.000", createdAt: "09 Des 2026", due: "12 Des 2026", status: "Lunas" },
    { id: "INV-2026-002", customer: "Siti Rahma", service: "Jasa Apostille Reguler", items: [{ detail: "Jasa Apostille Reguler", quantity: "1", price: "Rp 850.000", discount: "", total: 850000 }], amount: "Rp 850.000", createdAt: "09 Des 2026", due: "15 Des 2026", status: "Belum lunas" },
    { id: "INV-2026-003", customer: "Budi Santoso", service: "Cap Notaris", items: [{ detail: "Cap Notaris", quantity: "1", price: "Rp 50.000", discount: "", total: 50000 }], amount: "Rp 50.000", createdAt: "09 Des 2026", due: "18 Des 2026", status: "Menunggu" },
  ]);
  const [form, setForm] = useState({ customer: "", customCustomer: "", notes: "", due: "", dp: "", discount: "" });
  const [items, setItems] = useState([{ detail: "", quantity: "1", price: "", discount: "" }]);
  const [customerFocused, setCustomerFocused] = useState(false);
  const registeredCustomers = ["Ahmad Fauzan", "Siti Rahma", "Budi Santoso"];
  const customerQuery = form.customer === "__custom" ? form.customCustomer : form.customer;
  const customerSuggestions = registeredCustomers.filter((customer) => customer.toLowerCase().includes(customerQuery.toLowerCase()));
  const parseMoney = (value) => Number(String(value).replace(/[^0-9]/g, "")) || 0;
  const formatMoney = (value) => `Rp ${Number(value || 0).toLocaleString("id-ID")}`;
  const formatMoneyInput = (value) => { const digits = String(value).replace(/\D/g, ""); return digits ? `Rp ${Number(digits).toLocaleString("id-ID")}` : ""; };
  const sanitizeDiscountInput = (value) => { const raw = String(value); const digits = raw.replace(/\D/g, ""); return raw.includes("%") ? (digits ? `${digits}%` : "") : formatMoneyInput(digits); };
  const discountValue = (value, base) => String(value).trim().endsWith("%") ? Math.round(base * Math.min(100, parseMoney(value)) / 100) : parseMoney(value);
  const itemTotal = (item) => Math.max(0, (Number(item.quantity) || 0) * parseMoney(item.price) - discountValue(item.discount, (Number(item.quantity) || 0) * parseMoney(item.price)));
  const subtotal = items.reduce((sum, item) => sum + itemTotal(item), 0);
  const total = Math.max(0, subtotal - parseMoney(form.dp) - discountValue(form.discount, subtotal));
  const updateItem = (index, field, value) => setItems((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, [field]: value } : item));
  const resetForm = () => { setForm({ customer: "", customCustomer: "", notes: "", due: "", dp: "", discount: "" }); setItems([{ detail: "", quantity: "1", price: "", discount: "" }]); setShowCreateForm(false); };
  const openInvoiceDetail = (invoice) => { setSelectedInvoice(invoice); setPaymentForm({ amount: "", date: new Date().toISOString().slice(0, 10) }); };
  const savePayment = (event) => { event.preventDefault(); if (!selectedInvoice || !parseMoney(paymentForm.amount)) return; const payment = { amount: parseMoney(paymentForm.amount), date: paymentForm.date }; const payments = [...(selectedInvoice.payments || []), payment]; const paidTotal = payments.reduce((sum, entry) => sum + parseMoney(entry.amount), 0); const status = paidTotal >= parseMoney(selectedInvoice.amount) ? "Lunas" : "Belum lunas"; setInvoices((current) => current.map((invoice) => invoice.id === selectedInvoice.id ? { ...invoice, status, payments } : invoice)); setSelectedInvoice((invoice) => invoice ? { ...invoice, status, payments } : invoice); setPaymentForm({ amount: "", date: new Date().toISOString().slice(0, 10) }); };
  const filtered = invoices.filter((invoice) => `${invoice.id} ${invoice.customer} ${invoice.service}`.toLowerCase().includes(search.toLowerCase()));

  const buildInvoicePdf = async (invoice) => {
    const doc = new jsPDF();
    const verificationUrl = `${window.location.origin}/invoice/${invoice.id}`;
    try {
      const response = await fetch(`https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(verificationUrl)}`);
      const blob = await response.blob();
      const qrData = await new Promise((resolve, reject) => { const reader = new FileReader(); reader.onloadend = () => resolve(reader.result); reader.onerror = reject; reader.readAsDataURL(blob); });
      doc.addImage(qrData, "PNG", 145, 125, 42, 42);
      doc.link(145, 125, 42, 42, { url: verificationUrl });
    } catch (error) {
      console.warn("QR invoice tidak dapat dibuat", error);
    }
    doc.setFontSize(20);
    doc.setTextColor(11, 13, 26);
    doc.text("TurkiUp", 20, 24);
    doc.setFontSize(16);
    doc.text(`Invoice ${invoice.id}`, 20, 40);
    doc.setFontSize(11);
    doc.text(`Pelanggan: ${invoice.customer}`, 20, 58);
    doc.text(`Layanan: ${invoice.service}`, 20, 68);
    doc.text(`Nominal: ${invoice.amount}`, 20, 78);
    doc.text(`Jatuh tempo: ${invoice.due}`, 20, 88);
    doc.text(`Status: ${invoice.status}`, 20, 98);
    doc.setDrawColor(226, 232, 240);
    doc.line(20, 108, 190, 108);
    doc.setFontSize(13);
    doc.text(`Total: ${invoice.amount}`, 20, 122);
    doc.setFontSize(9);
    doc.setTextColor(100, 116, 139);
    doc.text("Scan QR code untuk membuka detail invoice resmi TurkiUp.", 20, 142);
    doc.setFontSize(8);
    doc.text(verificationUrl, 20, 153);
    return doc;
  };

  const downloadInvoicePdf = async (invoice) => {
      const invoiceElement = document.querySelector(".invoice-preview-scroll article");
      if (!invoiceElement) {
        const doc = await buildInvoicePdf(invoice);
        doc.save(`${invoice.id}.pdf`);
        return;
      }
      await document.fonts?.ready;
            const logoDataUrl = await fetch("/logo.svg").then((response) => response.blob()).then((blob) => new Promise((resolve, reject) => { const reader = new FileReader(); reader.onloadend = () => resolve(reader.result); reader.onerror = reject; reader.readAsDataURL(blob); })).catch(() => "");
            const canvas = await html2canvas(invoiceElement, { scale: 2, useCORS: true, backgroundColor: "#ffffff", onclone: (clonedDocument) => { if (!logoDataUrl) return; clonedDocument.querySelectorAll('img[src="/logo.svg"]').forEach((image) => { image.src = logoDataUrl; }); } });
      const doc = new jsPDF({ unit: "mm", format: "a4", orientation: "portrait" });
      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();
      const margin = 10;
      const imageWidth = pageWidth - margin * 2;
      const imageHeight = canvas.height * imageWidth / canvas.width;
      const imageData = canvas.toDataURL("image/png");
      if (imageHeight <= pageHeight - margin * 2) {
        doc.addImage(imageData, "PNG", margin, margin, imageWidth, imageHeight);
      } else {
        const pageImageHeight = pageHeight - margin * 2;
        let offset = 0;
        while (offset < imageHeight) {
          if (offset > 0) doc.addPage();
          doc.addImage(imageData, "PNG", margin, margin - offset, imageWidth, imageHeight);
          offset += pageImageHeight;
        }
      }
    doc.save(`${invoice.id}.pdf`);
  };
  const previewInvoicePdf = async (invoice) => {
    const doc = await buildInvoicePdf(invoice);
    const pdfUrl = doc.output("bloburl");
    setPreviewInvoice(invoice);
    setPreviewUrl(pdfUrl);
  };

  const createInvoice = (event) => {
    event.preventDefault();
    const customer = form.customer === "__custom" ? form.customCustomer.trim() : form.customer.trim();
    if (!customer || items.some((item) => !item.detail.trim() || !parseMoney(item.price))) return;
    const invoice = { id: `INV-2026-${String(invoices.length + 1).padStart(3, "0")}`, customer, service: items[0].detail.trim(), items: items.map((item) => ({ ...item, total: itemTotal(item) })), notes: form.notes.trim(), subtotal, discount: form.discount, dp: form.dp, amount: formatMoney(total), createdAt: new Date().toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" }), due: form.due || "Belum ditentukan", status: "Menunggu", payments: [] };
    setInvoices((current) => [invoice, ...current]);
    downloadInvoicePdf(invoice);
    resetForm();
  };

  return (
    <main className="mx-auto max-w-[1440px] px-5 py-8 lg:px-8 lg:py-10" data-testid="admin-invoice-page"><div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between"><div><p className="text-[11px] text-slate2">Kelola tagihan dan status pembayaran pelanggan.</p><h2 className="mt-1 font-display text-2xl font-bold">Invoice</h2></div><button onClick={() => setShowCreateForm(true)} className="inline-flex items-center justify-center gap-2 self-start rounded-full bg-lime px-5 py-3 text-[11px] font-bold text-navy" data-testid="admin-create-invoice"><FileText size={15} /> Buat invoice</button></div><section className="rounded-[24px] border border-line bg-white p-5 sm:p-6"><div className="flex items-center gap-2 rounded-full border border-line bg-[#F8F8F3] px-4 py-2.5 md:w-80"><Search size={16} className="text-slate2" /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Cari invoice..." className="min-w-0 flex-1 bg-transparent text-[11px] outline-none placeholder:text-slate2" data-testid="admin-invoice-search" /></div><div className="mt-6 overflow-x-auto"><table className="w-full min-w-[760px] text-left"><thead><tr className="border-b border-line text-[7px] font-bold uppercase tracking-[0.14em] text-slate2"><th className="pb-3">Invoice</th><th className="pb-3">Pelanggan</th><th className="pb-3">Layanan</th><th className="pb-3">Nominal</th><th className="pb-3">Jatuh tempo</th><th className="pb-3">Status</th><th className="pb-3 text-right">Aksi</th></tr></thead><tbody className="divide-y divide-line">{filtered.map((invoice) => <tr key={invoice.id}><td className="py-4 text-[11px] font-bold">{invoice.id}</td><td className="py-4 text-[10px]">{invoice.customer}</td><td className="py-4 text-[10px] text-slate2">{invoice.items && invoice.items.length > 1 ? `${invoice.items.length} layanan` : invoice.service}</td><td className="py-4 text-[11px] font-bold">{invoice.amount}</td><td className="py-4 text-[10px] text-slate2">{invoice.due}</td><td className="py-4"><span className={`rounded-full px-2.5 py-1 text-[7px] font-bold ${invoice.status === "Lunas" ? "bg-lime text-navy" : "bg-orange/10 text-orange"}`}>{invoice.status}</span></td><td className="py-4 text-right"><div className="flex justify-end gap-2"><button type="button" onClick={() => openInvoiceDetail(invoice)} className="rounded-full border border-line px-3 py-1.5 text-[9px] font-bold text-slate2 transition-colors hover:border-navy hover:bg-navy hover:text-lime" data-testid={`admin-invoice-detail-${invoice.id}`}>Lihat</button><button type="button" onClick={() => previewInvoicePdf(invoice)} className="rounded-full bg-navy px-3 py-1.5 text-[9px] font-bold text-lime transition-transform hover:-translate-y-0.5" data-testid={`admin-invoice-download-${invoice.id}`}>Download</button></div></td></tr>)}</tbody></table>{filtered.length === 0 && <p className="py-12 text-center text-[11px] text-slate2">Invoice tidak ditemukan.</p>}    </div></section>{previewInvoice && <div className="fixed inset-0 z-50 grid place-items-center bg-navy/50 p-4"><div className="flex max-h-[92vh] w-full max-w-4xl flex-col rounded-3xl bg-white p-5 text-navy shadow-2xl sm:p-6"><div className="flex items-center justify-between gap-4"><div><p className="text-[9px] font-bold uppercase tracking-[0.16em] text-orange">Preview PDF</p><h3 className="mt-1 font-display text-lg font-bold">{previewInvoice.id}</h3></div><button type="button" onClick={() => { URL.revokeObjectURL(previewUrl); setPreviewUrl(""); setPreviewInvoice(null); }} className="grid h-9 w-9 place-items-center rounded-full border border-line" aria-label="Tutup preview PDF"><X size={16} /></button></div><div className="invoice-preview-scroll mt-5 min-h-0 flex-1 overflow-y-auto rounded-2xl border border-line bg-[#F8F8F3] p-4 sm:p-7"><article className="mx-auto max-w-2xl bg-white p-6 shadow-sm sm:p-10"><div className="flex items-start justify-between gap-6 border-b-2 border-navy pb-6"><div className="rounded-xl bg-navy px-3 py-2"><img src="/logo.svg" alt="TurkiUp - Teman Kuliah Turki" className="h-12 w-auto" /></div><div className="text-right"><p className="text-[9px] font-bold uppercase tracking-[0.16em] text-orange">Invoice</p><p className="mt-1 text-sm font-bold">{previewInvoice.id}</p><div className="mt-2 space-y-1 text-[10px] text-slate2"><p>Dibuat: {previewInvoice.createdAt || "-"}</p><p>Jatuh tempo: {previewInvoice.due || "-"}</p></div></div></div><div className="mt-7 grid gap-5 text-[11px] sm:grid-cols-2"><div><p className="text-[9px] font-bold uppercase tracking-[0.14em] text-slate2">Ditagihkan kepada</p><p className="mt-2 font-bold">{previewInvoice.customer}</p></div><div className="text-right"><p className="text-[9px] font-bold uppercase tracking-[0.14em] text-slate2">Status pembayaran</p><span className="mt-2 inline-flex min-w-[74px] justify-center rounded-full bg-lime px-3 py-1 text-[9px] font-bold leading-none text-navy">{previewInvoice.status}</span></div></div><div className="mt-7 overflow-hidden rounded-xl border border-line"><div className="grid grid-cols-[1fr_auto_auto] gap-4 bg-navy px-4 py-3 text-[9px] font-bold text-paper"><span>Detail item</span><span>Jumlah</span><span>Total</span></div><div className="grid grid-cols-[1fr_auto_auto] gap-4 px-4 py-4 text-[11px]"><span className="font-bold">{previewInvoice.service}</span><span>1</span><span className="font-bold">{previewInvoice.amount}</span></div></div><div className="mt-7 flex flex-col items-end gap-5 border-t border-line pt-5 sm:flex-row sm:items-start sm:justify-end"><div className="w-full max-w-xs space-y-2 text-right text-[11px]"><div className="flex justify-between"><span className="text-slate2">Subtotal</span><strong>{previewInvoice.amount}</strong></div><div className="flex justify-between border-t border-line pt-3 text-base font-bold"><span>Total</span><span>{previewInvoice.amount}</span></div></div></div><div className="mt-7 border-t border-line pt-6"><div className="mb-4 text-[10px] leading-relaxed text-slate2"><p>Terima kasih sudah mempercayakan kebutuhan Anda kepada TurkiUp.</p><p>Semoga layanan kami memuaskan. Kami tunggu kolaborasi berikutnya bersama Anda.</p></div><div className="flex flex-col gap-4 sm:flex-row sm:items-stretch"><div className="flex-1 rounded-2xl border border-line bg-[#F8F8F3] p-4"><p className="text-[9px] font-bold uppercase tracking-[0.14em] text-orange">Pembayaran ke rekening</p><div className="mt-3 flex items-center gap-3"><div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-[#E30613] text-white"><span className="text-[10px] font-black leading-none tracking-[-0.08em]">SMBC</span></div><div className="text-[10px]"><p className="font-bold text-navy">Bank SMBC Indonesia</p><p className="mt-1 text-slate2">Nomor rekening: <strong className="text-navy">111111111</strong></p><p className="mt-1 text-slate2">A/N: <strong className="text-navy">M GALIH RAKASIWI</strong></p></div></div></div><div className="flex shrink-0 flex-col items-center justify-center rounded-2xl border border-line bg-white p-3"><p className="text-[8px] font-bold uppercase tracking-[0.12em] text-slate2">Scan invoice</p><div className="relative mt-2 h-24 w-24"><img src={`https://api.qrserver.com/v1/create-qr-code/?size=120x120&data=${encodeURIComponent(`${window.location.origin}/invoice/${previewInvoice.id}`)}`} alt="QR invoice" className="h-24 w-24 rounded-lg border border-line bg-white p-1" /><span className="absolute left-1/2 top-1/2 grid h-7 w-7 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-md border-2 border-white bg-navy p-1 shadow-sm"><img src="/favicon.svg" alt="TurkiUp" className="h-full w-full rounded-sm" /></span></div></div></div></div></article></div><div className="mt-4 flex justify-end gap-2"><button type="button" onClick={() => { URL.revokeObjectURL(previewUrl); setPreviewUrl(""); setPreviewInvoice(null); }} className="rounded-xl border border-line px-4 py-3 text-[10px] font-bold">Tutup</button><button type="button" onClick={() => downloadInvoicePdf(previewInvoice)} className="rounded-xl bg-navy px-5 py-3 text-[10px] font-bold text-lime">Download PDF</button></div></div></div>}{selectedInvoice && <div className="fixed inset-0 z-50 grid place-items-center bg-navy/50 p-4"><div onWheel={(event) => { event.currentTarget.scrollTop += event.deltaY; }} className="invoice-detail-modal max-h-[92vh] w-full max-w-3xl overflow-y-auto overscroll-contain rounded-3xl bg-white p-6 text-navy shadow-2xl sm:p-8"><div className="sticky top-[-24px] z-20 -mx-6 -mt-6 flex items-start justify-between gap-4 border-b border-line bg-white px-6 pb-4 pt-6 shadow-[0_8px_16px_-16px_rgba(11,13,26,0.55)] isolate sm:top-[-32px] sm:-mx-8 sm:-mt-8 sm:px-8 sm:pt-8"><div><p className="text-[9px] font-bold uppercase tracking-[0.16em] text-orange">Detail invoice</p><div className="mt-1 flex items-center gap-3"><h3 className="font-display text-xl font-bold">{selectedInvoice.id}</h3><span className={`rounded-full px-2.5 py-1 text-[8px] font-bold ${selectedInvoice.status === "Lunas" ? "bg-lime text-navy" : "bg-orange/10 text-orange"}`}>{selectedInvoice.status}</span></div></div><button type="button" onClick={() => setSelectedInvoice(null)} className="grid h-9 w-9 place-items-center rounded-full border border-line" aria-label="Tutup detail invoice"><X size={16} /></button></div><div className="mt-6 rounded-2xl border border-line p-4 text-[11px]"><p className="text-[9px] font-bold uppercase tracking-[0.14em] text-orange">Informasi invoice</p><div className="mt-4 space-y-3 rounded-xl bg-[#F8F8F3] p-3 sm:p-4"><div className="grid gap-3 sm:grid-cols-2"><div className="rounded-lg border border-line bg-white px-3 py-2.5"><span className="block text-[9px] font-bold uppercase tracking-[0.1em] text-slate2">Nama pelanggan</span><strong className="mt-1 block text-[11px]">{selectedInvoice.customer}</strong></div><div className="rounded-lg border border-line bg-white px-3 py-2.5"><span className="block text-[9px] font-bold uppercase tracking-[0.1em] text-slate2">Tanggal jatuh tempo</span><strong className="mt-1 block text-[11px]">{selectedInvoice.due}</strong></div></div><div className="rounded-lg border border-line bg-white px-3 py-2.5"><span className="block text-[9px] font-bold uppercase tracking-[0.1em] text-slate2">Catatan pelanggan</span><span className="mt-1 block text-[10px] leading-relaxed text-slate2">{selectedInvoice.notes || "Tidak ada catatan"}</span></div><div className="overflow-x-auto rounded-lg border border-line bg-white"><div className="min-w-[520px]"><div className="grid grid-cols-[minmax(0,1fr)_52px_84px_74px_92px] gap-3 bg-navy px-3 py-2 text-[8px] font-bold text-paper"><span>Detail item</span><span>Jumlah</span><span>Harga</span><span>Diskon</span><span>Total</span></div>{(selectedInvoice.items || [{ detail: selectedInvoice.service, quantity: "1", price: selectedInvoice.amount, discount: "", total: parseMoney(selectedInvoice.amount) }]).map((item, index) => <div key={`${selectedInvoice.id}-item-${index}`} className="grid grid-cols-[minmax(0,1fr)_52px_84px_74px_92px] gap-3 border-t border-line px-3 py-3 text-[10px]"><span className="font-bold">{item.detail}</span><span>{item.quantity}</span><span>{item.price || "-"}</span><span>{item.discount || "-"}</span><strong>{formatMoney(item.total)}</strong></div>)}</div></div><div className="mt-4 ml-auto max-w-sm space-y-2 rounded-lg border border-line bg-white p-4"><div className="flex justify-between"><span className="text-slate2">Sub Total</span><strong>{formatMoney(selectedInvoice.subtotal || parseMoney(selectedInvoice.amount))}</strong></div><div className="flex justify-between"><span className="text-slate2">Diskon</span><span>{selectedInvoice.discount || "-"}</span></div><div className="flex justify-between"><span className="text-slate2">DP</span><span>{selectedInvoice.dp || "Rp 0"}</span></div><div className="flex justify-between border-t border-line pt-3 text-base font-bold"><span>Total</span><span>{selectedInvoice.amount}</span></div></div></div></div>{selectedInvoice.status !== "Lunas" && <form onSubmit={savePayment} className="mt-5 rounded-2xl border border-line p-4"><p className="text-[9px] font-bold uppercase tracking-[0.14em] text-orange">Pembayaran</p>{selectedInvoice.payments && selectedInvoice.payments.length > 0 && <div className="mt-3 space-y-2 rounded-xl bg-[#F8F8F3] p-3">{selectedInvoice.payments.map((payment, index) => <div key={`${selectedInvoice.id}-payment-${index}`} className="flex justify-between gap-4 text-[10px]"><span className="text-slate2">Pembayaran {index + 1} · {payment.date}</span><strong>{formatMoney(payment.amount)}</strong></div>)}</div>}<div className="mt-3 grid gap-3 sm:grid-cols-2"><label className="text-[10px] font-bold">Jumlah pembayaran<input inputMode="numeric" value={formatMoneyInput(paymentForm.amount)} onChange={(event) => setPaymentForm({ ...paymentForm, amount: formatMoneyInput(event.target.value) })} className="mt-2 w-full rounded-xl border border-line bg-[#F8F8F3] px-3 py-2 text-[11px] font-normal outline-none focus:border-navy" placeholder="Rp 0" /></label><label className="text-[10px] font-bold">Tanggal pembayaran<input type="date" value={paymentForm.date} onChange={(event) => setPaymentForm({ ...paymentForm, date: event.target.value })} className="mt-2 w-full rounded-xl border border-line bg-[#F8F8F3] px-3 py-2 text-[11px] font-normal outline-none focus:border-navy" /></label><p className="rounded-xl bg-[#F8F8F3] px-3 py-2 text-[10px] text-slate2 sm:col-span-2">Status otomatis: pembayaran akan menjadi <strong className="text-navy">Lunas</strong> jika total pembayaran sudah sesuai nominal invoice.</p></div><button type="submit" className="mt-4 rounded-xl bg-lime px-4 py-2.5 text-[10px] font-bold text-navy">Simpan pembayaran</button></form>}<div className="mt-6 flex justify-end"><button type="button" onClick={() => setSelectedInvoice(null)} className="rounded-xl bg-navy px-5 py-3 text-[10px] font-bold text-lime">Tutup</button></div></div></div>}{showCreateForm && <div className="fixed inset-0 z-50 grid place-items-center bg-navy/50 p-4"><form onSubmit={createInvoice} onWheel={(event) => { event.currentTarget.scrollTop += event.deltaY; }} className="invoice-modal-scroll max-h-[92vh] w-full max-w-3xl overflow-y-auto overscroll-contain rounded-3xl bg-white p-6 text-navy shadow-2xl sm:p-7"><div className="flex items-start justify-between gap-4"><div><p className="text-[9px] font-bold uppercase tracking-[0.16em] text-orange">Finance</p><h3 className="mt-1 font-display text-xl font-bold">Buat invoice baru</h3></div><button type="button" onClick={resetForm} className="grid h-9 w-9 place-items-center rounded-full border border-line" aria-label="Tutup form invoice"><X size={16} /></button></div><div className="mt-6 grid gap-4 sm:grid-cols-2"><label className="relative text-[10px] font-bold">Nama pelanggan<input value={customerQuery} onFocus={() => setCustomerFocused(true)} onBlur={() => setTimeout(() => setCustomerFocused(false), 150)} onChange={(event) => { const value = event.target.value; const match = registeredCustomers.find((customer) => customer.toLowerCase() === value.toLowerCase()); setForm({ ...form, customer: match || "__custom", customCustomer: match ? "" : value }); }} className="mt-2 w-full rounded-xl border border-line bg-[#F8F8F3] px-4 py-3 text-sm font-normal outline-none transition-colors focus:border-navy" placeholder="Ketik nama pelanggan" required />{customerFocused && customerQuery && customerSuggestions.length > 0 && <div className="absolute left-0 right-0 top-[calc(100%+4px)] z-20 overflow-hidden rounded-xl border border-line bg-white shadow-lg">{customerSuggestions.map((customer) => <button type="button" key={customer} onMouseDown={() => { setForm({ ...form, customer, customCustomer: "" }); setCustomerFocused(false); }} className="flex w-full items-center px-4 py-3 text-left text-[11px] font-normal transition-colors hover:bg-[#F7FEE7]">{customer}</button>)}</div>}{customerFocused && customerQuery && customerSuggestions.length === 0 && <p className="absolute left-0 right-0 top-[calc(100%+4px)] z-20 rounded-xl border border-line bg-white p-4 text-[10px] font-normal text-slate2 shadow-lg">Pelanggan belum terdaftar. Nama manual akan digunakan.</p>}<span className="mt-1 block text-[9px] font-normal text-slate2">Pilih saran pelanggan atau ketik nama baru.</span></label><label className="text-[10px] font-bold">Tanggal jatuh tempo <span className="font-normal text-slate2">(opsional)</span><input type="date" value={form.due} onChange={(event) => setForm({ ...form, due: event.target.value })} className="mt-2 w-full rounded-xl border border-line bg-[#F8F8F3] px-4 py-3 text-sm font-normal outline-none focus:border-navy" /></label><label className="text-[10px] font-bold sm:col-span-2">Catatan pelanggan <span className="font-normal text-slate2">(opsional)</span><textarea value={form.notes} onChange={(event) => setForm({ ...form, notes: event.target.value })} rows="2" className="mt-2 w-full resize-none rounded-xl border border-line bg-[#F8F8F3] px-4 py-3 text-sm font-normal outline-none focus:border-navy" placeholder="Tambahkan catatan untuk invoice ini" /></label></div><div className="mt-6 rounded-2xl border border-line p-4"><div className="flex items-center justify-between gap-3"><div><p className="text-[9px] font-bold uppercase tracking-[0.14em] text-orange">Item invoice</p><h4 className="mt-1 text-sm font-bold">Tabel item yang dibeli</h4></div><button type="button" onClick={() => setItems((current) => [...current, { detail: "", quantity: "1", price: "", discount: "" }])} className="rounded-full bg-navy px-3 py-2 text-[9px] font-bold text-lime">+ Tambah item</button></div><div className="mt-4 space-y-3">{items.map((item, index) => <div key={index} className="grid gap-3 rounded-xl bg-[#F8F8F3] p-3 sm:grid-cols-[minmax(0,1.8fr)_80px_minmax(0,1fr)_minmax(0,1fr)_auto]"><label className="text-[9px] font-bold">Detail item<input value={item.detail} onChange={(event) => updateItem(index, "detail", event.target.value)} className="mt-1 w-full rounded-lg border border-line bg-white px-3 py-2 text-[11px] font-normal outline-none focus:border-navy" placeholder="Jasa Apostille Dokumen" required /></label><label className="text-[9px] font-bold">Jumlah<input type="number" min="1" value={item.quantity} onChange={(event) => updateItem(index, "quantity", event.target.value)} className="mt-1 w-full rounded-lg border border-line bg-white px-3 py-2 text-[11px] font-normal outline-none focus:border-navy" required /></label><label className="text-[9px] font-bold">Harga<input inputMode="numeric" value={formatMoneyInput(item.price)} onChange={(event) => updateItem(index, "price", formatMoneyInput(event.target.value))} className="mt-1 w-full rounded-lg border border-line bg-white px-3 py-2 text-[11px] font-normal outline-none focus:border-navy" placeholder="Rp 600.000" required /></label><label className="text-[9px] font-bold">Diskon <span className="font-normal text-slate2">(% atau Rp)</span><input inputMode="decimal" value={item.discount} onChange={(event) => updateItem(index, "discount", sanitizeDiscountInput(event.target.value))} className="mt-1 w-full rounded-lg border border-line bg-white px-3 py-2 text-[11px] font-normal outline-none focus:border-navy" placeholder="10% atau Rp 50.000" /></label><div className="flex items-end"><button type="button" onClick={() => setItems((current) => current.length > 1 ? current.filter((_, itemIndex) => itemIndex !== index) : current)} className="mb-0.5 grid h-8 w-8 place-items-center rounded-lg border border-line text-slate2" aria-label="Hapus item"><X size={14} /></button></div><p className="text-[9px] text-slate2 sm:col-span-5">Jumlah item: <strong className="text-navy">{formatMoney(itemTotal(item))}</strong></p></div>)}</div></div><div className="mt-5 ml-auto max-w-sm space-y-2 border-t border-line pt-4 text-[11px]"><div className="flex justify-between"><span className="text-slate2">Sub Total</span><strong>{formatMoney(subtotal)}</strong></div><label className="flex items-center justify-between gap-4"><span className="text-slate2">DP</span><input inputMode="numeric" value={formatMoneyInput(form.dp)} onChange={(event) => setForm({ ...form, dp: formatMoneyInput(event.target.value) })} className="w-36 rounded-lg border border-line bg-[#F8F8F3] px-3 py-2 text-right text-[11px] outline-none" placeholder="Rp 0" /></label><label className="flex items-center justify-between gap-4"><span className="text-slate2">Diskon <span className="text-[9px]">(% atau Rp)</span></span><input inputMode="decimal" value={form.discount} onChange={(event) => setForm({ ...form, discount: sanitizeDiscountInput(event.target.value) })} className="w-36 rounded-lg border border-line bg-[#F8F8F3] px-3 py-2 text-right text-[11px] outline-none" placeholder="10% atau Rp 0" /></label><div className="flex justify-between border-t border-line pt-3 text-base font-bold"><span>Total</span><span>{formatMoney(total)}</span></div></div><div className="mt-6 flex justify-end gap-2"><button type="button" onClick={resetForm} className="rounded-xl border border-line px-4 py-3 text-[10px] font-bold">Batal</button><button type="submit" className="rounded-xl bg-lime px-5 py-3 text-[10px] font-bold text-navy">Simpan invoice</button></div></form></div>}</main>
  );
}

export default function AdminDashboard() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [active, setActive] = useState("Dashboard");
  const [universitySearch, setUniversitySearch] = useState("");
  const [universityType, setUniversityType] = useState("Semua");
  const [programSearch, setProgramSearch] = useState("");
  const [programLevel, setProgramLevel] = useState("Semua");
  const [toolsOpen, setToolsOpen] = useState(false);
  const [financeOpen, setFinanceOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const filteredUniversities = ADMIN_UNIVERSITIES.filter((university) =>
    `${university.name} ${university.city}`.toLowerCase().includes(universitySearch.toLowerCase()) &&
    (universityType === "Semua" || university.type === universityType),
  );
  const headerCopy = {
    Dashboard: { eyebrow: "Admin workspace", title: "Selamat datang, Sara" },
    Universitas: { eyebrow: "Database kampus", title: "Universitas" },
    Jurusan: { eyebrow: "Katalog akademik", title: "Jurusan" },
    "Jadwal Pendaftaran": { eyebrow: "Manajemen pendaftaran", title: "Jadwal pendaftaran" },
    Berita: { eyebrow: "Manajemen konten", title: "Berita" },
    Layanan: { eyebrow: "Manajemen layanan", title: "Layanan" },
    "Peta Kampus": { eyebrow: "Database kampus", title: "Peta kampus" },
    User: { eyebrow: "Manajemen akses", title: "User" },
    Staff: { eyebrow: "Manajemen akses", title: "Staff" },
    "Shortlink": { eyebrow: "Tools", title: "Shortlink" },
    "QR Code": { eyebrow: "Tools", title: "QR Code" },
    Finance: { eyebrow: "Keuangan", title: "Finance" },
    Invoice: { eyebrow: "Keuangan", title: "Invoice" },
  };
  const currentHeader = headerCopy[active] || { eyebrow: "Admin workspace", title: active };

  return (
    <div className="min-h-screen bg-[#F1F2EB] font-body text-navy" data-testid="admin-dashboard">
      <aside className={`fixed inset-y-0 left-0 z-50 flex w-[264px] flex-col bg-navy px-5 py-6 text-paper transition-transform duration-300 lg:translate-x-0 ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="flex items-center justify-between">
          <a href="/" className="flex items-center" data-testid="admin-brand">
            <img src="/logo.svg" alt="TurkiUp" className="h-auto w-[142px]" />
          </a>
          <button onClick={() => setSidebarOpen(false)} className="grid h-9 w-9 place-items-center rounded-full border border-white/20 lg:hidden" aria-label="Tutup menu">
            <X size={17} />
          </button>
        </div>
        <p className="mt-10 font-body text-[7px] font-bold uppercase tracking-[0.2em] text-zinc-500">Workspace</p>
        <nav className="mt-3 space-y-1" aria-label="Menu admin">
          {ADMIN_NAV.map((item) => {
            const Icon = ICONS[item.icon];
            const selected = active === item.label;
            if (item.children && item.label !== "Finance") {
              return (
                <div key={item.label}>
                  <button onClick={() => { setActive(item.label); setToolsOpen((isOpen) => !isOpen); setFinanceOpen(false); }} className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-[11px] transition-colors duration-300 ${selected || item.children.some((child) => active === child.label) ? "bg-lime font-bold text-navy" : "text-zinc-300 hover:bg-white/10 hover:text-paper"}`} data-testid="admin-nav-tools" aria-expanded={toolsOpen}>
                    <Icon size={17} strokeWidth={1.8} />
                    <span className="min-w-0 flex-1 truncate">{item.label}</span>
                    <ChevronDown size={14} className={`transition-transform ${toolsOpen ? "rotate-180" : ""}`} />
                  </button>
                  {toolsOpen && <div className="ml-5 space-y-1 border-l border-white/15 pl-3">
                    {item.children.map((child) => {
                      const ChildIcon = ICONS[child.icon];
                      const childSelected = active === child.label;
                      return <button key={child.label} onClick={() => { setActive(child.label); setSidebarOpen(false); }} className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-[10px] transition-colors duration-300 ${childSelected ? "font-bold text-lime" : "text-zinc-300 hover:bg-white/10 hover:text-paper"}`} data-testid={`admin-nav-${child.label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}><ChildIcon size={15} strokeWidth={1.8} /><span className="truncate">{child.label}</span></button>;
                    })}
                  </div>}
                </div>
              );
            }
            if (item.label === "Finance") {
              return (
                <div key={item.label}>
                  <button onClick={() => { setActive(item.label); setFinanceOpen((isOpen) => !isOpen); setToolsOpen(false); }} className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-[11px] transition-colors duration-300 ${selected || item.children.some((child) => active === child.label) ? "bg-lime font-bold text-navy" : "text-zinc-300 hover:bg-white/10 hover:text-paper"}`} data-testid="admin-nav-finance" aria-expanded={financeOpen}>
                    <Icon size={17} strokeWidth={1.8} />
                    <span className="min-w-0 flex-1 truncate">{item.label}</span>
                    <ChevronDown size={14} className={`transition-transform ${financeOpen ? "rotate-180" : ""}`} />
                  </button>
                  {financeOpen && <div className="ml-5 space-y-1 border-l border-white/15 pl-3">{item.children.map((child) => { const ChildIcon = ICONS[child.icon]; const childSelected = active === child.label; return <button key={child.label} onClick={() => { setActive(child.label); setSidebarOpen(false); }} className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-[10px] transition-colors duration-300 ${childSelected ? "font-bold text-lime" : "text-zinc-300 hover:bg-white/10 hover:text-paper"}`} data-testid={`admin-nav-${child.label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}><ChildIcon size={15} strokeWidth={1.8} /><span className="truncate">{child.label}</span></button>; })}</div>}
                </div>
              );
            }
            return (
              <button key={item.label} onClick={() => { setActive(item.label); setSidebarOpen(false); }} className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-[11px] transition-colors duration-300 ${selected ? "bg-lime font-bold text-navy" : "text-zinc-300 hover:bg-white/10 hover:text-paper"}`} data-testid={`admin-nav-${item.label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}>
                <Icon size={17} strokeWidth={1.8} />
                <span className="min-w-0 flex-1 truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>
        <div className="mt-auto rounded-2xl border border-white/10 bg-white/5 p-4">
          <p className="font-display text-[15px] font-bold">Butuh bantuan?</p>
          <p className="mt-1 text-[9px] leading-relaxed text-zinc-400">Kelola konten landing page TurkiUp dalam satu tempat.</p>
          <button className="mt-4 inline-flex items-center gap-2 rounded-full bg-lime px-4 py-2 text-[9px] font-bold text-navy">Buka panduan <ChevronDown size={13} className="-rotate-90" /></button>
        </div>
      </aside>
      {sidebarOpen && <button className="fixed inset-0 z-40 bg-navy/50 lg:hidden" onClick={() => setSidebarOpen(false)} aria-label="Tutup sidebar" />}

      <div className="lg:pl-[264px]">
        <header className="sticky top-0 z-30 border-b border-line bg-[#F1F2EB]/90 backdrop-blur-xl">
          <div className="flex h-[76px] items-center justify-between px-5 lg:px-8">
            <div className="flex items-center gap-3">
              <button onClick={() => setSidebarOpen(true)} className="grid h-10 w-10 place-items-center rounded-full border border-line bg-white lg:hidden" aria-label="Buka menu"><Menu size={18} /></button>
              <div><p className="font-body text-[9px] font-bold uppercase tracking-[0.16em] text-orange">{currentHeader.eyebrow}</p><h1 className="font-display text-[21px] font-bold leading-none sm:text-[27px]">{currentHeader.title}</h1></div>
            </div>
            <div className="flex items-center gap-2 sm:gap-4">
              <div className="hidden items-center gap-2 rounded-full border border-line bg-white px-3 py-2 text-[11px] text-slate2 md:flex"><Search size={15} /><span>Cari apa saja...</span><kbd className="rounded bg-slate-100 px-1.5 py-0.5 text-[7px]">⌘ K</kbd></div>
              <button className="relative grid h-10 w-10 place-items-center rounded-full border border-line bg-white" aria-label="Notifikasi"><Bell size={17} /><span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-orange" /></button>
              <div className="relative hidden sm:block"><button onClick={() => setProfileOpen((isOpen) => !isOpen)} className="flex items-center gap-2 rounded-full border border-line bg-white py-1.5 pl-1.5 pr-3" aria-expanded={profileOpen} aria-haspopup="menu"><span className="grid h-8 w-8 place-items-center rounded-full bg-navy font-display text-[9px] font-bold text-lime">SA</span><span className="text-[9px] font-bold">Sara Admin</span><ChevronDown size={14} className={`transition-transform ${profileOpen ? "rotate-180" : ""}`} /></button>{profileOpen && <div className="absolute right-0 top-full z-40 mt-2 w-48 rounded-2xl border border-line bg-white p-2 shadow-xl" role="menu"><button className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left text-[10px] font-bold text-navy hover:bg-paper" role="menuitem"><Settings size={14} /> Edit profile</button><button className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left text-[10px] font-bold text-navy hover:bg-paper" role="menuitem"><ShieldCheck size={14} /> Reset password</button><button onClick={() => setProfileOpen(false)} className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left text-[10px] font-bold text-orange hover:bg-orange/10" role="menuitem"><LogOut size={14} /> Logout</button></div>}</div>
            </div>
          </div>
        </header>

        {active === "Finance" ? (
          <FinancePage />
        ) : active === "Invoice" ? (
          <InvoicePage />
        ) : active === "Shortlink" ? (
          <ShortlinkPage />
        ) : active === "QR Code" ? (
          <QrCodePage />
        ) : active === "Layanan" ? (
          <ServicesPage />
        ) : active === "Universitas" ? (
          <UniversitiesPage search={universitySearch} setSearch={setUniversitySearch} type={universityType} setType={setUniversityType} />
        ) : active === "Jurusan" ? (
          <ProgramsPage search={programSearch} setSearch={setProgramSearch} level={programLevel} setLevel={setProgramLevel} />
        ) : active === "Jadwal Pendaftaran" ? (
          <SchedulesPage />
        ) : active === "User" ? (
          <UsersPage />
        ) : (
          <main className="mx-auto max-w-[1440px] px-5 py-8 lg:px-8 lg:py-10" data-testid="admin-main-content">
          <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"><div><p className="font-body text-[11px] text-slate2">Ringkasan aktivitas platform hari ini.</p></div><button className="inline-flex items-center justify-center gap-2 self-start rounded-full bg-navy px-5 py-3 text-[11px] font-bold text-lime transition-transform duration-300 hover:-translate-y-0.5"><Activity size={16} /> Lihat laporan</button></div>
          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" data-testid="admin-stats">
            {ADMIN_STATS.map((stat) => <article key={stat.label} className="rounded-[22px] border border-line bg-white p-5 shadow-[0_16px_35px_-28px_rgba(11,13,26,0.45)]"><div className="flex items-start justify-between gap-3"><p className="max-w-[150px] text-[11px] font-medium text-slate2">{stat.label}</p><span className={`grid h-9 w-9 place-items-center rounded-xl ${toneClasses[stat.tone]}`}><Users size={16} /></span></div><p className="mt-6 font-display text-[27px] font-bold tracking-tight">{stat.value}</p><p className="mt-1 text-[9px] font-bold text-orange">{stat.change}</p></article>)}
          </section>
          <div className="mt-6 grid gap-6 xl:grid-cols-[1.35fr_0.65fr]">
            <section className="rounded-[24px] border border-line bg-white p-5 sm:p-6" data-testid="admin-overview-chart"><div className="flex items-start justify-between"><div><p className="font-body text-[9px] font-bold uppercase tracking-[0.16em] text-orange">Pertumbuhan</p><h2 className="mt-1 font-display text-[17px] font-bold">Pengunjung landing page</h2></div><button className="rounded-full border border-line px-3 py-2 text-[9px] font-bold text-slate2">7 hari <ChevronDown size={13} className="ml-1 inline" /></button></div><div className="mt-7 grid grid-cols-[1fr_auto] gap-4"><div className="relative h-52 overflow-hidden rounded-xl bg-[#F7FEE7] p-3"><div className="absolute inset-x-3 top-1/4 border-t border-dashed border-navy/10" /><div className="absolute inset-x-3 top-2/4 border-t border-dashed border-navy/10" /><div className="absolute inset-x-3 top-3/4 border-t border-dashed border-navy/10" /><svg viewBox="0 0 700 200" className="absolute inset-3 h-[calc(100%-24px)] w-[calc(100%-24px)]" preserveAspectRatio="none"><path d="M0 158 C50 145 70 155 108 120 S170 145 215 105 S270 119 320 80 S375 110 420 92 S490 58 535 75 S620 20 700 38 L700 200 L0 200Z" fill="#CDF500" fillOpacity="0.35" /><path d="M0 158 C50 145 70 155 108 120 S170 145 215 105 S270 119 320 80 S375 110 420 92 S490 58 535 75 S620 20 700 38" fill="none" stroke="#0B0D1A" strokeWidth="3" /></svg></div><div className="flex flex-col justify-between py-2 text-right text-[7px] text-slate2"><span>30k</span><span>20k</span><span>10k</span><span>0</span></div></div><div className="mt-4 flex justify-between px-2 text-[7px] font-bold text-slate2"><span>Sen</span><span>Sel</span><span>Rab</span><span>Kam</span><span>Jum</span><span>Sab</span><span>Min</span></div></section>
            <section className="rounded-[24px] bg-navy p-6 text-paper" data-testid="admin-quick-actions"><p className="font-body text-[9px] font-bold uppercase tracking-[0.16em] text-lime">Quick actions</p><h2 className="mt-2 font-display text-[21px] font-bold">Apa yang ingin kamu kelola?</h2><div className="mt-6 grid gap-2">{[["Tambah kampus", Building2], ["Tulis berita", FileText], ["Atur jadwal", CalendarDays]].map(([label, Icon]) => <button key={label} className="flex items-center gap-3 rounded-xl border border-white/15 px-4 py-3 text-left text-[11px] font-bold transition-colors duration-300 hover:bg-lime hover:text-navy"><Icon size={17} />{label}<ChevronDown size={14} className="ml-auto -rotate-90" /></button>)}</div></section>
          </div>
          <div className="mt-6 grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
            <section className="rounded-[24px] border border-line bg-white p-5 sm:p-6" data-testid="admin-schedules"><div className="flex items-center justify-between"><div><p className="font-body text-[9px] font-bold uppercase tracking-[0.16em] text-orange">Pendaftaran</p><h2 className="mt-1 font-display text-[17px] font-bold">Jadwal terbaru</h2></div><button className="text-[9px] font-bold text-orange">Lihat semua</button></div><div className="mt-5 divide-y divide-line">{ADMIN_SCHEDULES.map((item) => <div key={item.university} className="flex items-center gap-3 py-3"><span className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl text-[7px] font-bold ${toneClasses[item.tone]}`}>{item.university.split(" ").map((word) => word[0]).slice(0, 2).join("")}</span><div className="min-w-0 flex-1"><p className="truncate text-[11px] font-bold">{item.university}</p><p className="text-[9px] text-slate2">{item.city} · {item.date}</p></div><span className={`hidden rounded-full px-2.5 py-1 text-[7px] font-bold sm:block ${toneClasses[item.tone]}`}>{item.status}</span></div>)}</div></section>
            <section className="rounded-[24px] border border-line bg-white p-5 sm:p-6" data-testid="admin-activity"><div className="flex items-center justify-between"><div><p className="font-body text-[9px] font-bold uppercase tracking-[0.16em] text-orange">Aktivitas</p><h2 className="mt-1 font-display text-[17px] font-bold">Terbaru di TurkiUp</h2></div><button className="grid h-9 w-9 place-items-center rounded-full border border-line" aria-label="Pengaturan aktivitas"><Settings size={15} /></button></div><div className="mt-5 space-y-4">{ADMIN_ACTIVITY.map((item) => { const Icon = ICONS[item.icon]; return <div key={item.title} className="flex gap-3"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-mint text-navy"><Icon size={16} /></span><div className="min-w-0"><p className="text-[11px] font-bold">{item.title}</p><p className="truncate text-[9px] text-slate2">{item.detail}</p><p className="mt-1 text-[7px] text-slate2">{item.time}</p></div></div>; })}</div></section>
          </div>
          </main>
        )}
      </div>
    </div>
  );
}

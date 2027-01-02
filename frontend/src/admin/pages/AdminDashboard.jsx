import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { Activity, Bell, Building2, CalendarDays, ChevronDown, Copy, Download, ExternalLink, FileText, GraduationCap, LayoutDashboard, Link, LogOut, Map, Menu, MessageSquareQuote, QrCode, ReceiptText, Search, Settings, ShieldCheck, Tags, UserPlus, Users, WalletCards, Wrench, X } from "lucide-react";
import { ADMIN_ACTIVITY, ADMIN_NAV, ADMIN_SCHEDULES, ADMIN_STATS, ADMIN_UNIVERSITIES } from "../data/adminMock";
import ShortlinkPage from "./ShortlinkPage";
import QrCodePage from "./QrCodePage";
import QrisConfigPage from "./QrisConfigPage";
import UsersPage from "./UsersPage";
import ServicesPage from "./ServicesPage";
import ProgramsPage from "./ProgramsPage";
import SchedulesPage from "./SchedulesPage";
import UniversitiesPage from "./UniversitiesPage";
import CityLivingCostsPage from "./CityLivingCostsPage";
import StaffPage from "./StaffPage";
import FinancePage from "./FinancePage";
import InvoicePage from "./InvoicePage";
import TransactionsPage from "./TransactionsPage";
import CustomerPage from "./CustomerPage";
import NewsPage from "./NewsPage";
import { supabase } from "../../lib/supabaseClient";
import { useSeo } from "../../lib/seo";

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

function AdminAuthGate({ onAuthenticated, configError = "" }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(configError);
  const [loading, setLoading] = useState(false);
  const submit = async (event) => {
    event.preventDefault();
    if (!supabase) return;
    setLoading(true);
    setError("");
    try {
      const { data, error: authError } = await supabase.auth.signInWithPassword({ email, password });
      if (authError) setError(authError.message);
      else onAuthenticated(data.session);
    } catch (authException) {
      setError(authException instanceof Error ? authException.message : "Gagal memeriksa status login.");
    } finally {
      setLoading(false);
    }
  };
  return <main className="grid min-h-screen place-items-center bg-paper px-5 py-12 text-navy"><form onSubmit={submit} className="w-full max-w-md rounded-[28px] border border-line bg-white p-7 shadow-[0_25px_70px_-30px_rgba(11,13,26,0.65)] sm:p-9"><p className="font-body text-[11px] font-bold uppercase tracking-[0.18em] text-orange">Admin workspace</p><h1 className="mt-2 font-display text-3xl font-bold">Masuk ke dashboard</h1><p className="mt-2 font-body text-sm text-slate2">Gunakan akun admin Supabase untuk mengelola data.</p>{error && <p className="mt-5 rounded-2xl border-l-4 border-orange bg-orange/10 p-4 text-xs text-slate2">{error}</p>}<div className="mt-6 grid gap-4"><input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required placeholder="Email admin" className="w-full rounded-xl border border-line bg-[#F8F8F3] px-4 py-3 text-sm outline-none focus:border-navy focus:ring-2 focus:ring-lime" /><input type="password" value={password} onChange={(event) => setPassword(event.target.value)} required placeholder="Password" className="w-full rounded-xl border border-line bg-[#F8F8F3] px-4 py-3 text-sm outline-none focus:border-navy focus:ring-2 focus:ring-lime" /></div><button type="submit" disabled={loading || !supabase} className="mt-6 w-full rounded-full bg-lime px-6 py-3 font-body text-sm font-bold text-navy transition-transform duration-300 hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60">{loading ? "Memeriksa..." : "Masuk"}</button></form></main>;
}

export default function AdminDashboard() {
  useSeo({
    title: "Dashboard Admin | TurkiUp",
    description: "Dashboard administrasi TurkiUp.",
    noindex: true,
  });
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [adminSession, setAdminSession] = useState(undefined);
  const [adminAccess, setAdminAccess] = useState("checking");
  const [adminProfile, setAdminProfile] = useState(null);
  const [active, setActive] = useState(() => window.sessionStorage.getItem("admin-active-menu") || "Dashboard");
  const [totalUsers, setTotalUsers] = useState(null);
  const [totalUniversities, setTotalUniversities] = useState(null);
  const [totalPublishedNews, setTotalPublishedNews] = useState(null);
  const [universitySearch, setUniversitySearch] = useState("");
  useEffect(() => {
    if (!supabase) return;
    supabase.from("users").select("id", { count: "exact", head: true }).then(({ count }) => setTotalUsers(count || 0));
    supabase.from("universities").select("id", { count: "exact", head: true }).then(({ count }) => setTotalUniversities(count || 0));
    supabase.from("news").select("id", { count: "exact", head: true }).eq("status", "Terbit").then(({ count }) => setTotalPublishedNews(count || 0));
  }, []);
  useEffect(() => {
    window.sessionStorage.setItem("admin-active-menu", active);
  }, [active]);
  const [universityType, setUniversityType] = useState("Semua");
  const [programSearch, setProgramSearch] = useState("");
  const [programLevel, setProgramLevel] = useState("Semua");
  const [toolsOpen, setToolsOpen] = useState(false);
  const [universityOpen, setUniversityOpen] = useState(false);
  const [financeOpen, setFinanceOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  useEffect(() => {
    if (!supabase) {
      setAdminAccess("unauthenticated");
      return undefined;
    }
    let mounted = true;
    const verifyAdminSession = async (session) => {
      if (!session?.user?.id) {
        if (mounted) {
          setAdminSession(null);
          setAdminProfile(null);
          setAdminAccess("unauthenticated");
        }
        return;
      }
      try {
        const { data: profile, error: staffError } = await supabase
          .from("staff")
          .select("id, name, role, is_active")
          .eq("auth_user_id", session.user.id)
          .maybeSingle();
        if (!mounted) return;
        if (staffError || !profile?.is_active) {
          setAdminSession(null);
          setAdminProfile(null);
          setAdminAccess("forbidden");
          return;
        }
        setAdminProfile(profile);
        setAdminSession(session);
        setAdminAccess("allowed");
      } catch (_err) {
        if (mounted) {
          setAdminSession(null);
          setAdminProfile(null);
          setAdminAccess("forbidden");
        }
      }
    };
    const checkSession = async () => {
      try {
        const { data, error } = await supabase.auth.getSession();
        if (error) throw error;
        await verifyAdminSession(data.session);
      } catch (sessionError) {
        if (mounted) {
          setAdminSession(null);
          setAdminAccess("unauthenticated");
        }
      }
    };
    checkSession();
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      verifyAdminSession(session);
    });
    return () => { mounted = false; listener.subscription.unsubscribe(); };
  }, []);
  if (!supabase || adminAccess === "unauthenticated") return <Navigate to="/admin/login" replace />;
  if (adminAccess === "forbidden") return <Navigate to="/portal" replace />;
  if (adminAccess === "checking" || !adminSession) return <main className="grid min-h-screen place-items-center bg-paper text-sm text-slate2">Memeriksa sesi admin...</main>;
  const filteredUniversities = ADMIN_UNIVERSITIES.filter((university) =>
    `${university.name} ${university.city}`.toLowerCase().includes(universitySearch.toLowerCase()) &&
    (universityType === "Semua" || university.type === universityType),
  );
  const headerCopy = {
    Dashboard: { eyebrow: "Admin workspace", title: "Selamat datang, Sara" },
    Universitas: { eyebrow: "Database kampus", title: "Universitas" },
    Jurusan: { eyebrow: "Katalog akademik", title: "Jurusan" },
    "Jadwal Pendaftaran": { eyebrow: "Manajemen pendaftaran", title: "Jadwal pendaftaran" },
    "Biaya Hidup Kota": { eyebrow: "Database kota", title: "Biaya hidup kota" },
    Berita: { eyebrow: "Manajemen konten", title: "Berita" },
    Layanan: { eyebrow: "Manajemen layanan", title: "Layanan" },
    Transaksi: { eyebrow: "Manajemen pembayaran", title: "Transaksi" },
    Customer: { eyebrow: "Manajemen customer", title: "Customer" },
    "Peta Kampus": { eyebrow: "Database kampus", title: "Peta kampus" },
    User: { eyebrow: "Manajemen akses", title: "User" },
    Staff: { eyebrow: "Manajemen akses", title: "Staff" },
    "Shortlink": { eyebrow: "Tools", title: "Shortlink" },
    "QR Code": { eyebrow: "Tools", title: "QR Code" },
    "Cfg. QRIS": { eyebrow: "Tools", title: "Cfg. QRIS" },
    Finance: { eyebrow: "Keuangan", title: "Finance" },
    Invoice: { eyebrow: "Keuangan", title: "Invoice" },
  };
  const currentHeader = headerCopy[active] || { eyebrow: "Admin workspace", title: active };
  const displayName = adminProfile?.name || adminSession?.user?.user_metadata?.name || adminSession?.user?.email?.split("@")[0] || "Admin";
  const initials = displayName.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join("").toUpperCase();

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
              const isUniversity = item.label === "University";
              const menuOpen = isUniversity ? universityOpen : toolsOpen;
              return (
                <div key={item.label}>
                  <button onClick={() => { if (isUniversity) { setUniversityOpen((isOpen) => !isOpen); setActive("Universitas"); } else { setActive(item.label); setToolsOpen((isOpen) => !isOpen); } setFinanceOpen(false); }} className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-[11px] transition-colors duration-300 ${selected || item.children.some((child) => active === child.label) ? "bg-lime font-bold text-navy" : "text-zinc-300 hover:bg-white/10 hover:text-paper"}`} data-testid={`admin-nav-${item.label.toLowerCase()}`} aria-expanded={menuOpen}>
                    <Icon size={17} strokeWidth={1.8} />
                    <span className="min-w-0 flex-1 truncate">{item.label}</span>
                    <ChevronDown size={14} className={`transition-transform ${menuOpen ? "rotate-180" : ""}`} />
                  </button>
                  {menuOpen && <div className="ml-5 space-y-1 border-l border-white/15 pl-3">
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
              <div className="relative hidden sm:block"><button onClick={() => setProfileOpen((isOpen) => !isOpen)} className="flex items-center gap-2 rounded-full border border-line bg-white py-1.5 pl-1.5 pr-3" aria-expanded={profileOpen} aria-haspopup="menu"><span className="grid h-8 w-8 place-items-center rounded-full bg-navy font-display text-[9px] font-bold text-lime">{initials}</span><span className="text-[9px] font-bold">{displayName}</span><ChevronDown size={14} className={`transition-transform ${profileOpen ? "rotate-180" : ""}`} /></button>{profileOpen && <div className="absolute right-0 top-full z-40 mt-2 w-48 rounded-2xl border border-line bg-white p-2 shadow-xl" role="menu"><button className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left text-[10px] font-bold text-navy hover:bg-paper" role="menuitem"><Settings size={14} /> Edit profile</button><button className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left text-[10px] font-bold text-navy hover:bg-paper" role="menuitem"><ShieldCheck size={14} /> Reset password</button><button onClick={async () => { setProfileOpen(false); if (supabase) await supabase.auth.signOut(); }} className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left text-[10px] font-bold text-orange hover:bg-orange/10" role="menuitem"><LogOut size={14} /> Logout</button></div>}</div>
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
        ) : active === "Cfg. QRIS" ? (
        <QrisConfigPage />
        ) : active === "Layanan" ? (
          <ServicesPage />
        ) : active === "Berita" ? (
          <NewsPage />
        ) : active === "Transaksi" ? (
          <TransactionsPage />
        ) : active === "Customer" ? (
          <CustomerPage />
        ) : active === "Universitas" ? (
          <UniversitiesPage search={universitySearch} setSearch={setUniversitySearch} type={universityType} setType={setUniversityType} />
        ) : active === "Biaya Hidup Kota" ? (
          <CityLivingCostsPage />
        ) : active === "Staff" ? (
          <StaffPage />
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
            {ADMIN_STATS.map((stat) => <article key={stat.label} className="rounded-[22px] border border-line bg-white p-5 shadow-[0_16px_35px_-28px_rgba(11,13,26,0.45)]"><div className="flex items-start justify-between gap-3"><p className="max-w-[150px] text-[11px] font-medium text-slate2">{stat.label === "Pengunjung bulan ini" ? "Total User" : stat.label}</p><span className={`grid h-9 w-9 place-items-center rounded-xl ${toneClasses[stat.tone]}`}><Users size={16} /></span></div><p className="mt-6 font-display text-[27px] font-bold tracking-tight">{stat.label === "Pengunjung bulan ini" ? (totalUsers === null ? "-" : totalUsers.toLocaleString("id-ID")) : stat.label === "Kampus terdaftar" ? (totalUniversities === null ? "-" : totalUniversities.toLocaleString("id-ID")) : stat.label === "Artikel terbit" ? (totalPublishedNews === null ? "-" : totalPublishedNews.toLocaleString("id-ID")) : stat.value}</p></article>)}
          </section>
          <div className="mt-6 grid gap-6 xl:grid-cols-[1.35fr_0.65fr]">
            <section className="rounded-[24px] border border-line bg-white p-5 sm:p-6" data-testid="admin-overview-chart"><div className="flex items-start justify-between"><div><p className="font-body text-[9px] font-bold uppercase tracking-[0.16em] text-orange">Pertumbuhan</p><h2 className="mt-1 font-display text-[17px] font-bold">Pengunjung landing page</h2></div><button className="rounded-full border border-line px-3 py-2 text-[9px] font-bold text-slate2">7 hari <ChevronDown size={13} className="ml-1 inline" /></button></div><div className="mt-7 grid grid-cols-[1fr_auto] gap-4"><div className="relative h-52 overflow-hidden rounded-xl bg-[#F7FEE7] p-3"><div className="absolute inset-x-3 top-1/4 border-t border-dashed border-navy/10" /><div className="absolute inset-x-3 top-2/4 border-t border-dashed border-navy/10" /><div className="absolute inset-x-3 top-3/4 border-t border-dashed border-navy/10" /><svg viewBox="0 0 700 200" className="absolute inset-3 h-[calc(100%-24px)] w-[calc(100%-24px)]" preserveAspectRatio="none"><path d="M0 158 C50 145 70 155 108 120 S170 145 215 105 S270 119 320 80 S375 110 420 92 S490 58 535 75 S620 20 700 38 L700 200 L0 200Z" fill="#CDF500" fillOpacity="0.35" /><path d="M0 158 C50 145 70 155 108 120 S170 145 215 105 S270 119 320 80 S375 110 420 92 S490 58 535 75 S620 20 700 38" fill="none" stroke="#0B0D1A" strokeWidth="3" /></svg></div><div className="flex flex-col justify-between py-2 text-right text-[7px] text-slate2"><span>30k</span><span>20k</span><span>10k</span><span>0</span></div></div><div className="mt-4 flex justify-between px-2 text-[7px] font-bold text-slate2"><span>Sen</span><span>Sel</span><span>Rab</span><span>Kam</span><span>Jum</span><span>Sab</span><span>Min</span></div></section>
            <section className="rounded-[24px] bg-navy p-6 text-paper" data-testid="admin-quick-actions"><p className="font-body text-[9px] font-bold uppercase tracking-[0.16em] text-lime">Quick actions</p><h2 className="mt-2 font-display text-[21px] font-bold">Apa yang ingin kamu kelola?</h2><div className="mt-6 grid gap-2">{[["Tambah kampus", Building2, "Universitas"], ["Tulis berita", FileText, "Berita"], ["Atur jadwal", CalendarDays, "Jadwal Pendaftaran"]].map(([label, Icon, target]) => <button key={label} onClick={() => setActive(target)} className="flex items-center gap-3 rounded-xl border border-white/15 px-4 py-3 text-left text-[11px] font-bold transition-colors duration-300 hover:bg-lime hover:text-navy"><Icon size={17} />{label}<ChevronDown size={14} className="ml-auto -rotate-90" /></button>)}</div></section>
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

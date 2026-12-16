import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "../../lib/supabaseClient";
import {
  BellRing,
  Building2,
  CalendarDays,
  Columns3,
  History,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageCircle,
  ShoppingBag,
  Sparkles,
  User,
  X,
} from "lucide-react";
import { Logo } from "../../components/landing/Logo";
import { WA_URL } from "../../data/content";

export const PORTAL_MENUS = [
  { id: "dashboard", label: "Dashboard", shortLabel: "Beranda", icon: LayoutDashboard },
  { id: "profil", label: "Profil Saya", shortLabel: "Profil", icon: User },
  { id: "tes", label: "Tes Minat Bakat", shortLabel: "Tes AI", icon: Sparkles },
  { id: "kalender", label: "Kalender", shortLabel: "Kalender", icon: CalendarDays },
  { id: "kampus", label: "Kampus & Jurusan", shortLabel: "Kampus", icon: Building2 },
  { id: "bandingkan", label: "Perbandingan", shortLabel: "Banding", icon: Columns3 },
  { id: "reminder", label: "Reminder Kampus", shortLabel: "Reminder", icon: BellRing },
  { id: "order", label: "Order Layanan", shortLabel: "Order", icon: ShoppingBag },
  { id: "riwayat", label: "Riwayat Layanan", shortLabel: "Riwayat", icon: History },
];

const BOTTOM_NAV_IDS = ["dashboard", "kalender", "kampus", "bandingkan", "profil"];

export default function PortalLayout({
  activeMenu,
  setActiveMenu,
  profile,
  reminderCount,
  children,
}) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const navigate = useNavigate();
  const currentMenu = PORTAL_MENUS.find((item) => item.id === activeMenu) || PORTAL_MENUS[0];
  const bottomMenus = BOTTOM_NAV_IDS.map((id) => PORTAL_MENUS.find((item) => item.id === id)).filter(Boolean);
  const displayName = profile.name || profile.fullName || "Raka Pratama";
  const displayLevel = profile.level || profile.targetLevel || "S1";
  const displayIntake = profile.intake || profile.targetIntake || "Fall 2027";
  const avatarSrc = profile.gender === "Perempuan" ? "/images/av_woman1.webp" : "/images/av_man1.webp";

  const handleSelect = (id) => {
    setActiveMenu(id);
    setDrawerOpen(false);
  };

  const handleExitPortal = async () => {
    setDrawerOpen(false);
    if (supabase) await supabase.auth.signOut();
    navigate("/");
  };

  return (
    <div className="min-h-screen bg-paper font-body text-navy">
      {/* Desktop Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[264px] flex-col justify-between border-r border-line bg-white px-4 py-6 lg:flex">
        <div>
          <div className="px-2">
            <Logo />
          </div>
          <div className="mt-6 flex items-center gap-3 rounded-2xl bg-paper p-3.5">
            <img
              src={avatarSrc}
              alt={`Avatar ${displayName}`}
              className="h-11 w-11 shrink-0 rounded-full border border-line bg-white object-cover"
            />
            <div className="min-w-0">
              <p className="truncate font-display text-sm font-bold text-navy">{displayName}</p>
              <p className="mt-0.5 truncate text-xs text-slate2">{displayLevel} · {displayIntake}</p>
            </div>
          </div>
          <nav className="mt-5 space-y-1" aria-label="Menu Portal User">
            {PORTAL_MENUS.map((item) => {
              const Icon = item.icon;
              const isActive = activeMenu === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelect(item.id)}
                  className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-[13px] font-bold transition-colors ${
                    isActive
                      ? "bg-navy text-lime"
                      : "text-slate2 hover:bg-paper hover:text-navy"
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Icon size={17} />
                    {item.label}
                  </span>
                  {item.id === "reminder" && (
                    <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${isActive ? "bg-lime text-navy" : "bg-mint text-navy"}`}>
                      {reminderCount}/5
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="space-y-2 border-t border-line pt-4">
          <a
            href={WA_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="flex w-full items-center justify-center gap-2 rounded-full bg-lime px-4 py-3 text-xs font-bold text-navy transition-transform hover:-translate-y-0.5"
          >
            <MessageCircle size={16} />
            Konsultasi WhatsApp
          </a>
          <button
            type="button"
            onClick={handleExitPortal}
            className="flex w-full items-center justify-center gap-2 rounded-full border border-orange/30 bg-orange/10 px-4 py-2 text-xs font-bold text-orange transition-colors hover:border-orange hover:bg-orange/20"
          >
            <LogOut size={14} />
            Keluar Portal
          </button>
        </div>
      </aside>

      {/* Mobile Drawer Menu (Burger) */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-navy/50 backdrop-blur-xs"
            onClick={() => setDrawerOpen(false)}
          />
          <aside className="fixed inset-y-0 left-0 z-50 flex w-[290px] max-w-[85vw] flex-col justify-between overflow-y-auto bg-white px-4 py-5 shadow-2xl">
            <div>
              <div className="flex items-center justify-between px-1">
                <Logo />
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  aria-label="Tutup menu"
                  className="grid h-9 w-9 place-items-center rounded-full border border-line text-navy"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="mt-5 flex items-center gap-3 rounded-2xl bg-paper p-3.5">
                <img
                  src={avatarSrc}
                  alt={`Avatar ${displayName}`}
                  className="h-10 w-10 shrink-0 rounded-full border border-line bg-white object-cover"
                />
                <div className="min-w-0">
                  <p className="truncate font-display text-sm font-bold text-navy">{displayName}</p>
                  <p className="mt-0.5 truncate text-xs text-slate2">{profile.email}</p>
                </div>
              </div>

              <nav className="mt-5 space-y-1" aria-label="Menu Lengkap Mobile">
                {PORTAL_MENUS.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeMenu === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelect(item.id)}
                      className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-sm font-bold transition-colors ${
                        isActive ? "bg-navy text-lime" : "text-slate2 hover:bg-paper hover:text-navy"
                      }`}
                    >
                      <span className="flex items-center gap-3">
                        <Icon size={18} />
                        {item.label}
                      </span>
                      {item.id === "reminder" && (
                        <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${isActive ? "bg-lime text-navy" : "bg-mint text-navy"}`}>
                          {reminderCount}/5
                        </span>
                      )}
                    </button>
                  );
                })}
              </nav>
            </div>

            <div className="mt-6 space-y-2 border-t border-line pt-4">
              <a
                href={WA_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-full items-center justify-center gap-2 rounded-full bg-lime px-4 py-3 text-xs font-bold text-navy"
              >
                <MessageCircle size={16} />
                Konsultasi WhatsApp
              </a>
              <button
                type="button"
                onClick={handleExitPortal}
                className="flex w-full items-center justify-center gap-2 rounded-full border border-orange/30 bg-orange/10 px-4 py-2.5 text-xs font-bold text-orange transition-colors hover:border-orange hover:bg-orange/20"
              >
                <LogOut size={14} />
                Keluar Portal
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Wrapper */}
      <div className="lg:pl-[264px]">
        {/* Top Header */}
        <header className="sticky top-0 z-20 border-b border-line bg-paper/95 backdrop-blur-md">
          <div className="mx-auto flex h-16 max-w-[1240px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                aria-label="Buka menu lengkap"
                className="grid h-10 w-10 place-items-center rounded-xl border border-line bg-white text-navy lg:hidden"
              >
                <Menu size={20} />
              </button>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-orange">Portal Siswa</p>
                <h1 className="font-display text-lg font-bold leading-tight text-navy sm:text-xl">
                  {currentMenu.label}
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <a
                href={WA_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-navy px-3.5 py-2 text-xs font-bold text-lime transition-transform hover:-translate-y-0.5 sm:px-4"
              >
                <MessageCircle size={15} />
                <span className="hidden sm:inline">Konsultasi</span> WhatsApp
              </a>
            </div>
          </div>
        </header>

        {/* Page Body */}
        <main className="mx-auto max-w-[1240px] px-4 pb-28 pt-6 sm:px-6 lg:px-8 lg:pb-12">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Nav */}
      <nav
        aria-label="Navigasi utama mobile"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white/95 px-2 py-1.5 backdrop-blur-md lg:hidden"
      >
        <div className="mx-auto grid max-w-md grid-cols-5 gap-1">
          {bottomMenus.map((item) => {
            const Icon = item.icon;
            const isActive = activeMenu === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`flex flex-col items-center justify-center rounded-xl py-1.5 text-[10px] font-bold transition-colors ${
                  isActive ? "bg-navy text-lime" : "text-slate2 hover:text-navy"
                }`}
              >
                <Icon size={18} />
                <span className="mt-1 truncate">{item.shortLabel}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

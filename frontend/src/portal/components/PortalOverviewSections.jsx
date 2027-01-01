import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ChevronDown, Search } from "lucide-react";
import {
  ArrowRight,
  ArrowUpRight,
  BellRing,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  FileText,
  Megaphone,
  Plus,
  Save,
  ShoppingBag,
  Sparkles,
  Trophy,
  User,
} from "lucide-react";
import { PORTAL_PROMOS } from "../data/portalMock";
import RegionAutocomplete from "./RegionAutocomplete";
import QuotaQrisModal from "./QuotaQrisModal";

const DAYS_HEADER = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];
const countryOptions = ["Indonesia", "Turki", "Malaysia", "Singapura", "Brunei", "Thailand", "Filipina", "Vietnam", "Jepang", "Korea Selatan", "China", "India", "Arab Saudi", "Uni Emirat Arab", "Qatar", "Australia", "Selandia Baru", "Amerika Serikat", "Kanada", "Inggris", "Jerman", "Belanda", "Perancis", "Italia", "Spanyol", "Rusia", "Ukraina", "Mesir", "Afrika Selatan", "Timor-Leste", "Lainnya"];

function buildMonthGrid(year, month) {
  const cells = [];
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  for (let i = 0; i < firstDay; i += 1) cells.push(null);
  for (let day = 1; day <= daysInMonth; day += 1) cells.push(day);
  return cells;
}

const fmtDate = (value) =>
  new Date(value).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

const daysLeft = (closeDate) => {
  if (!closeDate) return 0;
  const today = new Date();
  const ref = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime();
  const parsed = new Date(closeDate);
  const target = new Date(parsed.getFullYear(), parsed.getMonth(), parsed.getDate()).getTime();
  return Math.max(0, Math.ceil((target - ref) / 86400000));
};

export function DashboardSection({
  profile,
  campuses,
  reminders,
  onToggleReminder,
  testQuota,
  onNavigate,
  loading = false,
  error = "",
}) {
  const today = new Date();
  const currentYear = today.getFullYear();
  const currentMonth = today.getMonth();
  const currentDay = today.getDate();
  const monthLabel = today.toLocaleDateString("id-ID", {
    month: "long",
    year: "numeric",
  });

  const nearestClosing = useMemo(() => {
    const startOfToday = new Date(currentYear, currentMonth, currentDay).getTime();
    return [...campuses]
      .filter((c) => c.closeDate && new Date(c.closeDate).getTime() >= startOfToday)
      .sort((a, b) => new Date(a.closeDate) - new Date(b.closeDate))
      .slice(0, 4);
  }, [campuses, currentYear, currentMonth, currentDay]);

  const calendarCells = useMemo(
    () => buildMonthGrid(currentYear, currentMonth),
    [currentYear, currentMonth],
  );
  const deadlineDays = useMemo(() => {
    const map = {};
    campuses.forEach((c) => {
      if (!c.closeDate) return;
      const close = new Date(c.closeDate);
      if (close.getMonth() === currentMonth && close.getFullYear() === currentYear) {
        map[close.getDate()] = map[close.getDate()] || [];
        map[close.getDate()].push(c.name);
      }
    });
    return map;
  }, [campuses, currentMonth, currentYear]);

  return (
    <div className="space-y-6">
      {/* Welcome & Quick Summary */}
      <section className="rounded-3xl bg-navy p-6 text-paper sm:p-8">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-lime">
              Selamat datang kembali
            </p>
            <h2 className="mt-2 font-display text-2xl font-bold sm:text-3xl">
              Halo, {(profile.name || "").split(" ")[0] || "Teman"}! Siapkan langkah kuliahmu ke Türkiye.
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-zinc-300">
              Target saat ini: <strong className="text-paper">{profile.level}</strong> ·{" "}
              <strong className="text-paper">{profile.intake}</strong>
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:flex">
            <div className="rounded-2xl border border-white/15 bg-white/5 px-4 py-3">
              <p className="text-[11px] text-zinc-300">Kuota Tes AI</p>
              <p className="mt-1 font-display text-xl font-bold text-lime">{testQuota}x</p>
            </div>
            <div className="rounded-2xl border border-white/15 bg-white/5 px-4 py-3">
              <p className="text-[11px] text-zinc-300">Reminder Aktif</p>
              <p className="mt-1 font-display text-xl font-bold text-paper">{reminders.length}/5</p>
            </div>
          </div>
        </div>
      </section>

      {/* Main Grid: Calendar Card + Nearest Closing Campuses */}
      <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
        {/* Kartu Kalender */}
        <section className="rounded-3xl border border-line bg-white p-6">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-lime text-navy">
                <CalendarDays size={19} />
              </span>
              <div>
                <h3 className="font-display text-lg font-bold capitalize">Kalender {monthLabel}</h3>
                <p className="text-xs text-slate2">Tanggal merah menandai deadline kampus</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigate("kalender")}
              className="text-xs font-bold text-navy underline-offset-4 hover:underline"
            >
              Lihat penuh
            </button>
          </div>

          <div className="mt-5 grid grid-cols-7 gap-1.5 text-center">
            {DAYS_HEADER.map((day) => (
              <span key={day} className="py-1 text-[11px] font-bold text-slate2">
                {day}
              </span>
            ))}
            {calendarCells.map((day, idx) => {
              if (!day) return <span key={`empty-${idx}`} />;
              const isToday = day === currentDay;
              const hasDeadline = Boolean(deadlineDays[day]);
              return (
                <div
                  key={day}
                  title={
                    isToday
                      ? hasDeadline
                        ? `Hari ini · Deadline: ${deadlineDays[day].join(", ")}`
                        : "Hari ini"
                      : hasDeadline
                        ? `Deadline: ${deadlineDays[day].join(", ")}`
                        : undefined
                  }
                  className={`relative grid h-9 place-items-center rounded-xl text-xs font-bold ${
                    isToday
                      ? "bg-navy text-lime"
                      : hasDeadline
                      ? "bg-orange/15 text-orange ring-1 ring-orange/40"
                      : "bg-paper text-navy"
                  }`}
                >
                  {day}
                  {hasDeadline && (
                    <span className="absolute bottom-1 h-1 w-1 rounded-full bg-orange" />
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Daftar Kampus Terdekat Akan Tutup */}
        <section className="rounded-3xl border border-line bg-white p-6">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-orange">
                Deadline Terdekat
              </p>
              <h3 className="mt-1 font-display text-lg font-bold">
                Kampus yang akan segera tutup
              </h3>
            </div>
            <button
              type="button"
              onClick={() => onNavigate("kalender")}
              className="inline-flex items-center gap-1 text-xs font-bold text-navy hover:underline"
            >
              Semua jadwal <ArrowRight size={14} />
            </button>
          </div>

          <div className="mt-4 space-y-3">
            {loading ? (
              <p className="rounded-2xl border border-line bg-paper p-4 text-xs text-slate2">
                Memuat jadwal kampus dari database...
              </p>
            ) : error ? (
              <p className="rounded-2xl border border-orange/30 bg-paper p-4 text-xs text-orange">
                {error}
              </p>
            ) : nearestClosing.length === 0 ? (
              <p className="rounded-2xl border border-dashed border-line bg-paper p-4 text-xs text-slate2">
                Belum ada jadwal penutupan kampus terdekat di database.
              </p>
            ) : (
              nearestClosing.map((campus) => {
              const left = daysLeft(campus.closeDate);
              const isReminded = reminders.includes(campus.id);
              return (
                <div
                  key={campus.id}
                  className="flex flex-col gap-3 rounded-2xl border border-line bg-paper p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-center gap-3">
                    <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-line bg-white p-1.5">
                      <img src={campus.logo} alt={campus.name} className="max-h-full max-w-full object-contain" />
                    </div>
                    <div>
                      <p className="font-display text-sm font-bold text-navy">{campus.name}</p>
                      <p className="mt-0.5 text-xs text-slate2">
                        Tutup {fmtDate(campus.closeDate)} ·{" "}
                        <span className="font-bold text-orange">{left} hari lagi</span>
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onToggleReminder(campus.id)}
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold transition-colors ${
                        isReminded
                          ? "bg-lime text-navy"
                          : "border border-line bg-white text-navy hover:border-navy"
                      }`}
                    >
                      <BellRing size={13} />
                      {isReminded ? "Diingatkan" : "Reminder"}
                    </button>
                    <Link
                      to={`/universitas/${campus.slug}`}
                      className="grid h-8 w-8 place-items-center rounded-full border border-line bg-white text-navy hover:bg-navy hover:text-lime"
                      aria-label={`Detail ${campus.name}`}
                    >
                      <ArrowUpRight size={14} />
                    </Link>
                  </div>
                </div>
              );
            })
            )}
          </div>
        </section>
      </div>

      {/* Iklan Promosi */}
      <section className="rounded-3xl bg-mint p-6 sm:p-7">
        <div className="flex items-center gap-2.5">
          <Megaphone size={19} className="text-orange" />
          <h3 className="font-display text-lg font-bold">Promosi & Rekomendasi TurkiUp</h3>
        </div>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {PORTAL_PROMOS.map((promo, index) => (
            <div
              key={promo.id}
              className={`flex flex-col justify-between rounded-2xl p-5 ${
                index === 0 ? "bg-navy text-paper" : "border border-line bg-white text-navy"
              }`}
            >
              <div>
                <span
                  className={`inline-flex rounded-full px-3 py-1 text-[11px] font-bold ${
                    index === 0 ? "bg-lime text-navy" : "bg-orange/15 text-orange"
                  }`}
                >
                  {promo.badge}
                </span>
                <h4 className="mt-3 font-display text-xl font-bold">{promo.title}</h4>
                <p className={`mt-2 text-sm leading-relaxed ${index === 0 ? "text-zinc-300" : "text-slate2"}`}>
                  {promo.desc}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate(promo.targetMenu)}
                className={`mt-5 inline-flex w-fit items-center gap-2 rounded-full px-5 py-2.5 text-xs font-bold ${
                  index === 0 ? "bg-lime text-navy" : "bg-navy text-lime"
                }`}
              >
                {promo.cta} <ArrowRight size={14} />
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export function ProfileSection({ profile, onSaveProfile }) {
  const [form, setForm] = useState(profile);
  const [saved, setSaved] = useState(false);
  const [phoneCodeOpen, setPhoneCodeOpen] = useState(false);
  const [phoneCodeSearch, setPhoneCodeSearch] = useState("");
  const [countryOpen, setCountryOpen] = useState(false);
  const [regionOptions, setRegionOptions] = useState({ provinces: [], cities: [], districts: [] });
  const [regionLoading, setRegionLoading] = useState("");
  const [regionError, setRegionError] = useState("");
  const [regionCodes, setRegionCodes] = useState({ province: "", city: "", district: "" });
  const phoneCodes = [["+62", "Indonesia"], ["+90", "Turki"], ["+60", "Malaysia"], ["+65", "Singapura"], ["+673", "Brunei"], ["+66", "Thailand"], ["+63", "Filipina"], ["+84", "Vietnam"], ["+81", "Jepang"], ["+82", "Korea Selatan"], ["+86", "China"], ["+91", "India"], ["+966", "Arab Saudi"], ["+971", "Uni Emirat Arab"], ["+974", "Qatar"], ["+61", "Australia"], ["+64", "Selandia Baru"], ["+1", "Amerika Serikat / Kanada"], ["+44", "Inggris"], ["+49", "Jerman"]];

  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSaveProfile(form);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const inputCls =
    "mt-2 w-full rounded-xl border border-line bg-paper px-4 py-3 text-sm font-medium text-navy outline-none focus:border-navy focus:ring-2 focus:ring-lime";
  const phoneValue = String(form.phone || "");
  const normalizedPhone = phoneValue.startsWith("+") ? phoneValue : `+${phoneValue}`;
  const phoneCode = [...phoneCodes]
    .sort((a, b) => b[0].length - a[0].length)
    .find(([code]) => normalizedPhone.startsWith(code))?.[0] || "+62";
  const phoneNumber = normalizedPhone.startsWith(phoneCode)
    ? normalizedPhone.slice(phoneCode.length)
    : normalizedPhone.replace(/^\+/, "");
  const filteredPhoneCodes = phoneCodes.filter(([code, country]) => `${code} ${country}`.toLowerCase().includes(phoneCodeSearch.toLowerCase()));

  return (
    <section className="rounded-3xl border border-line bg-white p-6 sm:p-8">
      <div className="flex items-center gap-3">
        <span className="grid h-12 w-12 place-items-center rounded-2xl bg-lime text-navy">
          <User size={22} />
        </span>
        <div>
          <h2 className="font-display text-2xl font-bold">Profil Saya</h2>
          <p className="text-sm text-slate2">
            Data akun dan latar belakang pendidikan sesuai pendaftaran TurkiUp.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="mt-7 space-y-8">
        {/* Data utama */}
        <div>
          <h3 className="font-display text-lg font-bold text-navy">Data utama</h3>
          <p className="mt-0.5 text-xs text-slate2">Informasi kontak dan alamat tempat tinggal.</p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="text-xs font-bold uppercase tracking-[0.1em] text-slate2">Nama</span>
              <input
                type="text"
                value={form.name}
                onChange={(e) => updateField("name", e.target.value)}
                placeholder="Nama lengkap"
                className={inputCls}
              />
            </label>
            <label className="block">
              <span className="text-xs font-bold uppercase tracking-[0.1em] text-slate2">Jenis Kelamin</span>
              <select
                value={form.gender || "Laki-laki"}
                onChange={(e) => updateField("gender", e.target.value)}
                className={inputCls}
              >
                <option value="Laki-laki">Laki-laki</option>
                <option value="Perempuan">Perempuan</option>
              </select>
            </label>
            <label className="block">
              <span className="text-xs font-bold uppercase tracking-[0.1em] text-slate2">No. WhatsApp</span>
              <div className="mt-2 flex gap-2">
                <div className="relative w-[96px] shrink-0">
                  <button type="button" onClick={() => setPhoneCodeOpen((open) => !open)} className="flex h-[46px] w-full items-center justify-between rounded-xl border border-line bg-white px-3 text-sm font-medium text-navy outline-none focus:border-navy focus:ring-2 focus:ring-lime">
                    {phoneCode} <ChevronDown size={15} className="text-slate2" />
                  </button>
                  {phoneCodeOpen && <div className="absolute left-0 top-full z-20 mt-1 w-56 rounded-xl border border-line bg-white p-2 shadow-xl"><div className="relative"><Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate2" /><input autoFocus value={phoneCodeSearch} onChange={(event) => setPhoneCodeSearch(event.target.value)} placeholder="Cari negara..." className="w-full rounded-lg border border-line bg-paper px-3 py-2 pl-9 text-xs text-navy outline-none focus:border-navy" /></div><div className="mt-1 max-h-40 overflow-y-auto">{filteredPhoneCodes.map(([code, country]) => <button type="button" key={code} onClick={() => { updateField("phone", `${code}${phoneNumber}`); setPhoneCodeOpen(false); setPhoneCodeSearch(""); }} className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs text-navy hover:bg-mint"><span>{code}</span><span className="ml-2 truncate text-slate2">{country}</span></button>)}</div></div>}
                </div>
                <input
                  type="tel"
                  value={phoneNumber}
                  onChange={(e) => updateField("phone", `${phoneCode}${e.target.value.replace(/\D/g, "")}`)}
                  placeholder="81234567890"
                  className="mt-0 min-w-0 w-full rounded-xl border border-line bg-paper px-4 py-3 text-sm font-medium text-navy outline-none focus:border-navy focus:ring-2 focus:ring-lime"
                />
              </div>
            </label>
            <label className="block">
              <span className="text-xs font-bold uppercase tracking-[0.1em] text-slate2">Email</span>
              <input
                type="email"
                value={form.email}
                onChange={(e) => updateField("email", e.target.value)}
                placeholder="nama@email.com"
                className={inputCls}
              />
            </label>
            <label className="relative block">
              <span className="text-xs font-bold uppercase tracking-[0.1em] text-slate2">Negara</span>
              <div className="relative mt-2">
                <Search size={16} className="pointer-events-none absolute left-4 top-1/2 z-10 -translate-y-1/2 text-slate2" />
                <input
                  type="text"
                  value={form.country || ""}
                  onChange={(e) => updateField("country", e.target.value)}
                  onFocus={() => setCountryOpen(true)}
                  onBlur={() => setTimeout(() => setCountryOpen(false), 150)}
                  placeholder="Cari negara..."
                  autoComplete="off"
                  role="combobox"
                  aria-label="Pilih negara"
                  className={`${inputCls} !mt-0 pl-11 pr-12`}
                />
                {countryOpen && <div className="absolute left-0 right-0 top-full z-20 mt-1 max-h-48 overflow-y-auto rounded-xl border border-line bg-white py-1 shadow-xl">{countryOptions.filter((country) => country.toLowerCase().includes(String(form.country || "").toLowerCase())).map((country) => <button type="button" key={country} onMouseDown={() => { updateField("country", country); setCountryOpen(false); }} className="block w-full px-4 py-2 text-left text-sm text-navy hover:bg-paper">{country}</button>)}</div>}
              </div>
            </label>
            <label className="block sm:col-span-2">
              <span className="text-xs font-bold uppercase tracking-[0.1em] text-slate2">Alamat Lengkap</span>
              <input
                type="text"
                value={form.address}
                onChange={(e) => updateField("address", e.target.value)}
                placeholder="Jalan, nomor rumah, RT/RW"
                className={inputCls}
              />
            </label>
            <RegionAutocomplete
              label="Provinsi"
              value={form.province}
              level="province"
              inputCls={inputCls}
              onChange={({ value, code }) => {
                updateField("province", value);
                setRegionCodes((current) => ({ ...current, province: code, city: "", district: "" }));
                updateField("city", "");
                updateField("district", "");
              }}
            />
            <RegionAutocomplete
              label="Kota/Kabupaten"
              value={form.city}
              level="city"
              parentCode={regionCodes.province}
              inputCls={inputCls}
              onChange={({ value, code }) => {
                updateField("city", value);
                setRegionCodes((current) => ({ ...current, city: code, district: "" }));
                updateField("district", "");
              }}
            />
            <RegionAutocomplete
              label="Kecamatan"
              value={form.district}
              level="district"
              parentCode={regionCodes.city}
              inputCls={inputCls}
              onChange={({ value, code }) => {
                updateField("district", value);
                setRegionCodes((current) => ({ ...current, district: code }));
              }}
            />
            <label className="block">
              <span className="text-xs font-bold uppercase tracking-[0.1em] text-slate2">Kelurahan/Desa</span>
              <input
                type="text"
                value={form.village}
                onChange={(e) => updateField("village", e.target.value)}
                placeholder="Kelurahan/Desa"
                className={inputCls}
              />
            </label>
            <div className="grid grid-cols-3 gap-3 sm:col-span-2">
              <label className="block">
                <span className="text-xs font-bold uppercase tracking-[0.1em] text-slate2">RT</span>
                <input
                  type="text"
                  value={form.rt}
                  onChange={(e) => updateField("rt", e.target.value)}
                  placeholder="001"
                  className={inputCls}
                />
              </label>
              <label className="block">
                <span className="text-xs font-bold uppercase tracking-[0.1em] text-slate2">RW</span>
                <input
                  type="text"
                  value={form.rw}
                  onChange={(e) => updateField("rw", e.target.value)}
                  placeholder="002"
                  className={inputCls}
                />
              </label>
              <label className="block">
                <span className="text-xs font-bold uppercase tracking-[0.1em] text-slate2">Kode Pos</span>
                <input
                  type="text"
                  value={form.postalCode}
                  onChange={(e) => updateField("postalCode", e.target.value)}
                  placeholder="40123"
                  className={inputCls}
                />
              </label>
            </div>
          </div>
        </div>

        {/* Latar belakang pendidikan */}
        <div className="border-t border-line pt-6">
          <h3 className="font-display text-lg font-bold text-navy">Latar belakang pendidikan</h3>
          <p className="mt-0.5 text-xs text-slate2">Informasi asal sekolah dan rencana studi di Türkiye.</p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className="block sm:col-span-2">
              <span className="text-xs font-bold uppercase tracking-[0.1em] text-slate2">
                Nama Sekolah/Universitas
              </span>
              <input
                type="text"
                value={form.school}
                onChange={(e) => updateField("school", e.target.value)}
                placeholder="Nama sekolah atau universitas"
                className={inputCls}
              />
            </label>
            <label className="block">
              <span className="text-xs font-bold uppercase tracking-[0.1em] text-slate2">
                Kota Sekolah/Universitas
              </span>
              <input
                type="text"
                value={form.schoolCity}
                onChange={(e) => updateField("schoolCity", e.target.value)}
                placeholder="Contoh: Bandung"
                className={inputCls}
              />
            </label>
            <label className="block">
              <span className="text-xs font-bold uppercase tracking-[0.1em] text-slate2">
                Status Pendidikan
              </span>
              <select
                value={form.educationStatus}
                onChange={(e) => updateField("educationStatus", e.target.value)}
                className={inputCls}
              >
                {["Siswa SMA/MA", "Lulusan SMA/MA", "Mahasiswa", "Lulusan S1", "Lainnya"].map((opt) => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="text-xs font-bold uppercase tracking-[0.1em] text-slate2">
                Target Intake
              </span>
              <select
                value={form.intake}
                onChange={(e) => updateField("intake", e.target.value)}
                className={inputCls}
              >
                {["Fall 2026", "Spring 2027", "Fall 2027", "Belum menentukan"].map((opt) => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="text-xs font-bold uppercase tracking-[0.1em] text-slate2">Jenjang</span>
              <select
                value={form.level}
                onChange={(e) => updateField("level", e.target.value)}
                className={inputCls}
              >
                {["S1", "S2", "S3", "Program bahasa"].map((opt) => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            </label>
          </div>
        </div>

        {/* Tentang kamu */}
        <div className="border-t border-line pt-6">
          <h3 className="font-display text-lg font-bold text-navy">Tentang kamu</h3>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="text-xs font-bold uppercase tracking-[0.1em] text-slate2">
                Tau TurkiUp dari mana?
              </span>
              <select
                value={form.source}
                onChange={(e) => updateField("source", e.target.value)}
                className={inputCls}
              >
                {["Instagram", "TikTok", "Website", "Teman", "YouTube", "Pencarian Google", "Lainnya"].map((opt) => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            </label>
            {form.source === "Lainnya" && (
              <label className="block">
                <span className="text-xs font-bold uppercase tracking-[0.1em] text-slate2">
                  Sumber lainnya
                </span>
                <input
                  type="text"
                  value={form.sourceOther}
                  onChange={(e) => updateField("sourceOther", e.target.value)}
                  placeholder="Tuliskan sumber informasi"
                  className={inputCls}
                />
              </label>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4 border-t border-line pt-6">
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-full bg-navy px-6 py-3 text-sm font-bold text-lime transition-transform hover:-translate-y-0.5"
          >
            <Save size={16} /> Simpan Perubahan
          </button>
          {saved && (
            <span className="inline-flex items-center gap-1.5 text-sm font-bold text-navy">
              <CheckCircle2 size={17} className="text-orange" /> Profil berhasil diperbarui.
            </span>
          )}
        </div>
      </form>
    </section>
  );
}

export function AptitudeTestSection({
  testQuota,
  nextResetDate,
  testHistory,
  loading = false,
  error = "",
  onStartTest,
  onOrderQuota,
}) {
  const navigate = useNavigate();
  const [notice, setNotice] = useState("");
  const [starting, setStarting] = useState(false);
  const [qrisModalOpen, setQrisModalOpen] = useState(false);

  useEffect(() => {
    if (!notice) return undefined;
    const timer = setTimeout(() => setNotice(""), 4500);
    return () => clearTimeout(timer);
  }, [notice]);

  const handleStart = async () => {
    if (testQuota <= 0) {
      setNotice("Kuota tes habis. Silakan order kuota tambahan atau tunggu reset 2 minggu sekali.");
      return;
    }
    setStarting(true);
    const allowed = await onStartTest();
    setStarting(false);
    if (allowed) {
      navigate("/tes-minat-bakat/test");
    }
  };

  return (
    <div className="space-y-6">
      {/* Quota Status Banner */}
      <section className="rounded-3xl bg-navy p-6 text-paper sm:p-8">
        <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-lime px-3 py-1 text-xs font-bold text-navy">
              <Sparkles size={14} /> Kuota 2 Minggu Sekali
            </span>
            <h2 className="mt-3 font-display text-2xl font-bold sm:text-3xl">
              Sisa Kuota Tes: <span className="text-lime">{testQuota}x Tersedia</span>
            </h2>
            <p className="mt-2 text-sm text-zinc-300">
              Kuota gratis otomatis diperbarui setiap 14 hari jika sudah terpakai (tidak menumpuk). Reset berikutnya:{" "}
              <strong className="text-paper">{nextResetDate}</strong>.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => setQrisModalOpen(true)}
              className="inline-flex items-center gap-2 rounded-full bg-lime px-5 py-3 text-xs font-bold text-navy transition-transform hover:-translate-y-0.5"
            >
              <ShoppingBag size={15} /> Order Kuota Tes (+3x)
            </button>
            <Link
              to="/tes-minat-bakat"
              className="inline-flex items-center gap-2 rounded-full border border-white/25 px-5 py-3 text-xs font-bold text-paper hover:bg-white/10"
            >
              Buka ArahKuliah AI <ArrowUpRight size={15} />
            </Link>
          </div>
        </div>
        {notice && (
          <p className="mt-4 rounded-2xl bg-white/10 px-4 py-3 text-xs font-bold text-lime">
            {notice}
          </p>
        )}
      </section>

      {/* Active Test Card (Database-connected RIASEC + Refleksi) */}
      <section>
        <h3 className="font-display text-xl font-bold">Tes Minat Bakat Tersedia</h3>
        <div className="mt-4 grid gap-5 md:grid-cols-2">
          <article className="flex flex-col justify-between rounded-3xl border border-line bg-white p-6">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-full bg-mint px-3 py-1 text-xs font-bold text-navy">
                  RIASEC + Refleksi AI
                </span>
                <span className="flex items-center gap-1 text-xs text-slate2">
                  <Clock size={13} /> ±10–15 menit
                </span>
              </div>
              <h4 className="mt-4 font-display text-lg font-bold text-navy">
                Pemetaan Minat, Kepribadian &amp; Rekomendasi Jurusan
              </h4>
              <p className="mt-2 text-sm leading-relaxed text-slate2">
                Mengukur 6 dimensi RIASEC dan 3 refleksi personal untuk menghasilkan 3 jurusan
                terbaik, 3 alternatif, dan Red Flag Filter langsung dari database.
              </p>
              <p className="mt-3 text-xs font-bold text-slate2">
                30 pertanyaan RIASEC + 3 refleksi terbuka
              </p>
            </div>
            <button
              type="button"
              onClick={handleStart}
              disabled={testQuota <= 0 || starting}
              className={`mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full px-4 py-3 text-xs font-bold transition-colors ${
                testQuota > 0 && !starting
                  ? "bg-navy text-lime hover:bg-navy/90"
                  : "cursor-not-allowed bg-slate-100 text-slate2"
              }`}
            >
              {starting
                ? "Membuka Tes..."
                : testQuota > 0
                  ? "Mulai Tes Sekarang (1 Kuota)"
                  : "Kuota Habis"}
            </button>
          </article>
        </div>
      </section>

      {/* Test History from Database */}
      <section className="rounded-3xl border border-line bg-white p-6 sm:p-7">
        <div className="flex items-center gap-2.5">
          <Trophy size={20} className="text-orange" />
          <h3 className="font-display text-xl font-bold">Riwayat Hasil Tes</h3>
        </div>
        {loading ? (
          <p className="mt-5 text-sm text-slate2">Memuat riwayat tes dari database...</p>
        ) : error ? (
          <p className="mt-5 text-sm text-orange">{error}</p>
        ) : testHistory.length === 0 ? (
          <div className="mt-5 rounded-2xl border border-dashed border-line bg-paper p-6 text-center">
            <p className="font-display text-base font-bold text-navy">
              Belum ada riwayat tes tersimpan
            </p>
            <p className="mt-1 text-xs text-slate2">
              Selesaikan tes RIASEC + Refleksi untuk melihat hasil dan rekomendasi jurusanmu di sini.
            </p>
          </div>
        ) : (
          <div className="mt-5 space-y-3">
            {testHistory.map((item) => (
              <div
                key={item.id}
                className="flex flex-col gap-4 rounded-2xl border border-line bg-paper p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-lime px-2.5 py-0.5 text-[11px] font-bold text-navy">
                      {item.testLabel}
                    </span>
                    <span className="text-xs font-bold text-slate2">{item.date}</span>
                    <span className="text-xs text-slate2">· #{item.shortId}</span>
                  </div>
                  <p className="mt-2 font-display text-base font-bold text-navy">{item.title}</p>
                  <p className="mt-1 text-xs font-bold text-orange">{item.resultCode}</p>
                  {item.topMajors.length > 0 && (
                    <p className="mt-1 text-xs text-slate2">
                      Rekomendasi: {item.topMajors.join(", ")}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-3 sm:flex-col sm:items-end">
                  <span className="rounded-full bg-navy px-3 py-1 text-xs font-bold text-lime">
                    {item.score}
                  </span>
                  <Link
                    to={`/tes-minat-bakat/result?id=${encodeURIComponent(item.id)}`}
                    className="text-xs font-bold text-navy underline-offset-4 hover:underline"
                  >
                    Lihat detail hasil
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <QuotaQrisModal
        open={qrisModalOpen}
        onClose={() => setQrisModalOpen(false)}
        onAdminConfirmed={async (paymentInfo) => {
          await onOrderQuota({ ...paymentInfo, skipQuotaIncrement: true });
          setNotice("Pembayaran terkonfirmasi! Kuota +3x sudah aktif.");
        }}
        onConfirmPayment={async (paymentInfo) => {
          await onOrderQuota(paymentInfo);
          setNotice("Pembayaran terkonfirmasi! Kuota +3x sudah aktif.");
        }}
      />
    </div>
  );
}

export function CalendarSection({ campuses, reminders, onToggleReminder, loading = false, error = "" }) {
  const [calendarDate, setCalendarDate] = useState(() => {
    const today = new Date();
    return new Date(today.getFullYear(), today.getMonth(), 1);
  });
  const [selectedDay, setSelectedDay] = useState(null);
  const timelineRef = useRef(null);
  const [hasMoreTimelineBelow, setHasMoreTimelineBelow] = useState(false);

  const checkTimelineScroll = () => {
    const el = timelineRef.current;
    if (!el) return;
    setHasMoreTimelineBelow(el.scrollTop + el.clientHeight < el.scrollHeight - 6);
  };

  useEffect(() => {
    checkTimelineScroll();
    window.addEventListener("resize", checkTimelineScroll);
    return () => window.removeEventListener("resize", checkTimelineScroll);
  }, [campuses]);
  const today = new Date();
  const currentYear = today.getFullYear();
  const currentMonth = today.getMonth();
  const currentDay = today.getDate();
  const calendarYear = calendarDate.getFullYear();
  const calendarMonth = calendarDate.getMonth();
  const calendarCells = useMemo(
    () => buildMonthGrid(calendarYear, calendarMonth),
    [calendarYear, calendarMonth],
  );
  const monthLabel = calendarDate.toLocaleDateString("id-ID", {
    month: "long",
    year: "numeric",
  });

  const openCampuses = useMemo(
    () => campuses.filter((c) => c.status === "Sedang Buka" || c.status === "Segera Tutup"),
    [campuses],
  );

  const eventsByDay = useMemo(() => {
    const map = {};
    campuses.forEach((c) => {
      [
        { date: c.openDate, type: "Buka" },
        { date: c.closeDate, type: "Tutup" },
      ].forEach(({ date, type }) => {
        const d = new Date(date);
        if (d.getMonth() === calendarMonth && d.getFullYear() === calendarYear) {
          const day = d.getDate();
          map[day] = map[day] || [];
          map[day].push({
            campusId: c.id,
            campus: c.name,
            logo: c.logo || "",
            type,
          });
        }
      });
    });
    return map;
  }, [campuses, calendarMonth, calendarYear]);

  if (loading) {
    return <div className="rounded-3xl border border-line bg-white p-8 text-sm text-slate2">Memuat jadwal kalender...</div>;
  }

  if (error) {
    return <div className="rounded-3xl border border-orange/30 bg-white p-8 text-sm text-orange">{error}</div>;
  }

  return (
    <div className="space-y-6">
      {/* Calendar + Timeline */}
      <div className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr]">
        <section className="rounded-3xl border border-line bg-white p-6">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-lime text-navy">
                <CalendarDays size={20} />
              </span>
              <div>
                <h2 className="font-display text-xl font-bold capitalize">Kalender Pendaftaran — {monthLabel}</h2>
                <p className="text-xs text-slate2">Klik tanggal bertanda untuk melihat agenda kampus</p>
              </div>
            </div>
            <div className="flex shrink-0 flex-wrap justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setCalendarDate(new Date(calendarYear, calendarMonth - 1, 1));
                  setSelectedDay(null);
                }}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-line text-navy transition-colors hover:border-navy hover:bg-paper"
                aria-label="Lihat bulan sebelumnya"
                title="Bulan sebelumnya"
              >
                <ChevronLeft size={17} />
              </button>
              {(calendarYear !== currentYear || calendarMonth !== currentMonth) && (
                <button
                  type="button"
                  onClick={() => {
                    setCalendarDate(new Date(currentYear, currentMonth, 1));
                    setSelectedDay(null);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-2 text-xs font-bold text-navy transition-colors hover:border-navy hover:bg-paper"
                  aria-label="Kembali ke bulan ini"
                >
                  Bulan ini
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setCalendarDate(new Date(calendarYear, calendarMonth + 1, 1));
                  setSelectedDay(null);
                }}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-line text-navy transition-colors hover:border-navy hover:bg-paper"
                aria-label="Lihat bulan selanjutnya"
                title="Bulan selanjutnya"
              >
                <ChevronRight size={17} />
              </button>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-7 gap-2 text-center">
            {DAYS_HEADER.map((day) => (
              <span key={day} className="py-1 text-xs font-bold text-slate2">
                {day}
              </span>
            ))}
            {calendarCells.map((day, idx) => {
              if (!day) return <span key={`cal-empty-${idx}`} />;
              const events = eventsByDay[day] || [];
              const openEvents = events.filter((ev) => ev.type === "Buka");
              const visibleOpenBadges =
                openEvents.length > 2 ? openEvents.slice(0, 2) : openEvents;
              const hasMoreOpen = openEvents.length > 2;
              const isSelected = selectedDay === day;
              const isToday =
                calendarYear === currentYear &&
                calendarMonth === currentMonth &&
                day === currentDay;
              return (
                <button
                  key={day}
                  type="button"
                  onClick={() => setSelectedDay(day)}
                  title={isToday ? "Hari ini" : undefined}
                  className={`relative flex h-12 flex-col items-center justify-center rounded-xl text-xs font-bold transition-colors ${
                    isSelected
                      ? "bg-navy text-lime"
                      : isToday
                      ? "bg-lime text-navy ring-2 ring-navy"
                      : events.length > 0
                      ? "bg-mint text-navy ring-1 ring-lime"
                      : "bg-paper text-navy hover:bg-mint/60"
                  }`}
                >
                  {isToday && (
                    <span
                      aria-label="Hari ini"
                      className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-orange"
                    />
                  )}
                  <span>{day}</span>
                  {openEvents.length > 0 ? (
                    <span className="mt-0.5 flex items-center justify-center -space-x-1">
                      {visibleOpenBadges.map((ev, badgeIdx) => (
                        <span
                          key={`${ev.campusId || ev.campus}-${badgeIdx}`}
                          title={`Buka: ${ev.campus}`}
                          className="grid h-3.5 w-3.5 shrink-0 place-items-center overflow-hidden rounded-full border border-white bg-white shadow-sm"
                        >
                          {ev.logo ? (
                            <img
                              src={ev.logo}
                              alt={ev.campus}
                              className="h-full w-full object-contain"
                            />
                          ) : (
                            <span className="text-[8px] font-bold leading-none text-navy">
                              {ev.campus.slice(0, 1).toUpperCase()}
                            </span>
                          )}
                        </span>
                      ))}
                      {hasMoreOpen && (
                        <span
                          title={`+${openEvents.length - 2} kampus lainnya`}
                          className="grid h-3.5 w-3.5 shrink-0 place-items-center rounded-full border border-white bg-orange text-[9px] font-bold leading-none text-white shadow-sm"
                        >
                          +
                        </span>
                      )}
                    </span>
                  ) : (
                    events.length > 0 && (
                      <span className="mt-0.5 h-1.5 w-1.5 rounded-full bg-orange" />
                    )
                  )}
                </button>
              );
            })}
          </div>

          {selectedDay && (
            <div className="mt-4 rounded-2xl bg-paper p-4">
              <p className="text-xs font-bold capitalize text-navy">Agenda {selectedDay} {monthLabel}</p>
              {(eventsByDay[selectedDay] || []).length > 0 ? (
                <ul className="mt-2 space-y-1.5">
                  {eventsByDay[selectedDay].map((ev, i) => (
                    <li key={i} className="flex items-center gap-2 text-xs text-slate2">
                      <span className="rounded-full bg-orange/15 px-2 py-0.5 font-bold text-orange">
                        {ev.type}
                      </span>
                      <span className="font-bold text-navy">{ev.campus}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-1 text-xs text-slate2">Tidak ada jadwal buka atau tutup pada tanggal ini.</p>
              )}
            </div>
          )}
        </section>

        {/* Timeline Kampus */}
        <section className="relative flex flex-col rounded-3xl border border-line bg-white p-6">
          <div className="flex items-center gap-2.5">
            <Clock size={20} className="text-orange" />
            <h3 className="font-display text-xl font-bold">Timeline Kampus Terdekat</h3>
          </div>
          <div className="relative mt-5 flex-1">
            <div
              ref={timelineRef}
              onScroll={checkTimelineScroll}
              style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
              className="max-h-[340px] space-y-3 overflow-y-auto pr-0.5 [&::-webkit-scrollbar]:hidden"
            >
              {campuses.map((campus) => (
                <div key={campus.id} className="rounded-2xl border border-line bg-paper p-4">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-display text-sm font-bold text-navy">{campus.name}</p>
                    <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-bold text-orange">
                      {campus.status}
                    </span>
                  </div>
                  <div className="mt-2 grid grid-cols-3 gap-2 text-[11px] text-slate2">
                    <div>
                      <p>Buka</p>
                      <p className="font-bold text-navy">{fmtDate(campus.openDate)}</p>
                    </div>
                    <div>
                      <p>Tutup</p>
                      <p className="font-bold text-navy">{fmtDate(campus.closeDate)}</p>
                    </div>
                    <div>
                      <p>Pengumuman</p>
                      <p className="font-bold text-navy">{fmtDate(campus.announcementDate)}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            {hasMoreTimelineBelow && (
              <div className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-center bg-gradient-to-t from-white via-white/90 to-transparent pt-6 pb-1">
                <button
                  type="button"
                  onClick={() =>
                    timelineRef.current?.scrollBy({ top: 140, behavior: "smooth" })
                  }
                  aria-label="Lihat kampus lainnya di bawah"
                  className="pointer-events-auto grid h-7 w-7 place-items-center rounded-full border border-line bg-white text-navy shadow-sm transition-transform hover:translate-y-0.5 hover:border-navy"
                >
                  <ChevronDown size={15} />
                </button>
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Daftar Kampus yang Buka di bawah Kalender */}
      <section className="rounded-3xl bg-mint p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-orange">
              Pendaftaran Aktif
            </p>
            <h3 className="mt-1 font-display text-2xl font-bold">
              Daftar Kampus yang Sedang Buka ({openCampuses.length})
            </h3>
          </div>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {openCampuses.map((campus) => {
            const isReminded = reminders.includes(campus.id);
            return (
              <article key={campus.id} className="rounded-2xl bg-white p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl border border-line bg-paper p-1.5">
                      <img src={campus.logo} alt={campus.name} className="max-h-full max-w-full object-contain" />
                    </div>
                    <div>
                      <h4 className="font-display text-base font-bold text-navy">{campus.name}</h4>
                      <p className="text-xs text-slate2">{campus.city} · {campus.type}</p>
                    </div>
                  </div>
                  <span className="rounded-full bg-lime px-2.5 py-1 text-[11px] font-bold text-navy">
                    {campus.status}
                  </span>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-3 border-t border-line pt-3 text-xs">
                  <div>
                    <p className="text-slate2">Buka – Tutup</p>
                    <p className="mt-0.5 font-bold text-navy">
                      {fmtDate(campus.openDate)} – {fmtDate(campus.closeDate)}
                    </p>
                  </div>
                  <div>
                    <p className="text-slate2">Pengumuman</p>
                    <p className="mt-0.5 font-bold text-navy">{fmtDate(campus.announcementDate)}</p>
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {campus.documents.map((doc) => (
                    <span
                      key={doc}
                      className="inline-flex items-center gap-1 rounded-full bg-paper px-2.5 py-1 text-[11px] font-bold text-slate2"
                    >
                      <FileText size={11} className="text-orange" /> {doc}
                    </span>
                  ))}
                </div>

                <div className="mt-4 flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => onToggleReminder(campus.id)}
                    className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold ${
                      isReminded ? "bg-lime text-navy" : "bg-navy text-lime"
                    }`}
                  >
                    {isReminded ? <Check size={14} /> : <Plus size={14} />}
                    {isReminded ? "Reminder Aktif" : "Pasang Reminder"}
                  </button>
                  <Link
                    to={`/universitas/${campus.slug}`}
                    className="inline-flex items-center gap-1 text-xs font-bold text-navy hover:underline"
                  >
                    Detail kampus <ArrowUpRight size={14} />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}

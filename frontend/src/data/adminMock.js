export const ADMIN_STATS = [
  { label: "Pengunjung bulan ini", value: "24.891", change: "+18,4%", tone: "lime" },
  { label: "Pendaftar baru", value: "1.284", change: "+12,8%", tone: "orange" },
  { label: "Kampus terdaftar", value: "81", change: "+6 kampus", tone: "navy" },
  { label: "Artikel terbit", value: "24", change: "+4 bulan ini", tone: "paper" },
];

export const ADMIN_SCHEDULES = [
  { university: "Ankara University", city: "Ankara", status: "Segera dibuka", date: "10 Jan 2027", tone: "orange" },
  { university: "METU", city: "Ankara", status: "Jadwal menyusul", date: "-", tone: "slate" },
  { university: "Sakarya University", city: "Sakarya", status: "Sedang buka", date: "28 Des 2026", tone: "lime" },
  { university: "İstanbul Üniversitesi", city: "İstanbul", status: "Ditutup", date: "12 Des 2026", tone: "slate" },
];

export const ADMIN_ACTIVITY = [
  { title: "Artikel baru diterbitkan", detail: "Hasil Türkiye Bursları 2026", time: "12 menit lalu", icon: "FileText" },
  { title: "Kampus diperbarui", detail: "Bilkent University", time: "1 jam lalu", icon: "Building2" },
  { title: "Pendaftaran baru", detail: "Akun TurkiUp #TU-1284", time: "2 jam lalu", icon: "UserPlus" },
  { title: "Jadwal ditambahkan", detail: "Sakarya University", time: "Kemarin", icon: "CalendarDays" },
];

export const ADMIN_NAV = [
  { label: "Dashboard", icon: "LayoutDashboard" },
  { label: "Universitas", icon: "Building2", count: "81" },
  { label: "Jurusan", icon: "GraduationCap" },
  { label: "Jadwal Pendaftaran", icon: "CalendarDays", count: "6" },
  { label: "Berita", icon: "FileText", count: "24" },
  { label: "Layanan & Harga", icon: "Tags" },
  { label: "Testimoni", icon: "MessageSquareQuote" },
  { label: "Peta Kampus", icon: "Map" },
  { label: "User", icon: "Users", count: "1.284" },
  { label: "Staff", icon: "ShieldCheck", count: "8" },
];

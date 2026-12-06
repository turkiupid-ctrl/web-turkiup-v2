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

export const ADMIN_UNIVERSITIES = [
  { name: "Ankara University", city: "Ankara", type: "Negeri", programs: 184, status: "Aktif", logo: "/logo%20univ/logo-Ankara%20University.webp" },
  { name: "Bilkent University", city: "Ankara", type: "Swasta", programs: 126, status: "Aktif", logo: "/logo%20univ/logo-Bilkent%20University.webp" },
  { name: "Boğaziçi University", city: "İstanbul", type: "Negeri", programs: 98, status: "Aktif", logo: "/logo%20univ/logo-Bo%C4%9Fazi%C3%A7i%20University.webp" },
  { name: "Hacettepe University", city: "Ankara", type: "Negeri", programs: 212, status: "Aktif", logo: "/logo%20univ/logo-Hacettepe-University.webp" },
  { name: "Istanbul Technical University", city: "İstanbul", type: "Negeri", programs: 156, status: "Draft", logo: "/logo%20univ/logo-Istanbul_Technical_University.webp" },
  { name: "Koç University", city: "İstanbul", type: "Swasta", programs: 76, status: "Aktif", logo: "/logo%20univ/logo-Ko%C3%A7_University.webp" },
];

export const ADMIN_PROGRAMS = [
  { name: "Computer Engineering", university: "METU", level: "S1", faculty: "Engineering", language: "English", tuitionSemester: 3200, status: "Aktif" },
  { name: "International Relations", university: "Ankara University", level: "S1", faculty: "Political Sciences", language: "Turkish", tuitionSemester: 1800, status: "Aktif" },
  { name: "Architecture", university: "Istanbul Technical University", level: "S1", faculty: "Architecture", language: "English", tuitionSemester: 2800, status: "Aktif" },
  { name: "Medicine", university: "Hacettepe University", level: "S1", faculty: "Medicine", language: "Turkish", tuitionSemester: 4500, status: "Aktif" },
  { name: "Business Administration", university: "Bilkent University", level: "S1", faculty: "Business", language: "English", tuitionSemester: 5200, status: "Draft" },
  { name: "Data Science", university: "Koç University", level: "S2", faculty: "Graduate School", language: "English", tuitionSemester: 6000, status: "Aktif" },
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

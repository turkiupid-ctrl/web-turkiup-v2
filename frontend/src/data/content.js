export const SITE = "https://www.turkiup.my.id";
export const WA_URL =
  "https://wa.me/6281222990164?text=Halo%20Kak%20%F0%9F%91%8B%0AMau%20nanya%20nih%20terkait%20persiapan%20kuliah%20di%20T%C3%BCrkiye%3F%20%F0%9F%87%B9%F0%9F%87%B7";

export const NAV = [
  { label: "Beranda", href: "#home" },
  {
    label: "Universitas",
    href: "/universitas",
    children: [
      { label: "Universitas", href: "/universitas" },
      { label: "Jurusan", href: "/jurusan" },
      { label: "Jadwal", href: "/jadwal" },
    ],
  },
  { label: "Berita", href: "/berita" },
  { label: "Layanan", href: "/layanan" },
  { label: "ArahKuliah AI", href: "/tes-minat-bakat" },
  { label: "Kontak", href: "#footer" },
];

export const AVATARS = [
  "/images/av_woman1.webp",
  "/images/av_man1.webp",
  "/images/av_woman2.webp",
  "/images/av_man2.webp",
  "/images/av_woman3.webp",
];

export const LEARN = [
  {
    icon: "Search",
    title: "Cari Universitas & Jurusan",
    desc: "Temukan kampus dan program studi sesuai minat dan budget kamu.",
  },
  {
    icon: "Scale",
    title: "Bandingkan Universitas",
    desc: "Bandingkan hingga 4 universitas sekaligus dalam satu layar.",
  },
  {
    icon: "Wallet",
    title: "Biaya Kuliah & Hidup",
    desc: "Estimasi biaya kuliah dan biaya hidup per kota di Turki.",
  },
  {
    icon: "GraduationCap",
    title: "Info Beasiswa",
    desc: "Pantau beasiswa seperti Türkiye Bursları beserta syaratnya.",
  },
  {
    icon: "CalendarClock",
    title: "Timeline & Reminder",
    desc: "Reminder deadline pendaftaran langsung ke WhatsApp kamu.",
  },
  {
    icon: "ListChecks",
    title: "Checklist Pendaftaran",
    desc: "Lacak dokumen dan proses pendaftaran dari awal hingga selesai.",
  },
];

export const WORKS = [
  {
    title: "Ankara University",
    type: "Ankara · Negeri",
    img: "/images/uni_ankara.webp",
    logo: "/images/logo_ankara.webp",
    founded: "1946",
    href: `${SITE}/universitas/ankara-university`,
  },
  {
    title: "METU – Middle East Technical University",
    type: "Ankara · Negeri",
    img: "/images/uni_metu.webp",
    logo: "/images/logo_metu.webp",
    founded: "1956",
    href: `${SITE}/universitas/metu-middle-east-technical-university`,
  },
  {
    title: "Sakarya University",
    type: "Sakarya · Negeri",
    img: "/images/uni_sakarya.webp",
    logo: "/images/logo_sakarya.webp",
    founded: "1992",
    href: `${SITE}/universitas/sakarya-university`,
  },
  {
    title: "Balıkesir University",
    type: "Balıkesir · Negeri",
    img: "/images/uni_balikesir.webp",
    logo: "/images/logo_balikesir.webp",
    founded: "1992",
    href: `${SITE}/universitas/balkesir-university`,
  },
  {
    title: "Eskişehir Osmangazi University",
    type: "Eskişehir · Negeri",
    img: "/images/uni_eskisehir.webp",
    logo: "/images/logo_eskisehir.webp",
    founded: "1993",
    href: `${SITE}/universitas/eskisehir-osmangazi-university`,
  },
  {
    title: "Kastamonu University",
    type: "Kastamonu · Negeri",
    img: "/images/uni_kastamonu.webp",
    logo: "/images/logo_kastamonu.webp",
    founded: "2006",
    href: `${SITE}/universitas/kastamonu-university`,
  },
];

// lat/lng: koordinat asli kampus utama (bisa disalin dari Google Maps: klik kanan titik kampus > salin koordinat).
export const MAP_CAMPUSES = [
  {
    key: "ankara",
    uni: "Ankara University",
    campus: "Tandoğan Yerleşkesi",
    lat: 39.9366892,
    lng: 32.8299673,
    city: "Ankara",
    logo: "/images/logo_ankara.webp",
    img: "/images/uni_ankara.webp",
    href: `${SITE}/universitas/ankara-university`,
  },
  {
    key: "metu",
    uni: "METU – Middle East Technical University",
    campus: "Kampüs Utama Çankaya",
    lat: 39.8755074,
    lng: 32.7855305,
    city: "Ankara",
    logo: "/images/logo_metu.webp",
    img: "/images/uni_metu.webp",
    href: `${SITE}/universitas/metu-middle-east-technical-university`,
  },
  {
    key: "sakarya",
    uni: "Sakarya University",
    campus: "Esentepe Kampüsü",
    lat: 40.7436412,
    lng: 30.3278132,
    city: "Sakarya",
    logo: "/images/logo_sakarya.webp",
    img: "/images/uni_sakarya.webp",
    href: `${SITE}/universitas/sakarya-university`,
  },
  {
    key: "balikesir",
    uni: "Balıkesir University",
    campus: "Çağış Yerleşkesi",
    lat: 39.5418043,
    lng: 28.0074147,
    city: "Balıkesir",
    logo: "/images/logo_balikesir.webp",
    img: "/images/uni_balikesir.webp",
    href: `${SITE}/universitas/balkesir-university`,
  },
  {
    key: "eskisehir",
    uni: "Eskişehir Osmangazi University",
    campus: "Meşelik Yerleşkesi",
    lat: 39.7485483,
    lng: 30.4761351,
    city: "Eskişehir",
    logo: "/images/logo_eskisehir.webp",
    img: "/images/uni_eskisehir.webp",
    href: `${SITE}/universitas/eskisehir-osmangazi-university`,
  },
  {
    key: "kastamonu",
    uni: "Kastamonu University",
    campus: "Kuzeykent Kampüsü",
    lat: 41.4333836,
    lng: 33.7650975,
    city: "Kastamonu",
    logo: "/images/logo_kastamonu.webp",
    img: "/images/uni_kastamonu.webp",
    href: `${SITE}/universitas/kastamonu-university`,
  },
];

// Isi open/close (format "YYYY-MM-DD"); status Sedang Buka / Segera Dibuka / Ditutup dihitung otomatis.
export const SCHEDULE = [
  {
    uni: "Ankara University",
    city: "Ankara · Negeri",
    initials: "AU",
    open: null,
    close: null,
    href: `${SITE}/universitas/ankara-university`,
  },
  {
    uni: "METU – Middle East Technical University",
    city: "Ankara · Negeri",
    initials: "MT",
    open: null,
    close: null,
    href: `${SITE}/universitas/metu-middle-east-technical-university`,
  },
  {
    uni: "Sakarya University",
    city: "Sakarya · Negeri",
    initials: "SU",
    open: null,
    close: null,
    href: `${SITE}/universitas/sakarya-university`,
  },
  {
    uni: "Balıkesir University",
    city: "Balıkesir · Negeri",
    initials: "BU",
    open: null,
    close: null,
    href: `${SITE}/universitas/balkesir-university`,
  },
  {
    uni: "Eskişehir Osmangazi University",
    city: "Eskişehir · Negeri",
    initials: "EO",
    open: null,
    close: null,
    href: `${SITE}/universitas/eskisehir-osmangazi-university`,
  },
  {
    uni: "Kastamonu University",
    city: "Kastamonu · Negeri",
    initials: "KU",
    open: null,
    close: null,
    href: `${SITE}/universitas/kastamonu-university`,
  },
];

export const PACKAGES = [
  {
    id: "notaris",
    name: "Jasa Cap Notaris",
    price: "Rp 50.000",
    note: "Cap notaris untuk legalisasi dokumen",
    icon: "Stamp",
    cta: "Beli Layanan",
    href: `${SITE}/checkout?product=jasa-cap-notaris`,
    features: [
      "Cap notaris dokumen",
      "Untuk kebutuhan legalisasi",
      "Checkout online",
      "Pembayaran aman",
    ],
  },
  {
    id: "gratis",
    name: "Akun TurkiUp",
    price: "Gratis",
    note: "Untuk semua calon mahasiswa Indonesia",
    icon: "Star",
    popular: true,
    cta: "Buat Sekarang",
    href: `${SITE}/register`,
    features: [
      "Cari universitas & jurusan",
      "Bandingkan hingga 4 kampus",
      "Simpan universitas favorit",
      "Reminder deadline via WhatsApp",
      "Checklist pendaftaran pribadi",
    ],
  },
  {
    id: "apostille",
    name: "Jasa Apostille Reguler",
    price: "Rp 700.000",
    note: "Pengurusan apostille reguler dokumen",
    icon: "FileCheck2",
    cta: "Beli Layanan",
    href: `${SITE}/checkout?product=jasa-apostile-reguler`,
    features: [
      "Pengurusan apostille reguler",
      "Untuk dokumen pendaftaran",
      "Checkout online",
      "Pembayaran aman",
    ],
  },
];

export const CLIENTS = [
  { icon: "Building2", label: "200+ universitas" },
  { icon: "BadgeCheck", label: "data terverifikasi" },
  { icon: "Columns4", label: "bandingkan 4 kampus" },
  { icon: "BellRing", label: "reminder WhatsApp" },
  { icon: "ClipboardCheck", label: "checklist pendaftaran" },
  { icon: "Gift", label: "gratis untuk pengguna" },
];

export const TESTIMONIALS = [
  {
    quote:
      "TurkiUp menyelamatkan saya dari kebingungan. Semua info universitas ada di satu tempat dengan sumber yang jelas — saya jadi percaya diri memilih.",
    name: "Aisyah Putri",
    role: "Diterima di Istanbul University",
    initials: "AP",
  },
  {
    quote:
      "Reminder deadline via WhatsApp-nya luar biasa. Saya tidak pernah melewatkan jadwal pendaftaran, bahkan saat sibuk ujian.",
    name: "Rizky Pratama",
    role: "Calon mahasiswa S2 Ankara",
    initials: "RP",
  },
  {
    quote:
      "Fitur bandingkan universitas sangat membantu. Saya bisa lihat biaya hidup dan kuliah beberapa kampus sebelum memutuskan.",
    name: "Salsabila Rahma",
    role: "Diterima di Bogazici University",
    initials: "SR",
  },
  {
    quote:
      "Akhirnya ada platform info kuliah Turki dalam Bahasa Indonesia. Gratis pula — ini sangat membantu keluarga saya.",
    name: "Dimas Arya",
    role: "Calon mahasiswa S1 Yildiz Technical",
    initials: "DA",
  },
  {
    quote:
      "Checklist pendaftarannya bikin proses administrasi jauh lebih teratur. Semua dokumen selesai tepat waktu.",
    name: "Nadia Kusuma",
    role: "Diterima di METU Ankara",
    initials: "NK",
  },
];

export const SARA_POINTS = [
  { icon: "BookOpenCheck", label: "Informasi Lengkap" },
  { icon: "ShieldCheck", label: "Data Transparan" },
  { icon: "BellRing", label: "Reminder WhatsApp" },
  { icon: "Gift", label: "Gratis untuk Pengguna" },
];

export const FOOTER_COLS = [
  {
    title: "Jelajahi",
    links: [
      { label: "Universitas", href: `${SITE}/universitas` },
      { label: "Jurusan", href: `${SITE}/jurusan` },
      { label: "Timeline Pendaftaran", href: `${SITE}/timeline-univ` },
      { label: "Berita & Beasiswa", href: "/berita", internal: true },
      { label: "Daftar Akun", href: `${SITE}/register` },
    ],
  },
  {
    title: "Layanan",
    links: [
      {
        label: "Jasa Apostille Reguler",
        href: `${SITE}/checkout?product=jasa-apostile-reguler`,
      },
      {
        label: "Jasa Cap Notaris",
        href: `${SITE}/checkout?product=jasa-cap-notaris`,
      },
      { label: "Chat WhatsApp", href: WA_URL },
      {
        label: "Gabung Circle",
        href: "https://chat.whatsapp.com/Fia4WiCjNVBL295siirlHs",
      },
    ],
  },
];

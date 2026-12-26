-- Tabel majors untuk menyimpan referensi jurusan kuliah berbasis RIASEC (Hybrid Supabase + fallback JSON)
create table if not exists public.majors (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  category text not null,
  riasec_code text not null,
  key_subjects text[] not null default '{}',
  ideal_for text not null,
  red_flags text not null,
  career_prospects text[] not null default '{}',
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_majors_riasec_code on public.majors (riasec_code);

alter table public.majors enable row level security;

drop policy if exists "Public can read majors" on public.majors;
create policy "Public can read majors"
  on public.majors for select
  to anon, authenticated
  using (true);

drop policy if exists "Authenticated users can manage majors" on public.majors;
create policy "Authenticated users can manage majors"
  on public.majors for all
  to authenticated
  using (true)
  with check (true);

insert into public.majors (name, category, riasec_code, key_subjects, ideal_for, red_flags, career_prospects)
values
  (
    'Teknik Informatika / Ilmu Komputer',
    'Teknologi & Rekayasa',
    'I-R-C',
    array['Algoritma & Struktur Data', 'Matematika Diskrit', 'Sistem Operasi', 'Basis Data', 'Kecerdasan Buatan'],
    'Siswa yang suka memecahkan teka-teki logika, membangun sistem digital, dan nyaman belajar mandiri di depan komputer.',
    'Tidak cocok jika sangat membenci matematika logika, debugging kode berjam-jam, atau duduk lama menghadapi error teknis.',
    array['Software Engineer', 'Data Scientist', 'AI/ML Engineer', 'Cloud Architect']
  ),
  (
    'Sistem Informasi',
    'Teknologi & Bisnis',
    'I-E-C',
    array['Analisis & Perancangan Sistem', 'Manajemen Proyek TI', 'Basis Data', 'Enterprise Resource Planning', 'UI/UX'],
    'Siswa yang tertarik menjembatani teknologi dan kebutuhan bisnis, suka analisis proses kerja, dan kolaborasi tim.',
    'Tidak cocok jika menghindari dokumentasi sistem, presentasi bisnis, atau dasar-dasar pemrograman.',
    array['System Analyst', 'IT Product Manager', 'Business Intelligence Analyst', 'IT Consultant']
  ),
  (
    'Desain Komunikasi Visual (DKV)',
    'Seni & Desain',
    'A-E-I',
    array['Tipografi', 'Desain Grafis & Branding', 'Ilustrasi Digital', 'UI/UX Design', 'Fotografi & Videografi'],
    'Siswa yang ekspresif secara visual, peka terhadap estetika, dan senang menyampaikan pesan lewat karya kreatif.',
    'Tidak cocok jika tidak tahan revisi berulang dari klien, deadline ketat, atau enggan menerima kritik subjektif atas karya.',
    array['UI/UX Designer', 'Brand Strategist', 'Art Director', 'Motion Designer']
  ),
  (
    'Arsitektur',
    'Desain & Rekayasa',
    'A-R-I',
    array['Studio Perancangan Arsitektur', 'Struktur & Konstruksi Bangunan', 'Sejarah Arsitektur', 'Pemodelan 3D/CAD', 'Fisika Bangunan'],
    'Siswa yang menggabungkan imajinasi ruang, estetika visual, dan pemahaman teknis bangunan nyata.',
    'Tidak cocok jika tidak siap dengan tugas studio begadang, maket fisik, revisi desain intensif, dan perhitungan struktur dasar.',
    array['Arsitek', 'Urban Designer', 'Interior Architect', 'BIM Specialist']
  ),
  (
    'Psikologi',
    'Sosial & Humaniora',
    'S-I-A',
    array['Psikologi Perkembangan', 'Statistika Psikologi', 'Psikodiagnostika', 'Psikologi Klinis', 'Metode Penelitian'],
    'Siswa yang empatik, suka mendengarkan cerita orang lain, penasaran dengan perilaku manusia, dan tekun membaca riset.',
    'Tidak cocok jika menghindari statistika penelitian, bacaan jurnal ilmiah yang padat, atau mudah kewalahan secara emosional.',
    array['HR People Partner', 'UX Researcher', 'Konselor Pendidikan', 'Psikolog Klinis (dengan profesi)']
  ),
  (
    'Ilmu Komunikasi',
    'Sosial & Media',
    'A-S-E',
    array['Public Relations', 'Jurnalistik & Penulisan Kreatif', 'Komunikasi Massa', 'Strategi Kampanye Digital', 'Produksi Media'],
    'Siswa yang artikulatif, suka bercerita, aktif berdiskusi, dan tertarik pada media, branding, atau hubungan masyarakat.',
    'Tidak cocok jika sangat menghindari berbicara di depan umum, kerja cepat mengikuti tren media, atau wawancara lapangan.',
    array['Public Relations Specialist', 'Content Strategist', 'Media Planner', 'Corporate Communications']
  ),
  (
    'Manajemen Bisnis',
    'Ekonomi & Bisnis',
    'E-C-S',
    array['Manajemen Pemasaran', 'Akuntansi Manajemen', 'Perilaku Organisasi', 'Manajemen Keuangan', 'Strategi Bisnis'],
    'Siswa yang komunikatif, senang memimpin tim, tertarik membaca peluang pasar, dan nyaman mengambil keputusan.',
    'Tidak cocok jika sangat menghindari presentasi di depan umum, negosiasi, atau analisis laporan keuangan dasar.',
    array['Product Manager', 'Business Development', 'Management Trainee', 'Entrepreneur']
  ),
  (
    'Akuntansi',
    'Ekonomi & Bisnis',
    'C-I-E',
    array['Akuntansi Keuangan', 'Audit & Asuransi', 'Perpajakan', 'Sistem Informasi Akuntansi', 'Analisis Laporan Keuangan'],
    'Siswa yang teliti terhadap angka, menyukai aturan yang jelas, terstruktur, dan rapi dalam mengelola data.',
    'Tidak cocok jika cepat bosan dengan pekerjaan detail, regulasi yang terus berubah, atau alergi terhadap angka dan spreadsheet.',
    array['Auditor', 'Tax Consultant', 'Financial Controller', 'Corporate Finance Analyst']
  ),
  (
    'Teknik Sipil',
    'Teknologi & Rekayasa',
    'R-I-C',
    array['Mekanika Teknik', 'Struktur Beton & Baja', 'Geoteknik', 'Hidrologi', 'Manajemen Konstruksi'],
    'Siswa yang suka hal konkret di lapangan, fisika terapan, dan melihat hasil rancangan berdiri nyata.',
    'Tidak cocok jika menghindari fisika mekanika, kalkulus teknik, atau tidak siap dengan kondisi kerja proyek lapangan.',
    array['Structural Engineer', 'Project Manager Konstruksi', 'Site Engineer', 'Quantity Surveyor']
  ),
  (
    'Kedokteran / Kesehatan Masyarakat',
    'Kesehatan & Sains',
    'I-S-R',
    array['Anatomi & Fisiologi', 'Biokimia', 'Farmakologi', 'Epidemiologi', 'Keterampilan Klinis'],
    'Siswa yang kuat di Biologi/Kimia, memiliki empati tinggi untuk menolong pasien, dan tahan belajar jangka panjang.',
    'Tidak cocok jika menghindari hafalan istilah medis yang masif, jadwal praktik padat, atau tidak nyaman dengan kondisi klinis.',
    array['Dokter Umum/Spesialis', 'Peneliti Kesehatan', 'Health Policy Analyst', 'Hospital Manager']
  ),
  (
    'Ilmu Hukum',
    'Hukum & Kebijakan',
    'E-S-C',
    array['Hukum Perdata', 'Hukum Pidana', 'Hukum Tata Negara', 'Hukum Bisnis', 'Argumentasi & Perancangan Kontrak'],
    'Siswa yang kritis, suka berdebat berbasis argumen logis, teliti membaca aturan, dan tertarik membela keadilan atau bisnis.',
    'Tidak cocok jika sangat membenci membaca teks regulasi panjang, hafalan pasal/doktrin, dan analisis kasus tertulis.',
    array['Corporate Lawyer', 'Legal Counsel', 'Notaris', 'Diplomat / Analis Kebijakan']
  ),
  (
    'Hubungan Internasional',
    'Sosial & Politik',
    'E-S-A',
    array['Politik Global', 'Diplomasi & Negosiasi', 'Ekonomi Politik Internasional', 'Hukum Internasional', 'Bahasa Asing'],
    'Siswa yang tertarik isu global, budaya lintas negara, negosiasi, dan fasih berkomunikasi dalam bahasa asing.',
    'Tidak cocok jika menghindari membaca berita/jurnal politik global dalam bahasa Inggris dan menulis esai analisis panjang.',
    array['Diplomat', 'International NGO Specialist', 'Global Trade Analyst', 'Policy Researcher']
  )
on conflict (name) do nothing;

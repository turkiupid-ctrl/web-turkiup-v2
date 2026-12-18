-- Tabel majors untuk menyimpan referensi jurusan kuliah berbasis RIASEC
create table if not exists public.majors (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null,
  riasec_code text not null,
  key_subjects text[] not null default '{}',
  ideal_for text not null,
  red_flags text not null,
  career_prospects text[] not null default '{}',
  created_at timestamptz not null default now()
);

create index if not exists idx_majors_riasec_code on public.majors (riasec_code);

insert into public.majors (name, category, riasec_code, key_subjects, ideal_for, red_flags, career_prospects)
values
  (
    'Teknik Informatika / Ilmu Komputer',
    'Teknologi & Rekayasa',
    'I-R-C',
    array['Algoritma & Struktur Data', 'Matematika Diskrit', 'Sistem Operasi', 'Basis Data', 'Jaringan Komputer'],
    'Siswa yang suka memecahkan teka-teki logika, membangun sistem digital, dan nyaman belajar mandiri di depan komputer.',
    'Tidak cocok jika sangat membenci matematika logika, debugging kode berjam-jam, atau duduk lama menghadapi error teknis.',
    array['Software Engineer', 'Data Scientist', 'AI/ML Engineer', 'Cloud Architect']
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
    'Psikologi',
    'Sosial & Humaniora',
    'S-I-A',
    array['Psikologi Perkembangan', 'Statistika Psikologi', 'Psikodiagnostika', 'Psikologi Klinis', 'Metode Penelitian'],
    'Siswa yang empatik, suka mendengarkan cerita orang lain, penasaran dengan perilaku manusia, dan tekun membaca riset.',
    'Tidak cocok jika menghindari statistika penelitian, bacaan jurnal ilmiah yang padat, atau mudah kewalahan secara emosional.',
    array['HR People Partner', 'UX Researcher', 'Konselor Pendidikan', 'Psikolog Klinis (dengan profesi)']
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
  );

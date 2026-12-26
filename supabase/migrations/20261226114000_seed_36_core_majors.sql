-- Menambahkan 24 jurusan inti (total 36 jurusan unik di public.majors) agar cakupan RIASEC & jurusan populer di Turki merata
insert into public.majors (name, category, riasec_code, key_subjects, ideal_for, red_flags, career_prospects)
values
  (
    'Teknik Elektro',
    'Teknologi & Rekayasa',
    'R-I-C',
    array['Rangkaian Listrik', 'Elektronika Analog & Digital', 'Sistem Kendali', 'Mikrokontroler & IoT', 'Telekomunikasi'],
    'Siswa yang menyukai fisika kelistrikan, perangkat keras, robotika, dan merancang sistem otomasi nyata.',
    'Tidak cocok jika sangat menghindari fisika medan elektromagnetik, kalkulus lanjut, dan praktikum laboratorium rangkaian.',
    array['Electrical Engineer', 'Embedded Systems Engineer', 'Automation Engineer', 'Power Systems Specialist']
  ),
  (
    'Teknik Mesin',
    'Teknologi & Rekayasa',
    'R-I-E',
    array['Termodinamika', 'Mekanika Fluida', 'Desain Mesin CAD', 'Material Teknik', 'Proses Manufaktur'],
    'Siswa yang tertarik pada mesin, otomotif, energi, dan cara kerja sistem mekanis secara fisik.',
    'Tidak cocok jika tidak menyukai gambar teknik, perhitungan fisika mekanika intensif, dan lingkungan bengkel/pabrik.',
    array['Mechanical Engineer', 'Manufacturing Engineer', 'HVAC Engineer', 'R&D Automotive Engineer']
  ),
  (
    'Teknik Industri',
    'Teknologi & Rekayasa',
    'E-I-C',
    array['Riset Operasi', 'Manajemen Rantai Pasok', 'Ergonomi Industri', 'Pengendalian Kualitas', 'Simulasi Sistem'],
    'Siswa yang suka efisiensi sistem, menggabungkan logika teknik dengan manajemen proses bisnis dan manusia.',
    'Tidak cocok jika hanya ingin ngoding/merakit alat tanpa mengurus alur kerja, statistik operasional, dan koordinasi tim.',
    array['Supply Chain Analyst', 'Operations Manager', 'Process Improvement Engineer', 'Business Analyst']
  ),
  (
    'Teknik Kimia',
    'Teknologi & Rekayasa',
    'I-R-C',
    array['Neraca Massa & Energi', 'Termodinamika Kimia', 'Operasi Teknik Kimia', 'Reaktor Kimia', 'Keselamatan Proses'],
    'Siswa yang kuat di Kimia dan Matematika serta tertarik mengubah bahan baku menjadi produk industri bernilai.',
    'Tidak cocok jika menghindari kimia reaksi, perhitungan proses berantai, atau tidak nyaman dengan standar keselamatan pabrik.',
    array['Process Engineer', 'Petrochemical Engineer', 'Quality Assurance Lead', 'Environmental Process Specialist']
  ),
  (
    'Sains Data & Statistika',
    'Teknologi & Sains',
    'I-C-R',
    array['Statistika Matematis', 'Machine Learning', 'Pemrograman Python & R', 'Basis Data Analitik', 'Visualisasi Data'],
    'Siswa yang gemar mengolah angka, mencari pola tersembunyi dalam data besar, dan berpikir objektif berbasis bukti.',
    'Tidak cocok jika cepat bosan dengan pembersihan data, matematika probabilitas, dan analisis statistik mendalam.',
    array['Data Scientist', 'Data Analyst', 'Quantitative Analyst', 'Machine Learning Engineer']
  ),
  (
    'Teknik Dirgantara / Penerbangan',
    'Teknologi & Rekayasa',
    'R-I-C',
    array['Aerodinamika', 'Mekanika Terbang', 'Propulsi Pesawat', 'Struktur Ringan', 'Sistem Avionik'],
    'Siswa yang terpesona dunia aviasi, pesawat terbang, satelit, dan memiliki ketekunan tinggi pada fisika presisi.',
    'Tidak cocok jika menghindari fisika mekanika tingkat lanjut, simulasi matematis kompleks, dan standar presisi ketat.',
    array['Aerospace Engineer', 'Avionics Engineer', 'Flight Test Analyst', 'Propulsion Systems Engineer']
  ),
  (
    'Kedokteran Gigi',
    'Kesehatan & Sains',
    'I-R-S',
    array['Anatomi Kepala & Leher', 'Material Kedokteran Gigi', 'Patologi Mulut', 'Konservasi Gigi', 'Praktik Klinis'],
    'Siswa yang teliti dengan keterampilan tangan halus, tertarik ilmu medis, dan sabar menangani pasien satu per satu.',
    'Tidak cocok jika tangan mudah gemetar untuk tindakan presisi, tidak nyaman melihat darah/prosedur mulut, atau menghindari biologi medis.',
    array['Dokter Gigi', 'Dokter Gigi Spesialis', 'Peneliti Kesehatan Gigi', 'Klinik Dental Entrepreneur']
  ),
  (
    'Farmasi',
    'Kesehatan & Sains',
    'I-C-S',
    array['Kimia Farmasi', 'Farmakologi', 'Formulasi Sediaan Obat', 'Biologi Molekuler', 'Farmasi Klinis'],
    'Siswa yang teliti, menyukai kimia dan biologi, serta tertarik meracik, menguji, dan memastikan keamanan obat.',
    'Tidak cocok jika menghindari hafalan senyawa obat, praktikum laboratorium kimia berjam-jam, dan aturan regulasi dosis.',
    array['Apoteker Klinis', 'Formulator Industri Farmasi', 'Regulatory Affairs Specialist', 'Medical Science Liaison']
  ),
  (
    'Ilmu Keperawatan',
    'Kesehatan & Sains',
    'S-R-I',
    array['Anatomi & Fisiologi', 'Keperawatan Medikal Bedah', 'Komunikasi Terapeutik', 'Farmakologi Dasar', 'Praktik Klinik Rumah Sakit'],
    'Siswa yang sangat peduli pada kondisi fisik & emosional pasien, sigap bertindak, dan tahan kerja tim di rumah sakit.',
    'Tidak cocok jika tidak tahan jadwal shift, kondisi darurat medis, atau kontak langsung merawat luka dan pasien sakit.',
    array['Perawat Profesional', 'Nurse Educator', 'Manajer Layanan Keperawatan', 'Perawat Kesehatan Kerja']
  ),
  (
    'Ilmu Gizi',
    'Kesehatan & Sains',
    'S-I-C',
    array['Biokimia Gizi', 'Dietetik Klinis', 'Gizi Masyarakat', 'Keamanan Pangan', 'Konseling Gizi'],
    'Siswa yang tertarik hubungan makanan dengan kesehatan tubuh, senang mengedukasi orang lain, dan suka sains terapan.',
    'Tidak cocok jika menghindari biokimia metabolisme, penghitungan kalori/nutrisi detail, atau konseling perubahan perilaku.',
    array['Ahli Gizi Klinis (Dietitian)', 'Food Quality & Nutrition Specialist', 'Konsultan Gizi Olahraga', 'Peneliti Pangan']
  ),
  (
    'Bioteknologi',
    'Sains & Riset',
    'I-R-S',
    array['Genetika Molekuler', 'Mikrobiologi', 'Rekayasa Bioproses', 'Bioinformatika', 'Kultur Jaringan'],
    'Siswa yang penasaran dengan riset laboratorium biologi modern, rekayasa genetika, dan inovasi pangan atau kesehatan.',
    'Tidak cocok jika tidak sabar dengan eksperimen riset yang butuh pengulangan lama dan analisis jurnal ilmiah berbahasa Inggris.',
    array['Biotech Researcher', 'Bioinformatics Analyst', 'Quality Control Biopharma', 'R&D Pangan & Pertanian']
  ),
  (
    'Ekonomi Pembangunan & Keuangan Syariah',
    'Ekonomi & Bisnis',
    'C-I-E',
    array['Ekonomi Makro & Mikro', 'Ekonometrika', 'Fiqih Muamalah & Perbankan Syariah', 'Kebijakan Fiskal', 'Pasar Modal'],
    'Siswa yang tertarik membaca tren ekonomi negara, keuangan etis/syariah, dan analisis kebijakan berbasis data.',
    'Tidak cocok jika menghindari matematika ekonomi, grafik makroekonomi, dan analisis data statistik ekonometrika.',
    array['Economic Analyst', 'Islamic Finance Specialist', 'Policy Researcher', 'Investment Risk Analyst']
  ),
  (
    'Perdagangan Internasional & Logistik',
    'Ekonomi & Bisnis',
    'E-C-R',
    array['Ekspor Impor & Kepabeanan', 'Manajemen Logistik Global', 'Hukum Perdagangan Internasional', 'Rantai Pasok Maritim', 'Negosiasi Bisnis'],
    'Siswa yang dinamis, tertarik bisnis lintas negara, pergerakan barang global, dan negosiasi komersial.',
    'Tidak cocok jika tidak suka mengurus dokumen regulasi ekspor-impor yang detail dan koordinasi operasional cepat.',
    array['Export-Import Manager', 'Global Logistics Coordinator', 'Freight Forwarding Specialist', 'Trade Compliance Analyst']
  ),
  (
    'Pemasaran Digital & Bisnis Kreatif',
    'Ekonomi & Bisnis',
    'E-A-S',
    array['Strategi Pemasaran Digital', 'Perilaku Konsumen', 'Manajemen Merek', 'Analitik Media Sosial', 'Kewirausahaan'],
    'Siswa yang peka tren pasar, kreatif membuat kampanye, komunikatif, dan suka melihat pertumbuhan penjualan atau audiens.',
    'Tidak cocok jika enggan mengejar target angka penjualan/KPI, atau cepat stres menghadapi perubahan algoritma dan tren pasar.',
    array['Digital Marketing Strategist', 'Brand Manager', 'Growth Marketer', 'E-Commerce Lead']
  ),
  (
    'Studi Islam / Teologi (Ilahiyat)',
    'Humaniora & Keislaman',
    'S-A-I',
    array['Tafsir & Hadis', 'Filsafat Islam & Pemikiran', 'Bahasa Arab & Turki Klasik', 'Sejarah Peradaban Islam', 'Psikologi & Sosiologi Agama'],
    'Siswa yang gemar mendalami teks keagamaan, pemikiran filosofis, bahasa klasik, dan ingin berkontribusi di bidang dakwah atau pendidikan.',
    'Tidak cocok jika menghindari hafalan & analisis teks Arab klasik yang intensif, serta diskusi pemikiran teologis yang mendalam.',
    array['Akademisi & Peneliti Keislaman', 'Pendidik / Dosen', 'Konselor Keluarga & Komunitas', 'Penulis & Penerjemah Karya Klasik']
  ),
  (
    'Sastra & Bahasa Turki / Linguistik',
    'Bahasa & Sastra',
    'A-S-I',
    array['Tata Bahasa & Semantik', 'Kesusastraan Klasik & Modern', 'Penerjemahan Lintas Bahasa', 'Budaya & Sejarah Masyarakat', 'Keterampilan Menulis Akademik'],
    'Siswa yang mencintai bahasa asing, membaca karya sastra, peka terhadap nuansa budaya, dan menikmati menerjemahkan ide.',
    'Tidak cocok jika malas membaca buku/artikel panjang dalam bahasa asing dan kurang teliti pada struktur tata bahasa.',
    array['Penerjemah & Interpreter', 'Pengajar Bahasa Asing', 'Spesialis Kebudayaan & Diplomasi', 'Editor & Penulis Konten Global']
  ),
  (
    'Ilmu Politik & Administrasi Publik',
    'Sosial & Politik',
    'E-S-I',
    array['Teori Politik & Pemerintahan', 'Kebijakan Publik', 'Tata Kelola Pemerintahan', 'Politik Komparatif', 'Metode Riset Sosial'],
    'Siswa yang mengikuti isu pemerintahan, suka berdiskusi tentang kebijakan publik, kepemimpinan, dan tata kelola masyarakat.',
    'Tidak cocok jika sangat menghindari bacaan teori politik, penulisan esai argumentatif, dan dinamika perdebatan opini.',
    array['Analis Kebijakan Publik', 'Konsultan Pemerintahan', 'Staf Ahli Parlemen / NGO', 'Public Affairs Specialist']
  ),
  (
    'Sosiologi',
    'Sosial & Humaniora',
    'S-I-A',
    array['Teori Sosiologi Klasik & Modern', 'Metode Penelitian Kualitatif & Kuantitatif', 'Perubahan Sosial', 'Sosiologi Perkotaan', 'Analisis Komunitas'],
    'Siswa yang suka mengamati fenomena masyarakat, mewawancarai orang dari berbagai latar belakang, dan meneliti akar masalah sosial.',
    'Tidak cocok jika tidak nyaman melakukan riset lapangan, wawancara masyarakat, dan menyusun laporan analisis sosial panjang.',
    array['Social Researcher', 'CSR & Community Development Specialist', 'UX/Consumer Insights Researcher', 'NGO Program Officer']
  ),
  (
    'Pendidikan & Keguruan',
    'Pendidikan',
    'S-A-E',
    array['Psikologi Pendidikan', 'Pengembangan Kurikulum', 'Metodologi Pengajaran', 'Evaluasi Pembelajaran', 'Teknologi Pendidikan'],
    'Siswa yang sabar membimbing orang lain, senang menjelaskan konsep rumit agar mudah dipahami, dan peduli masa depan generasi muda.',
    'Tidak cocok jika cepat kehilangan kesabaran saat mengajar berulang kali atau enggan menyiapkan rencana pembelajaran terstruktur.',
    array['Guru / Pendidik Profesional', 'Instructional Designer', 'EdTech Curriculum Specialist', 'Konsultan Pendidikan']
  ),
  (
    'Desain Produk Industri',
    'Seni & Desain',
    'A-R-E',
    array['Sketsa & Konsep Produk', 'Ergonomi & Material', 'Pemodelan 3D & Prototipe', 'Proses Manufaktur Desain', 'Desain Berkelanjutan'],
    'Siswa yang suka memadukan estetika bentuk dengan fungsi benda fisik sehari-hari, mulai dari sketsa hingga membuat purwarupa.',
    'Tidak cocok jika tidak tahan membuat model fisik berulang, revisi bentuk, dan memahami batasan material produksi.',
    array['Industrial Product Designer', '3D & Prototyping Specialist', 'Packaging Designer', 'Design Entrepreneur']
  ),
  (
    'Desain Interior',
    'Seni & Desain',
    'A-R-E',
    array['Tata Ruang & Pencahayaan', 'Material & Tekstil Interior', 'Gambar Kerja CAD & 3D Render', 'Psikologi Ruang', 'Manajemen Proyek Interior'],
    'Siswa yang peka terhadap komposisi ruang, warna, pencahayaan, dan ingin menciptakan ruangan yang nyaman sekaligus estetis.',
    'Tidak cocok jika enggan mengurus detail ukuran teknis di proyek renovasi, koordinasi vendor, dan revisi klien.',
    array['Interior Designer', 'Spatial & Exhibition Designer', 'Furniture Designer', '3D Architectural Visualizer']
  ),
  (
    'Perfilman, Televisi & Media Digital',
    'Seni & Media',
    'A-E-R',
    array['Penyutradaraan & Penulisan Skenario', 'Sinematografi & Tata Kamera', 'Penyuntingan Video & Suara', 'Produksi Media Digital', 'Manajemen Produksi'],
    'Siswa yang imajinatif dalam bercerita secara audio-visual, suka kerja tim produksi lapangan, dan paham bahasa visual modern.',
    'Tidak cocok jika tidak siap dengan jadwal syuting panjang, kerja tim di bawah tekanan waktu, dan proses editing yang detail.',
    array['Film/Video Director', 'Video Editor & Colorist', 'Creative Producer', 'Digital Content Producer']
  ),
  (
    'Pariwisata & Manajemen Perhotelan',
    'Pariwisata & Layanan',
    'E-S-C',
    array['Manajemen Operasional Hotel', 'Hospitality & Layanan Tamu', 'Manajemen Destinasi Wisata', 'Event Management', 'Komunikasi Lintas Budaya'],
    'Siswa yang ramah, cekatan melayani orang dari berbagai negara, suka industri travel/event, dan terorganisir dalam operasional.',
    'Tidak cocok jika tidak nyaman menghadapi komplain pelanggan secara langsung atau tidak siap bekerja di akhir pekan/musim liburan.',
    array['Hotel Operations Manager', 'Event & MICE Specialist', 'Destination Marketing Manager', 'Hospitality Entrepreneur']
  ),
  (
    'Agroteknologi & Kehutanan',
    'Pertanian & Lingkungan',
    'R-I-S',
    array['Ilmu Tanah & Klimatologi', 'Teknologi Budidaya Tanaman', 'Ekologi Hutan & Konservasi', 'Smart Farming & Irigasi', 'Pengendalian Hama Terpadu'],
    'Siswa yang menyukai alam, kegiatan luar ruangan, ketahanan pangan, dan penerapan teknologi untuk pertanian atau kelestarian lingkungan.',
    'Tidak cocok jika sangat menghindari kerja lapangan di kebun/hutan, panas matahari, dan pengamatan biologis jangka panjang.',
    array['Agronomist', 'Smart Farming Specialist', 'Environmental & Forestry Consultant', 'Agribusiness Manager']
  )
on conflict (name) do nothing;

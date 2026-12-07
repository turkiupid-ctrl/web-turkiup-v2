export const RIASEC_META = {
  R: {
    code: "R",
    name: "Realistic",
    label: "Praktis & Teknis",
    description:
      "Menyukai aktivitas fisik, alat, mesin, teknologi terapan, dan hasil kerja yang nyata.",
    colorClass: "bg-sky-100 text-sky-800 border-sky-200",
    barClass: "bg-sky-600",
  },
  I: {
    code: "I",
    name: "Investigative",
    label: "Analitis & Riset",
    description:
      "Menyukai observasi, pemecahan masalah logis, eksperimen, sains, dan analisis data.",
    colorClass: "bg-indigo-100 text-indigo-800 border-indigo-200",
    barClass: "bg-indigo-600",
  },
  A: {
    code: "A",
    name: "Artistic",
    label: "Kreatif & Ekspresif",
    description:
      "Menyukai seni, desain, penulisan, ide orisinal, dan kebebasan berekspresi.",
    colorClass: "bg-violet-100 text-violet-800 border-violet-200",
    barClass: "bg-violet-600",
  },
  S: {
    code: "S",
    name: "Social",
    label: "Sosial & Empatik",
    description:
      "Menyukai kegiatan membantu, mengajar, membimbing, mendengarkan, dan bekerja dengan orang.",
    colorClass: "bg-blue-100 text-blue-800 border-blue-200",
    barClass: "bg-blue-600",
  },
  E: {
    code: "E",
    name: "Enterprising",
    label: "Kepemimpinan & Bisnis",
    description:
      "Menyukai memimpin tim, meyakinkan orang lain, berwirausaha, dan mengambil inisiatif.",
    colorClass: "bg-cyan-100 text-cyan-800 border-cyan-200",
    barClass: "bg-cyan-600",
  },
  C: {
    code: "C",
    name: "Conventional",
    label: "Terstruktur & Terorganisir",
    description:
      "Menyukai keteraturan, ketelitian, pengolahan angka/data, dan sistem kerja yang jelas.",
    colorClass: "bg-slate-100 text-slate-800 border-slate-200",
    barClass: "bg-slate-600",
  },
};

export const LIKERT_OPTIONS = [
  { value: 1, label: "Sangat Tidak Setuju" },
  { value: 2, label: "Tidak Setuju" },
  { value: 3, label: "Netral" },
  { value: 4, label: "Setuju" },
  { value: 5, label: "Sangat Setuju" },
];

export const RIASEC_QUESTIONS = [
  // Halaman 1 (R, I, A, S, E)
  {
    id: 1,
    dimension: "R",
    text: "Saya senang merakit, memperbaiki, atau membongkar peralatan elektronik maupun mekanik.",
  },
  {
    id: 2,
    dimension: "I",
    text: "Saya menikmati memecahkan soal logika, teka-teki matematika, atau misteri ilmiah yang menantang.",
  },
  {
    id: 3,
    dimension: "A",
    text: "Saya sering menuangkan ide lewat menggambar, mendesain, menulis cerita, atau membuat konten visual.",
  },
  {
    id: 4,
    dimension: "S",
    text: "Saya merasa senang saat bisa membantu teman memahami pelajaran atau memberi dukungan saat mereka kesulitan.",
  },
  {
    id: 5,
    dimension: "E",
    text: "Saya percaya diri saat harus memimpin kelompok, mengatur pembagian tugas, dan memotivasi tim.",
  },

  // Halaman 2 (C, R, I, A, S)
  {
    id: 6,
    dimension: "C",
    text: "Saya suka mencatat jadwal, merapikan file, dan memastikan setiap detail pekerjaan tersusun rapi.",
  },
  {
    id: 7,
    dimension: "R",
    text: "Saya lebih suka belajar lewat praktik langsung atau eksperimen lapangan dibanding hanya membaca teori.",
  },
  {
    id: 8,
    dimension: "I",
    text: "Ketika menemukan fenomena baru, saya terdorong mencari tahu alasan dan cara kerjanya secara mendalam.",
  },
  {
    id: 9,
    dimension: "A",
    text: "Saya lebih nyaman mengerjakan tugas yang memberi kebebasan berkreasi tanpa aturan yang terlalu kaku.",
  },
  {
    id: 10,
    dimension: "S",
    text: "Saya mudah berempati dan sering menjadi tempat curhat atau penengah ketika ada perbedaan pendapat.",
  },

  // Halaman 3 (E, C, R, I, A)
  {
    id: 11,
    dimension: "E",
    text: "Saya tertarik merancang ide bisnis, menjual produk/jasa, atau mempresentasikan gagasan di depan banyak orang.",
  },
  {
    id: 12,
    dimension: "C",
    text: "Saya merasa nyaman bekerja dengan tabel, angka, anggaran, atau prosedur yang terstandar.",
  },
  {
    id: 13,
    dimension: "R",
    text: "Saya tertarik memahami cara kerja mesin, arsitektur bangunan, jaringan komputer, atau perangkat keras.",
  },
  {
    id: 14,
    dimension: "I",
    text: "Saya senang membaca artikel riset, data statistik, atau menganalisis pola untuk menarik kesimpulan.",
  },
  {
    id: 15,
    dimension: "A",
    text: "Saya peka terhadap keindahan warna, komposisi visual, musik, atau gaya bahasa dalam sebuah karya.",
  },

  // Halaman 4 (S, E, C, R, I)
  {
    id: 16,
    dimension: "S",
    text: "Saya tertarik terlibat dalam kegiatan sosial, relawan, organisasi kemasyarakatan, atau edukasi.",
  },
  {
    id: 17,
    dimension: "E",
    text: "Saya suka mengambil inisiatif dalam proyek baru meskipun ada risiko dan target yang menantang.",
  },
  {
    id: 18,
    dimension: "C",
    text: "Saya teliti dalam memeriksa kesalahan penulisan, perhitungan, atau ketidaksesuaian data.",
  },
  {
    id: 19,
    dimension: "R",
    text: "Saya menikmati aktivitas luar ruangan atau pekerjaan yang menghasilkan produk fisik yang bisa langsung dilihat.",
  },
  {
    id: 20,
    dimension: "I",
    text: "Saya betah menghabiskan waktu lama untuk meneliti suatu topik hingga menemukan jawaban yang paling akurat.",
  },

  // Halaman 5 (A, S, E, C, R)
  {
    id: 21,
    dimension: "A",
    text: "Saya sering memikirkan cara-cara unik dan tidak biasa untuk menyampaikan suatu pesan atau konsep.",
  },
  {
    id: 22,
    dimension: "S",
    text: "Saya merasa berenergi ketika berdiskusi, mengajar, atau bekerja sama secara intensif dengan banyak orang.",
  },
  {
    id: 23,
    dimension: "E",
    text: "Saya pandai bernegosiasi dan meyakinkan orang lain untuk mendukung ide yang saya ajukan.",
  },
  {
    id: 24,
    dimension: "C",
    text: "Saya lebih tenang jika memiliki panduan langkah demi langkah dan tenggat waktu yang jelas.",
  },
  {
    id: 25,
    dimension: "R",
    text: "Saya tertarik mengoperasikan perangkat lunak teknis, alat laboratorium, atau peralatan teknik.",
  },

  // Halaman 6 (I, A, S, E, C)
  {
    id: 26,
    dimension: "I",
    text: "Saya senang membandingkan berbagai argumen berdasarkan bukti dan data sebelum mengambil keputusan.",
  },
  {
    id: 27,
    dimension: "A",
    text: "Saya menikmati menghasilkan karya orisinal seperti desain, video, musik, atau tulisan reflektif.",
  },
  {
    id: 28,
    dimension: "S",
    text: "Saya ingin karier masa depan saya berdampak langsung pada kesejahteraan, pendidikan, atau kesehatan orang lain.",
  },
  {
    id: 29,
    dimension: "E",
    text: "Saya tertantang untuk mencapai target kompetitif dan mengembangkan strategi agar tim saya unggul.",
  },
  {
    id: 30,
    dimension: "C",
    text: "Saya konsisten menyelesaikan tugas administratif atau pengelolaan dokumen tepat waktu tanpa terlewat.",
  },
];

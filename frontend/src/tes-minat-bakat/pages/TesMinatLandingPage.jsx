import { useEffect } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  BrainCircuit,
  CheckCircle2,
  Clock,
  Compass,
  GraduationCap,
  ShieldAlert,
  Sparkles,
} from "lucide-react";

export default function TesMinatLandingPage() {
  useEffect(() => {
    document.title = "Tes Minat Bakat & Rekomendasi Jurusan AI | TurkiUp";
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-indigo-50/70 via-white to-slate-50 font-body text-slate-900">
      {/* Navbar */}
      <header className="border-b border-indigo-100/80 bg-white/80 backdrop-blur-md sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-sm shadow-indigo-200">
              <GraduationCap className="w-5 h-5" />
            </div>
            <span className="font-bold text-lg tracking-tight text-slate-900">
              ArahKuliah <span className="text-indigo-600">AI</span>
            </span>
          </div>
          <Link
            to="/tes-minat-bakat/test"
            className="inline-flex items-center gap-2 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium px-4 py-2 transition-colors shadow-sm"
          >
            Mulai Tes
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1">
        <section className="max-w-5xl mx-auto px-4 sm:px-6 pt-14 pb-16 sm:pt-20 sm:pb-24 text-center">
          <div className="inline-flex items-center gap-2 rounded-full bg-indigo-50 border border-indigo-200/80 px-4 py-1.5 text-xs sm:text-sm font-medium text-indigo-700 mb-6">
            <Sparkles className="w-4 h-4 text-indigo-600" />
            RIASEC Holland Code + Analisis Kontekstual AI Agent
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 leading-tight max-w-3xl mx-auto">
            Temukan Jurusan Kuliah yang{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">
              Benar-Benar Cocok
            </span>{" "}
            dengan Dirimu
          </h1>

          <p className="mt-5 text-base sm:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
            Bukan sekadar kuis biasa. Kami menggabungkan tes psikometri{" "}
            <strong className="text-slate-800 font-semibold">RIASEC Holland Code</strong>{" "}
            dengan <strong className="text-slate-800 font-semibold">AI Agent</strong> yang
            memahami minat, mata kuliah yang kamu hindari, serta realita perkuliahan.
          </p>

          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to="/tes-minat-bakat/test"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-7 py-4 text-base shadow-lg shadow-indigo-200 transition-all hover:-translate-y-0.5"
            >
              Mulai Tes Sekarang
              <ArrowRight className="w-5 h-5" />
            </Link>
            <div className="inline-flex items-center gap-2 text-sm text-slate-500">
              <Clock className="w-4 h-4 text-indigo-500" />
              Estimasi 5–7 menit • Terhubung dengan Portal Siswa
            </div>
          </div>
        </section>

        {/* Metode Tes */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-16">
          <div className="text-center mb-10">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
              Bagaimana Cara Kerjanya?
            </h2>
            <p className="mt-2 text-slate-600 max-w-xl mx-auto">
              Dua tahap terpadu untuk menghindari risiko salah jurusan sejak awal.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white rounded-2xl border border-indigo-100 p-6 sm:p-8 shadow-sm">
              <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mb-5">
                <Compass className="w-6 h-6" />
              </div>
              <span className="text-xs font-semibold uppercase tracking-wider text-blue-600">
                Tahap 1 • Psikometri Terstandar
              </span>
              <h3 className="text-xl font-bold text-slate-900 mt-1.5">
                30 Pertanyaan RIASEC Holland Code
              </h3>
              <p className="mt-2.5 text-slate-600 text-sm sm:text-base leading-relaxed">
                Mengukur kecenderunganmu pada 6 dimensi kepribadian karier:{" "}
                <strong className="text-slate-800">
                  Realistic, Investigative, Artistic, Social, Enterprising,
                </strong>{" "}
                dan <strong className="text-slate-800">Conventional</strong>. Dibagi menjadi 6
                halaman ringkas agar nyaman diisi.
              </p>
            </div>

            <div className="bg-white rounded-2xl border border-indigo-100 p-6 sm:p-8 shadow-sm">
              <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-5">
                <BrainCircuit className="w-6 h-6" />
              </div>
              <span className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
                Tahap 2 • Analisis Kontekstual AI Agent
              </span>
              <h3 className="text-xl font-bold text-slate-900 mt-1.5">
                Refleksi Terbuka &amp; Red Flag Filter
              </h3>
              <p className="mt-2.5 text-slate-600 text-sm sm:text-base leading-relaxed">
                Kamu menuliskan pelajaran favorit, tugas yang paling kamu hindari, dan
                lingkungan kerja impianmu. AI Agent kemudian mencocokkan profilmu dengan
                database jurusan dan menyaring jurusan yang berpotensi membuatmu tertekan.
              </p>
            </div>
          </div>
        </section>

        {/* Apa yang Didapatkan */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-20">
          <div className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-3xl p-8 sm:p-10 text-white shadow-xl shadow-indigo-200/70">
            <div className="max-w-2xl">
              <h2 className="text-2xl sm:text-3xl font-bold">
                Hasil Lengkap yang Akan Kamu Dapatkan
              </h2>
              <p className="mt-2 text-blue-100 text-sm sm:text-base">
                Semua hasil dapat langsung dicetak atau disimpan sebagai PDF untuk diskusi
                bersama orang tua maupun mentor.
              </p>
            </div>

            <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-5">
              <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-5 border border-white/15">
                <CheckCircle2 className="w-6 h-6 text-blue-200 mb-3" />
                <h3 className="font-semibold text-base">Profil &amp; Grafik RIASEC</h3>
                <p className="mt-1.5 text-sm text-blue-100 leading-relaxed">
                  Kode Holland 3 huruf tertinggi beserta visualisasi skor 6 dimensi dan
                  analisis gaya belajarmu.
                </p>
              </div>

              <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-5 border border-white/15">
                <GraduationCap className="w-6 h-6 text-blue-200 mb-3" />
                <h3 className="font-semibold text-base">3 Jurusan Terbaik + Realita Kuliah</h3>
                <p className="mt-1.5 text-sm text-blue-100 leading-relaxed">
                  Persentase kecocokan, alasan personal, prospek karier, hingga peringatan
                  mata kuliah tersulit.
                </p>
              </div>

              <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-5 border border-white/15">
                <ShieldAlert className="w-6 h-6 text-blue-200 mb-3" />
                <h3 className="font-semibold text-base">Red Flag &amp; Rencana Aksi</h3>
                <p className="mt-1.5 text-sm text-blue-100 leading-relaxed">
                  Daftar jurusan yang sebaiknya dihindari dan 3 langkah konkret sebelum
                  memutuskan pilihan.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-white py-6 text-center text-xs sm:text-sm text-slate-500">
        ArahKuliah AI • Tes Minat Bakat RIASEC &amp; Rekomendasi Jurusan Berbasis AI Agent
      </footer>
    </div>
  );
}

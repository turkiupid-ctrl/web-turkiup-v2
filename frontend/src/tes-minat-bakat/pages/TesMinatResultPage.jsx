import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertTriangle,
  Award,
  Briefcase,
  CheckCircle2,
  Compass,
  GraduationCap,
  ListChecks,
  Printer,
  RotateCcw,
  ShieldAlert,
  Sparkles,
} from "lucide-react";
import { RIASEC_META } from "../data/questions";

const DIMENSION_ORDER = ["R", "I", "A", "S", "E", "C"];

export default function TesMinatResultPage() {
  const [result, setResult] = useState(null);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    document.title = "Hasil Analisis Minat Bakat | ArahKuliah AI";
    try {
      const raw = sessionStorage.getItem("arahkuliah_result");
      if (raw) {
        setResult(JSON.parse(raw));
      }
    } catch {
      setResult(null);
    } finally {
      setIsLoaded(true);
    }
  }, []);

  if (!isLoaded) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 text-slate-600 text-sm font-body">
        Memuat hasil analisis...
      </div>
    );
  }

  if (!result) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-b from-indigo-50/70 to-slate-50 px-4 text-center font-body">
        <div className="w-14 h-14 rounded-2xl bg-indigo-100 text-indigo-600 flex items-center justify-center mb-4">
          <Compass className="w-7 h-7" />
        </div>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
          Belum Ada Hasil Tes Tersimpan
        </h1>
        <p className="mt-2 text-sm text-slate-600 max-w-md">
          Silakan selesaikan kuesioner RIASEC dan 3 pertanyaan refleksi terlebih dahulu untuk
          mendapatkan rekomendasi jurusan dari AI Agent.
        </p>
        <Link
          to="/tes-minat-bakat/test"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-6 py-3 text-sm shadow-sm"
        >
          Mulai Tes Sekarang
        </Link>
      </div>
    );
  }

  const { scores, analysis } = result;
  const displayCode = analysis.hollandCode || result.hollandCode;
  const topCodeSet = new Set(
    displayCode
      .split("-")
      .map((c) => c.trim().toUpperCase())
      .filter(Boolean)
  );

  const sortedDimensions = [...DIMENSION_ORDER].sort(
    (a, b) => scores[b] - scores[a]
  );

  return (
    <div className="min-h-screen bg-gradient-to-b from-indigo-50/60 via-slate-50 to-white pb-16 font-body text-slate-900 print:bg-white print:pb-0">
      {/* Top Navbar */}
      <header className="print:hidden sticky top-0 z-20 bg-white/90 backdrop-blur-md border-b border-indigo-100">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link to="/tes-minat-bakat" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center">
              <GraduationCap className="w-5 h-5" />
            </div>
            <span className="font-bold text-base sm:text-lg text-slate-900">
              ArahKuliah <span className="text-indigo-600">AI</span>
            </span>
          </Link>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 rounded-xl border border-indigo-200 bg-white hover:bg-indigo-50 text-indigo-700 text-xs sm:text-sm font-semibold px-4 py-2 transition-colors"
            >
              <Printer className="w-4 h-4" />
              Cetak / Simpan PDF
            </button>
            <Link
              to="/tes-minat-bakat/test"
              onClick={() => sessionStorage.removeItem("arahkuliah_result")}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-semibold px-4 py-2 transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              Ulangi Tes
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 pt-8 space-y-8">
        {/* Holland Code Hero Card */}
        <section className="print:break-inside-avoid bg-gradient-to-br from-blue-600 via-indigo-600 to-indigo-700 rounded-3xl p-6 sm:p-10 text-white shadow-xl shadow-indigo-200/70">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-3 max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-blue-100">
                <Sparkles className="w-3.5 h-3.5" />
                Laporan Analisis Minat Bakat AI
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold">
                Profil Kepribadian &amp; Gaya Belajarmu
              </h1>
              <p className="text-sm sm:text-base text-blue-50/95 leading-relaxed">
                {analysis.personalitySummary}
              </p>
            </div>

            <div className="shrink-0 bg-white/15 backdrop-blur-sm border border-white/25 rounded-2xl px-7 py-5 text-center">
              <span className="block text-xs font-semibold uppercase tracking-widest text-blue-100">
                Holland Code
              </span>
              <span className="mt-1 block text-4xl sm:text-5xl font-black tracking-wider text-white">
                {displayCode}
              </span>
              <div className="mt-2 flex flex-wrap justify-center gap-1.5">
                {displayCode.split("-").map((code) => {
                  const meta = RIASEC_META[code.trim()];
                  return meta ? (
                    <span
                      key={code}
                      className="text-[11px] font-medium bg-white/20 px-2 py-0.5 rounded-md text-white"
                    >
                      {meta.name}
                    </span>
                  ) : null;
                })}
              </div>
            </div>
          </div>
        </section>

        {/* RIASEC Horizontal Bar Chart */}
        <section className="print:break-inside-avoid bg-white rounded-3xl border border-indigo-100 p-6 sm:p-8 shadow-sm">
          <div className="flex items-center gap-2.5 mb-6">
            <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Compass className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-slate-900">
                Grafik 6 Dimensi RIASEC
              </h2>
              <p className="text-xs sm:text-sm text-slate-500">
                Skor persentase minatmu pada setiap dimensi (3 dimensi teratas ditandai).
              </p>
            </div>
          </div>

          <div className="space-y-4">
            {sortedDimensions.map((dim) => {
              const meta = RIASEC_META[dim];
              const score = scores[dim];
              const isTop = topCodeSet.has(dim);

              return (
                <div key={dim} className="space-y-1.5">
                  <div className="flex items-center justify-between gap-3 text-sm">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        className={`inline-flex items-center justify-center w-6 h-6 rounded-md text-xs font-bold border ${meta.colorClass}`}
                      >
                        {meta.code}
                      </span>
                      <span className="font-semibold text-slate-900">{meta.name}</span>
                      <span className="text-xs text-slate-500">({meta.label})</span>
                      {isTop && (
                        <span className="inline-flex items-center rounded-full bg-indigo-50 border border-indigo-200 px-2 py-0.5 text-[10px] font-semibold text-indigo-700">
                          Dominan
                        </span>
                      )}
                    </div>
                    <span className="font-bold text-slate-900 tabular-nums">
                      {score}%
                    </span>
                  </div>

                  <div className="w-full h-3.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${meta.barClass}`}
                      style={{ width: `${Math.max(score, 4)}%` }}
                    />
                  </div>
                  <p className="text-xs text-slate-500">{meta.description}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Top 3 Majors */}
        <section className="space-y-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-slate-900">
                3 Rekomendasi Jurusan Terbaik Untukmu
              </h2>
              <p className="text-xs sm:text-sm text-slate-500">
                Dipilih berdasarkan keselarasan skor RIASEC, refleksi pribadi, dan
                database jurusan.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5">
            {analysis.topMajors.map((major, index) => (
              <article
                key={`${major.majorName}-${index}`}
                className="print:break-inside-avoid bg-white rounded-3xl border border-indigo-100 p-6 sm:p-7 shadow-sm"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-slate-100 pb-4">
                  <div>
                    <div className="flex items-center gap-2 text-xs font-semibold text-indigo-600 uppercase tracking-wider">
                      <span>Pilihan #{index + 1}</span>
                      <span>•</span>
                      <span>{major.category}</span>
                    </div>
                    <h3 className="text-xl sm:text-2xl font-bold text-slate-900 mt-1">
                      {major.majorName}
                    </h3>
                  </div>

                  <div className="inline-flex items-center gap-1.5 self-start rounded-2xl bg-indigo-50 border border-indigo-200 px-4 py-2 text-indigo-700">
                    <span className="text-lg font-extrabold">
                      {major.matchPercentage}%
                    </span>
                    <span className="text-xs font-medium">Kecocokan</span>
                  </div>
                </div>

                <div className="mt-5 grid grid-cols-1 lg:grid-cols-2 gap-5">
                  <div className="space-y-4">
                    <div>
                      <h4 className="flex items-center gap-2 text-sm font-semibold text-slate-900 mb-1.5">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        Mengapa Jurusan Ini Cocok Untukmu
                      </h4>
                      <p className="text-sm text-slate-600 leading-relaxed">
                        {major.whyItFits}
                      </p>
                    </div>

                    <div>
                      <h4 className="flex items-center gap-2 text-sm font-semibold text-slate-900 mb-2">
                        <Briefcase className="w-4 h-4 text-indigo-600" />
                        Prospek Karier
                      </h4>
                      <div className="flex flex-wrap gap-2">
                        {major.careerPaths.map((career) => (
                          <span
                            key={career}
                            className="inline-flex items-center rounded-lg bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700"
                          >
                            {career}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4 sm:p-5 self-start">
                    <h4 className="flex items-center gap-2 text-sm font-bold text-amber-900 mb-1.5">
                      <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                      Realita Kuliah (Mata Kuliah &amp; Tantangan Terberat)
                    </h4>
                    <p className="text-sm text-amber-900/90 leading-relaxed">
                      {major.realityCheck}
                    </p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Avoided Majors (Red Flag Filter) */}
        <section className="print:break-inside-avoid bg-rose-50/60 rounded-3xl border border-rose-200 p-6 sm:p-8">
          <div className="flex items-center gap-2.5 mb-5">
            <div className="w-9 h-9 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-slate-900">
                Jurusan yang Sebaiknya Dihindari (Red Flag Filter)
              </h2>
              <p className="text-xs sm:text-sm text-slate-600">
                Berdasarkan aktivitas atau mata pelajaran yang paling ingin kamu hindari.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {analysis.avoidedMajors.map((item, idx) => (
              <div
                key={`${item.majorName}-${idx}`}
                className="bg-white rounded-2xl border border-rose-200/80 p-5"
              >
                <h3 className="font-bold text-base text-rose-900">
                  {item.majorName}
                </h3>
                <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                  {item.reasonToAvoid}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* 3 Concrete Action Steps */}
        <section className="print:break-inside-avoid bg-white rounded-3xl border border-indigo-100 p-6 sm:p-8 shadow-sm">
          <div className="flex items-center gap-2.5 mb-5">
            <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <ListChecks className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-slate-900">
                3 Langkah Konkret Sebelum Memilih Jurusan
              </h2>
              <p className="text-xs sm:text-sm text-slate-500">
                Rencana aksi praktis agar keputusanmu makin mantap.
              </p>
            </div>
          </div>

          <ol className="space-y-3">
            {analysis.actionPlan.map((step, idx) => (
              <li
                key={idx}
                className="flex items-start gap-3.5 rounded-2xl bg-slate-50 border border-slate-100 p-4"
              >
                <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-indigo-600 text-white text-xs font-bold shrink-0 mt-0.5">
                  {idx + 1}
                </span>
                <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
                  {step}
                </p>
              </li>
            ))}
          </ol>
        </section>

        {/* Bottom Actions */}
        <div className="print:hidden flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => window.print()}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl border border-indigo-200 bg-white hover:bg-indigo-50 text-indigo-700 font-semibold px-6 py-3 text-sm transition-colors"
          >
            <Printer className="w-4 h-4" />
            Cetak / Simpan PDF
          </button>
          <Link
            to="/tes-minat-bakat/test"
            onClick={() => sessionStorage.removeItem("arahkuliah_result")}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-6 py-3 text-sm transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
            Ulangi Tes
          </Link>
        </div>
      </main>
    </div>
  );
}

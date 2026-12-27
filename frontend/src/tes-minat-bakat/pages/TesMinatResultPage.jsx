import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  AlertTriangle,
  Briefcase,
  CheckCircle2,
  Compass,
  Info,
  Printer,
  RotateCcw,
  ShieldAlert,
} from "lucide-react";
import { TesMinatBrand } from "../components/TesMinatBrand";
import { Eyebrow } from "../../components/landing/Reveal";
import { Squiggle } from "../../components/landing/Learn";
import { RIASEC_META } from "../data/questions";
import { loadAptitudeTestResultById } from "../api/testResultsService";
import { useSeo } from "../../lib/seo";

const DIMENSION_ORDER = ["R", "I", "A", "S", "E", "C"];

export default function TesMinatResultPage() {
  useSeo({
    title: "Hasil Analisis Minat Bakat | TurkiUp",
    description: "Hasil analisis tes minat bakat RIASEC dan rekomendasi jurusan TurkiUp.",
    noindex: true,
  });
  const [searchParams] = useSearchParams();
  const resultId = searchParams.get("id");
  const [result, setResult] = useState(null);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    let active = true;

    const loadResult = async () => {
      try {
        const raw = sessionStorage.getItem("arahkuliah_result");
        const parsedSession = raw ? JSON.parse(raw) : null;

        if (resultId) {
          if (parsedSession && parsedSession.id === resultId) {
            if (active) setResult(parsedSession);
            return;
          }
          const dbResult = await loadAptitudeTestResultById(resultId);
          if (dbResult && active) {
            sessionStorage.setItem("arahkuliah_result", JSON.stringify(dbResult));
            setResult(dbResult);
            return;
          }
        }

        if (active) {
          setResult(parsedSession);
        }
      } catch {
        if (active) setResult(null);
      } finally {
        if (active) setIsLoaded(true);
      }
    };

    loadResult();
    return () => {
      active = false;
    };
  }, [resultId]);

  if (!isLoaded) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-paper font-body text-sm text-slate2">
        Memuat hasil analisis...
      </div>
    );
  }

  if (!result) {
    return (
      <div
        className="min-h-screen flex flex-col items-center justify-center bg-paper px-5 text-center font-body"
        data-testid="result-empty-state"
      >
        <div className="mb-4 grid h-14 w-14 place-items-center rounded-full bg-navy text-lime">
          <Compass size={26} strokeWidth={1.7} />
        </div>
        <h1 className="font-display text-2xl font-bold text-navy sm:text-3xl">
          Belum Ada Hasil Tes Tersimpan
        </h1>
        <p className="mt-2 max-w-md text-sm leading-relaxed text-slate2">
          Silakan selesaikan kuesioner RIASEC dan 3 pertanyaan refleksi terlebih dahulu
          untuk mendapatkan rekomendasi jurusan dari AI Agent.
        </p>
        <Link
          to="/tes-minat-bakat/test"
          data-testid="result-empty-start-btn"
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-lime px-7 py-3 font-body text-sm font-bold text-navy transition-transform duration-300 hover:-translate-y-0.5"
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
    <div
      className="min-h-screen bg-paper pb-16 font-body text-navy print:bg-white print:pb-0"
      data-testid="tes-minat-result-page"
    >
      {/* Top Navbar */}
      <header className="print:hidden sticky top-0 z-20 h-[72px] border-b border-line bg-paper/95 backdrop-blur-md">
        <div className="mx-auto flex h-full max-w-[1200px] items-center justify-between gap-4 px-5 lg:px-8">
          <TesMinatBrand />

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              data-testid="result-print-btn"
              className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-3.5 py-2 font-body text-xs font-bold text-navy transition-colors duration-300 hover:bg-navy hover:text-lime sm:gap-2 sm:px-5 sm:py-2.5"
            >
              <Printer size={15} />
              <span className="hidden sm:inline">Cetak / Simpan </span>PDF
            </button>
            <Link
              to="/tes-minat-bakat/test"
              onClick={() => sessionStorage.removeItem("arahkuliah_result")}
              data-testid="result-retake-btn"
              className="inline-flex items-center gap-1.5 rounded-full bg-lime px-3.5 py-2 font-body text-xs font-bold text-navy transition-transform duration-300 hover:-translate-y-0.5 sm:gap-2 sm:px-5 sm:py-2.5"
            >
              <RotateCcw size={15} />
              Ulangi<span className="hidden sm:inline"> Tes</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1200px] space-y-10 px-5 pt-8 lg:px-8">
        {/* Holland Code Hero Card */}
        <section
          className="print:break-inside-avoid rounded-[28px] bg-navy p-7 sm:p-10"
          data-testid="result-holland-hero"
        >
          <div className="flex flex-col justify-between gap-8 md:flex-row md:items-center">
            <div className="max-w-2xl space-y-3">
              <Eyebrow>Laporan Analisis Minat Bakat AI</Eyebrow>
              <h1 className="font-display text-[30px] font-bold leading-tight text-paper sm:text-[40px]">
                Profil Kepribadian &amp; Gaya Belajarmu
              </h1>
              <p className="font-body text-sm leading-relaxed text-zinc-300 sm:text-base">
                {analysis.personalitySummary}
              </p>
            </div>

            <div
              className="shrink-0 rounded-[24px] border border-white/15 bg-white/5 px-8 py-6 text-center"
              data-testid="result-holland-code-badge"
            >
              <span className="block font-body text-[11px] font-bold uppercase tracking-[0.18em] text-orange">
                Holland Code
              </span>
              <span className="mt-2 block font-display text-4xl font-bold tracking-wider text-lime sm:text-5xl">
                {displayCode}
              </span>
              <div className="mt-3 flex flex-wrap justify-center gap-1.5">
                {displayCode.split("-").map((code) => {
                  const meta = RIASEC_META[code.trim()];
                  return meta ? (
                    <span
                      key={code}
                      className="rounded-full border border-white/20 bg-white/10 px-2.5 py-0.5 font-body text-[11px] font-semibold text-paper"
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
        <section
          className="print:break-inside-avoid rounded-[24px] border border-line bg-white p-6 sm:p-8"
          data-testid="result-riasec-chart"
        >
          <div className="mb-6">
            <Eyebrow>Grafik 6 Dimensi</Eyebrow>
            <h2 className="mt-2 font-display text-[26px] font-bold leading-tight text-navy sm:text-[30px]">
              Peta Skor RIASEC Kamu
            </h2>
            <Squiggle className="mt-2 h-3 w-16" color="#FF6B35" />
            <p className="mt-2 font-body text-xs text-slate2 sm:text-sm">
              Skor persentase minatmu pada setiap dimensi (3 dimensi dominan ditandai).
            </p>
          </div>

          <div className="space-y-4">
            {sortedDimensions.map((dim) => {
              const meta = RIASEC_META[dim];
              const score = scores[dim];
              const isTop = topCodeSet.has(dim);

              return (
                <div key={dim} className="space-y-1.5">
                  <div className="flex items-center justify-between gap-3 text-sm">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-grid h-6 w-6 place-items-center rounded-full border font-display text-xs font-bold ${meta.colorClass}`}
                      >
                        {meta.code}
                      </span>
                      <span className="font-display text-[15px] font-semibold text-navy">
                        {meta.name}
                      </span>
                      <span className="font-body text-xs text-slate2">
                        ({meta.label})
                      </span>
                      {isTop && (
                        <span className="rounded-full bg-lime px-2.5 py-0.5 font-body text-[11px] font-bold uppercase tracking-[0.1em] text-navy">
                          Dominan
                        </span>
                      )}
                    </div>
                    <span
                      className="font-display text-sm font-bold tabular-nums text-navy"
                      data-testid={`result-score-${dim.toLowerCase()}`}
                    >
                      {score}%
                    </span>
                  </div>

                  <div className="h-3.5 w-full overflow-hidden rounded-full bg-[#EFEFE6]">
                    <div
                      className={`h-full rounded-full transition-[width] duration-300 ${meta.barClass}`}
                      style={{ width: `${Math.max(score, 4)}%` }}
                    />
                  </div>
                  <p className="font-body text-xs text-slate2">{meta.description}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Top 3 Majors */}
        <section className="space-y-5" data-testid="result-top-majors">
          <div>
            <Eyebrow>Rekomendasi Utama</Eyebrow>
            <h2 className="mt-2 font-display text-[26px] font-bold leading-tight text-navy sm:text-[30px]">
              3 Jurusan Terbaik Untukmu
            </h2>
            <p className="-mt-1 font-script text-[40px] font-bold leading-none text-navy">
              Siap kuliah.
            </p>
            <Squiggle className="mt-2 h-3 w-16" color="#FF6B35" />
          </div>

          <div className="grid grid-cols-1 gap-5">
            {analysis.topMajors.map((major, index) => (
              <article
                key={`${major.majorName}-${index}`}
                className="print:break-inside-avoid rounded-[24px] border border-line bg-white p-6 sm:p-7 transition-shadow duration-300 hover:shadow-[0_20px_40px_-28px_rgba(11,13,26,0.45)]"
                data-testid={`result-major-card-${index}`}
              >
                <div className="flex flex-col justify-between gap-4 border-b border-line pb-5 sm:flex-row sm:items-start">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-orange px-3 py-1 font-body text-[11px] font-bold text-white">
                        Pilihan #{index + 1}
                      </span>
                      <span className="font-body text-xs font-semibold text-slate2">
                        {major.category}
                      </span>
                    </div>
                    <h3 className="mt-2 font-display text-xl font-bold text-navy sm:text-2xl">
                      {major.majorName}
                    </h3>
                  </div>

                  <div className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-full bg-lime px-4 py-2 text-navy">
                    <span className="font-display text-lg font-bold">
                      {major.matchPercentage}%
                    </span>
                    <span className="font-body text-xs font-bold">Kecocokan</span>
                  </div>
                </div>

                <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-2">
                  <div className="space-y-4">
                    <div>
                      <h4 className="mb-1.5 flex items-center gap-2 font-display text-[15px] font-semibold text-navy">
                        <CheckCircle2 size={16} className="text-orange" />
                        Mengapa Jurusan Ini Cocok Untukmu
                      </h4>
                      <p className="font-body text-sm leading-relaxed text-slate2">
                        {major.whyItFits}
                      </p>
                    </div>

                    <div>
                      <h4 className="mb-2 flex items-center gap-2 font-display text-[15px] font-semibold text-navy">
                        <Briefcase size={16} className="text-navy" />
                        Prospek Karier
                      </h4>
                      <div className="flex flex-wrap gap-2">
                        {major.careerPaths.map((career) => (
                          <span
                            key={career}
                            className="rounded-full border border-line bg-[#EFEFE6] px-3 py-1 font-body text-xs font-semibold text-navy"
                          >
                            {career}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Kotak Perhatian sesuai PANDUAN-DESAIN.md */}
                  <div className="self-start rounded-2xl border-l-4 border-orange bg-orange/10 p-5">
                    <h4 className="mb-1.5 flex items-center gap-2 font-display text-[15px] font-bold text-navy">
                      <AlertTriangle size={16} className="shrink-0 text-orange" />
                      Realita Kuliah (Mata Kuliah &amp; Tantangan Terberat)
                    </h4>
                    <p className="font-body text-sm leading-relaxed text-navy/90">
                      {major.realityCheck}
                    </p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* 3 Alternative Majors */}
        {Array.isArray(analysis.alternativeMajors) &&
          analysis.alternativeMajors.length > 0 && (
            <section
              className="print:break-inside-avoid space-y-5"
              data-testid="result-alternative-majors"
            >
              <div>
                <Eyebrow>Opsi Tambahan</Eyebrow>
                <h2 className="mt-2 font-display text-[24px] font-bold leading-tight text-navy sm:text-[28px]">
                  3 Jurusan Alternatif Lainnya
                </h2>
                <Squiggle className="mt-2 h-3 w-16" color="#FF6B35" />
                <p className="mt-2 font-body text-xs text-slate2 sm:text-sm">
                  Pilihan pendukung yang masih selaras dengan profil RIASEC-mu
                  untuk memperluas opsi kampus.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                {analysis.alternativeMajors.map((alt, idx) => (
                  <article
                    key={`${alt.majorName}-${idx}`}
                    className="flex flex-col justify-between rounded-[22px] border border-line bg-white p-5 transition-shadow duration-300 hover:shadow-[0_16px_34px_-24px_rgba(11,13,26,0.4)]"
                    data-testid={`result-alternative-card-${idx}`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded-full bg-[#EFEFE6] px-2.5 py-0.5 font-body text-[11px] font-semibold text-navy">
                          {alt.category}
                        </span>
                        <span className="rounded-full bg-lime px-2.5 py-0.5 font-display text-xs font-bold text-navy">
                          {alt.matchPercentage}%
                        </span>
                      </div>
                      <h3 className="mt-3 font-display text-lg font-bold text-navy">
                        {alt.majorName}
                      </h3>
                      <p className="mt-2 font-body text-xs leading-relaxed text-slate2 sm:text-sm">
                        {alt.shortReason}
                      </p>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          )}

        {/* Avoided Majors (Red Flag Filter) */}
        <section
          className="print:break-inside-avoid rounded-[24px] border-l-4 border-orange bg-orange/10 p-6 sm:p-8"
          data-testid="result-avoided-majors"
        >
          <div className="mb-5 flex items-start gap-3">
            <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-orange text-white">
              <ShieldAlert size={20} />
            </div>
            <div>
              <h2 className="font-display text-xl font-bold text-navy sm:text-2xl">
                Jurusan yang Sebaiknya Dihindari (Red Flag Filter)
              </h2>
              <p className="mt-1 font-body text-xs text-slate2 sm:text-sm">
                Berdasarkan aktivitas atau mata pelajaran yang paling ingin kamu
                hindari.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {analysis.avoidedMajors.map((item, idx) => (
              <div
                key={`${item.majorName}-${idx}`}
                className="rounded-2xl border border-line bg-white p-5"
              >
                <h3 className="font-display text-[16px] font-bold text-navy">
                  {item.majorName}
                </h3>
                <p className="mt-1.5 font-body text-sm leading-relaxed text-slate2">
                  {item.reasonToAvoid}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* 3 Concrete Action Steps */}
        <section
          className="print:break-inside-avoid rounded-[24px] border border-line bg-white p-6 sm:p-8"
          data-testid="result-action-plan"
        >
          <div className="mb-5">
            <Eyebrow>Langkah Selanjutnya</Eyebrow>
            <h2 className="mt-2 font-display text-[24px] font-bold leading-tight text-navy sm:text-[28px]">
              3 Langkah Konkret Sebelum Memilih Jurusan
            </h2>
            <Squiggle className="mt-2 h-3 w-16" color="#FF6B35" />
          </div>

          <ol className="space-y-3">
            {analysis.actionPlan.map((step, idx) => (
              <li
                key={idx}
                className="flex items-start gap-3.5 rounded-2xl border border-line bg-mint p-4"
              >
                <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full bg-navy font-display text-xs font-bold text-lime">
                  {idx + 1}
                </span>
                <p className="font-body text-sm leading-relaxed text-navy sm:text-base">
                  {step}
                </p>
              </li>
            ))}
          </ol>
        </section>

        {/* Disclaimer */}
        <section
          className="print:break-inside-avoid rounded-[24px] border border-line bg-[#EFEFE6] p-5 sm:p-6"
          data-testid="result-disclaimer"
        >
          <div className="flex items-start gap-3">
            <Info size={18} className="mt-0.5 shrink-0 text-slate2" />
            <div className="space-y-1 font-body text-xs leading-relaxed text-slate2 sm:text-[13px]">
              <p className="font-display text-sm font-bold text-navy">
                Disclaimer
              </p>
              <p>
                Hasil tes RIASEC dan rekomendasi jurusan yang dihasilkan oleh AI Agent
                ini bersifat sebagai panduan eksplorasi awal, bukan penilaian
                psikologis klinis atau keputusan mutlak. Keputusan akhir pemilihan
                jurusan kuliah sebaiknya tetap mempertimbangkan nilai akademik,
                kesiapan finansial, syarat masuk perguruan tinggi, serta diskusi lebih
                lanjut bersama orang tua, guru BK, atau mentor TurkiUp.
              </p>
            </div>
          </div>
        </section>

        {/* Bottom Actions */}
        <div className="print:hidden flex flex-col items-center justify-center gap-3 pt-2 sm:flex-row">
          <button
            type="button"
            onClick={() => window.print()}
            data-testid="result-bottom-print-btn"
            className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-line bg-white px-6 py-3 font-body text-xs font-bold text-navy transition-colors duration-300 hover:bg-navy hover:text-lime sm:w-auto"
          >
            <Printer size={15} />
            Cetak / Simpan PDF
          </button>
          <Link
            to="/tes-minat-bakat/test"
            onClick={() => sessionStorage.removeItem("arahkuliah_result")}
            data-testid="result-bottom-retake-btn"
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-lime px-7 py-3 font-body text-sm font-bold text-navy transition-transform duration-300 hover:-translate-y-0.5 sm:w-auto"
          >
            <RotateCcw size={15} />
            Ulangi Tes
          </Link>
        </div>
      </main>
    </div>
  );
}

import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Loader2,
  Sparkles,
} from "lucide-react";
import { TesMinatBrand } from "../components/TesMinatBrand";
import { Eyebrow } from "../../components/landing/Reveal";
import { Squiggle } from "../../components/landing/Learn";
import { LIKERT_OPTIONS, RIASEC_QUESTIONS } from "../data/questions";
import {
  checkUserTestQuota,
  saveAptitudeTestResult,
} from "../api/testResultsService";
import { useSeo } from "../../lib/seo";

const QUESTIONS_PER_PAGE = 5;
const TOTAL_PAGES = Math.ceil(RIASEC_QUESTIONS.length / QUESTIONS_PER_PAGE);

function calculateRiasecScores(answers) {
  const rawTotals = {
    R: 0,
    I: 0,
    A: 0,
    S: 0,
    E: 0,
    C: 0,
  };

  for (const question of RIASEC_QUESTIONS) {
    const val = answers[question.id] ?? 3;
    rawTotals[question.dimension] += val;
  }

  // Setiap dimensi memiliki 5 soal (skor mentah min 5, maks 25) -> konversi ke 0-100%
  const scores = {
    R: Math.round(((rawTotals.R - 5) / 20) * 100),
    I: Math.round(((rawTotals.I - 5) / 20) * 100),
    A: Math.round(((rawTotals.A - 5) / 20) * 100),
    S: Math.round(((rawTotals.S - 5) / 20) * 100),
    E: Math.round(((rawTotals.E - 5) / 20) * 100),
    C: Math.round(((rawTotals.C - 5) / 20) * 100),
  };

  const sortedDimensions = Object.keys(scores).sort(
    (a, b) => scores[b] - scores[a]
  );

  return {
    scores,
    hollandCode: sortedDimensions.slice(0, 3).join("-"),
  };
}

export default function TesMinatQuizPage() {
  const navigate = useNavigate();
  const [stage, setStage] = useState("riasec");
  const [currentPage, setCurrentPage] = useState(0);
  const [answers, setAnswers] = useState({});
  const [reflections, setReflections] = useState({
    favorites: "",
    avoided: "",
    workEnvironment: "",
  });
  const [validationError, setValidationError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [quotaCheck, setQuotaCheck] = useState({
    loading: true,
    allowed: true,
    nextResetAt: null,
  });

  useEffect(() => {
    let active = true;
    checkUserTestQuota().then((res) => {
      if (!active) return;
      setQuotaCheck({
        loading: false,
        allowed: res.allowed,
        nextResetAt: res.nextResetAt,
      });
    });
    return () => {
      active = false;
    };
  }, []);

  useSeo({
    title: "Kuesioner RIASEC & Refleksi | TurkiUp",
    description: "Kuesioner tes minat bakat RIASEC dan refleksi AI TurkiUp.",
    noindex: true,
  });

  const pageQuestions = useMemo(() => {
    const start = currentPage * QUESTIONS_PER_PAGE;
    return RIASEC_QUESTIONS.slice(start, start + QUESTIONS_PER_PAGE);
  }, [currentPage]);

  const answeredCount = Object.keys(answers).length;
  const totalSteps = RIASEC_QUESTIONS.length + 3;
  const reflectionFilledCount = [
    reflections.favorites.trim(),
    reflections.avoided.trim(),
    reflections.workEnvironment.trim(),
  ].filter(Boolean).length;

  const progressPercentage =
    stage === "riasec"
      ? Math.round((answeredCount / totalSteps) * 100)
      : Math.round(
          ((RIASEC_QUESTIONS.length + reflectionFilledCount) / totalSteps) * 100
        );

  const isCurrentPageComplete = pageQuestions.every(
    (q) => answers[q.id] !== undefined
  );

  const handleSelectAnswer = (questionId, value) => {
    setAnswers((prev) => ({ ...prev, [questionId]: value }));
    if (validationError) setValidationError(null);
  };

  const handleNextPage = () => {
    if (!isCurrentPageComplete) {
      setValidationError(
        "Mohon jawab semua 5 pertanyaan di halaman ini sebelum melanjutkan."
      );
      return;
    }

    setValidationError(null);
    if (currentPage < TOTAL_PAGES - 1) {
      setCurrentPage((prev) => prev + 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      setStage("reflection");
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handlePrevPage = () => {
    setValidationError(null);
    if (stage === "reflection") {
      setStage("riasec");
      setCurrentPage(TOTAL_PAGES - 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    if (currentPage > 0) {
      setCurrentPage((prev) => prev - 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleAnalyzeSubmit = async (e) => {
    e.preventDefault();

    if (
      !reflections.favorites.trim() ||
      !reflections.avoided.trim() ||
      !reflections.workEnvironment.trim()
    ) {
      setValidationError(
        "Mohon lengkapi ketiga pertanyaan refleksi sebelum melanjutkan."
      );
      return;
    }

    setValidationError(null);
    setIsSubmitting(true);

    try {
      const latestQuota = await checkUserTestQuota();
      if (!latestQuota.allowed) {
        setQuotaCheck({
          loading: false,
          allowed: false,
          nextResetAt: latestQuota.nextResetAt,
        });
        setIsSubmitting(false);
        return;
      }

      const { scores, hollandCode } = calculateRiasecScores(answers);
      const rawApiBase = (process.env.REACT_APP_ANALYZE_API_URL || "").trim();
      const apiBase = /^https?:\/\//i.test(rawApiBase)
        ? rawApiBase.replace(/\/$/, "")
        : "";

      const response = await fetch(`${apiBase}/api/analyze`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          scores,
          hollandCode,
          reflections: {
            favorites: reflections.favorites.trim(),
            avoided: reflections.avoided.trim(),
            workEnvironment: reflections.workEnvironment.trim(),
          },
        }),
      });

      const contentType = response.headers.get("content-type") || "";
      if (!contentType.includes("application/json")) {
        throw new Error(
          `Endpoint /api/analyze tidak mengembalikan JSON (status ${response.status}). Pastikan dev server frontend sudah di-restart.`
        );
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Gagal menganalisis hasil tes.");
      }

      const trimmedReflections = {
        favorites: reflections.favorites.trim(),
        avoided: reflections.avoided.trim(),
        workEnvironment: reflections.workEnvironment.trim(),
      };

      const savedRecord = await saveAptitudeTestResult({
        scores,
        hollandCode,
        answers,
        reflections: trimmedReflections,
        analysis: data,
      });

      const storedPayload = {
        id: savedRecord.id,
        scores,
        hollandCode,
        reflections: trimmedReflections,
        analysis: data,
        createdAt: savedRecord.createdAt || new Date().toISOString(),
        savedToDb: savedRecord.savedToDb,
      };

      sessionStorage.setItem("arahkuliah_result", JSON.stringify(storedPayload));
      navigate(
        savedRecord.id
          ? `/tes-minat-bakat/result?id=${encodeURIComponent(savedRecord.id)}`
          : "/tes-minat-bakat/result"
      );
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Terjadi kesalahan jaringan. Silakan coba lagi.";
      setValidationError(message);
      setIsSubmitting(false);
    }
  };

  if (quotaCheck.loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-paper font-body text-sm text-slate2">
        Memeriksa kuota tes...
      </div>
    );
  }

  if (!quotaCheck.allowed) {
    const resetLabel = quotaCheck.nextResetAt
      ? new Date(quotaCheck.nextResetAt).toLocaleDateString("id-ID", {
          day: "numeric",
          month: "short",
          year: "numeric",
        })
      : "-";

    return (
      <div
        className="min-h-screen flex flex-col items-center justify-center bg-paper px-5 text-center font-body text-navy"
        data-testid="quiz-quota-empty"
      >
        <div className="max-w-md rounded-[28px] border border-line bg-white p-8 shadow-sm">
          <div className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-full bg-orange/15 text-orange">
            <AlertCircle size={28} />
          </div>
          <h1 className="font-display text-2xl font-bold text-navy">
            Kuota Tes Kamu Habis (0x)
          </h1>
          <p className="mt-2.5 text-sm leading-relaxed text-slate2">
            Kuota gratis akan diperbarui otomatis menjadi 1x pada{" "}
            <strong className="text-navy">{resetLabel}</strong>. Jika ingin langsung
            mengerjakan tes sekarang, silakan order kuota tambahan (+3x) di Portal
            Siswa.
          </p>
          <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
            <Link
              to="/portal"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-lime px-6 py-3 text-xs font-bold text-navy transition-transform hover:-translate-y-0.5"
            >
              Order Kuota di Portal
              <ArrowRight size={15} />
            </Link>
            <Link
              to="/tes-minat-bakat"
              className="inline-flex items-center justify-center rounded-full border border-line bg-paper px-6 py-3 text-xs font-bold text-navy hover:border-navy"
            >
              Kembali
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen bg-paper font-body text-navy"
      data-testid="tes-minat-quiz-page"
    >
      {/* Header + Progress Bar */}
      <header className="sticky top-0 z-20 border-b border-line bg-paper/95 backdrop-blur-md">
        <div className="mx-auto max-w-[1200px] px-5 py-3.5 lg:px-8">
          <div className="flex items-center justify-between gap-4">
            <TesMinatBrand />

            <div
              className="shrink-0 rounded-full bg-navy px-3 py-1 font-body text-[11px] font-bold text-lime sm:px-4 sm:py-1.5 sm:text-xs"
              data-testid="quiz-stage-badge"
            >
              {stage === "riasec" ? (
                <>
                  <span className="hidden sm:inline">Tahap 1 • Halaman </span>
                  <span className="sm:hidden">Hal </span>
                  {currentPage + 1}/{TOTAL_PAGES}
                </>
              ) : (
                <>
                  <span className="hidden sm:inline">Tahap 2 • </span>
                  Refleksi
                </>
              )}
            </div>
          </div>

          <div className="mt-3">
            <div className="mb-1.5 flex items-center justify-between text-xs text-slate2">
              <span>
                {stage === "riasec"
                  ? `${answeredCount} dari ${RIASEC_QUESTIONS.length} pertanyaan terjawab`
                  : "3 pertanyaan refleksi akhir"}
              </span>
              <span
                className="font-display text-sm font-bold text-navy"
                data-testid="quiz-progress-percent"
              >
                {progressPercentage}%
              </span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#EFEFE6]">
              <div
                className="h-full rounded-full bg-navy transition-[width] duration-300"
                style={{ width: `${progressPercentage}%` }}
              />
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-5 py-10 sm:py-12">
        {validationError && (
          <div
            className="mb-6 flex items-start gap-3 rounded-2xl border-l-4 border-orange bg-orange/10 p-5 text-sm text-navy"
            data-testid="quiz-validation-error"
          >
            <AlertCircle size={18} className="mt-0.5 shrink-0 text-orange" />
            <p className="font-body leading-relaxed">{validationError}</p>
          </div>
        )}

        {stage === "riasec" ? (
          <div>
            <div className="mb-7">
              <Eyebrow>Tahap 1 • Kuesioner RIASEC</Eyebrow>
              <h1 className="mt-2 font-display text-[28px] font-bold leading-tight text-navy sm:text-[32px]">
                Seberapa sesuai pernyataan berikut dengan dirimu?
              </h1>
              <Squiggle className="mt-2 h-3 w-16" color="#FF6B35" />
              <p className="mt-3 font-body text-sm leading-relaxed text-slate2">
                Pilih skala 1 (Sangat Tidak Setuju) sampai 5 (Sangat Setuju) sesuai
                kebiasaan dan minat aslimu.
              </p>
            </div>

            <div className="space-y-5">
              {pageQuestions.map((question, idx) => {
                const questionNumber = currentPage * QUESTIONS_PER_PAGE + idx + 1;
                const selectedValue = answers[question.id];

                return (
                  <div
                    key={question.id}
                    className="rounded-[24px] border border-line bg-white p-5 sm:p-6 transition-shadow duration-300 hover:shadow-[0_20px_40px_-28px_rgba(11,13,26,0.45)]"
                    data-testid={`quiz-question-${question.id}`}
                  >
                    <div className="mb-4 flex items-start gap-3">
                      <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full bg-navy font-display text-xs font-bold text-lime">
                        {questionNumber}
                      </span>
                      <p className="font-body text-sm font-medium leading-relaxed text-navy sm:text-base">
                        {question.text}
                      </p>
                    </div>

                    <div className="grid grid-cols-5 gap-2 sm:gap-3">
                      {LIKERT_OPTIONS.map((option) => {
                        const isSelected = selectedValue === option.value;
                        return (
                          <button
                            key={option.value}
                            type="button"
                            onClick={() =>
                              handleSelectAnswer(question.id, option.value)
                            }
                            data-testid={`quiz-q${question.id}-opt${option.value}`}
                            className={`flex flex-col items-center justify-center rounded-2xl border px-1.5 py-3 text-center transition-colors duration-300 ${
                              isSelected
                                ? "border-navy bg-navy text-lime"
                                : "border-line bg-paper/60 text-navy hover:border-navy"
                            }`}
                          >
                            <span className="font-display text-base font-bold sm:text-lg">
                              {option.value}
                            </span>
                            <span
                              className={`mt-1 font-body text-[11px] leading-tight ${
                                isSelected ? "text-paper" : "text-slate2"
                              }`}
                            >
                              {option.label}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-8 flex items-center justify-between gap-4">
              <button
                type="button"
                onClick={handlePrevPage}
                disabled={currentPage === 0}
                data-testid="quiz-prev-btn"
                className="group inline-flex items-center gap-2 rounded-full border border-line bg-white px-6 py-3 font-body text-xs font-bold text-navy transition-colors duration-300 hover:bg-navy hover:text-lime disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ArrowLeft
                  size={15}
                  className="transition-transform duration-300 group-hover:-translate-x-0.5"
                />
                Sebelumnya
              </button>

              <button
                type="button"
                onClick={handleNextPage}
                data-testid="quiz-next-btn"
                className="inline-flex items-center gap-2 rounded-full bg-lime px-7 py-3 font-body text-sm font-bold text-navy transition-transform duration-300 hover:-translate-y-0.5"
              >
                {currentPage === TOTAL_PAGES - 1
                  ? "Lanjut ke Refleksi"
                  : "Selanjutnya"}
                <ArrowRight size={16} />
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleAnalyzeSubmit} className="space-y-6">
            <div className="rounded-[24px] bg-navy p-6 sm:p-8">
              <div className="inline-flex items-center gap-2 rounded-full bg-lime px-3 py-1 font-body text-[11px] font-bold uppercase tracking-[0.12em] text-navy">
                <CheckCircle2 size={14} />
                30 Soal RIASEC Selesai
              </div>
              <h1 className="mt-4 font-display text-[28px] font-bold leading-tight text-paper sm:text-[32px]">
                Tahap 2: Ceritakan Preferensimu
              </h1>
              <p className="mt-2 font-body text-sm leading-relaxed text-zinc-300">
                Jawabanmu di bawah ini membantu AI Agent memahami konteks unikmu dan
                menyaring jurusan yang berisiko membuatmu tidak nyaman.
              </p>
            </div>

            <div className="space-y-5 rounded-[24px] border border-line bg-white p-6 sm:p-8">
              <div>
                <label
                  htmlFor="favorites"
                  className="mb-1.5 block font-display text-[15px] font-semibold text-navy"
                >
                  1. Mata pelajaran favorit &amp; aktivitas waktu luang
                </label>
                <p className="mb-2.5 font-body text-xs text-slate2">
                  Contoh: Saya suka Biologi dan Bahasa Inggris. Di waktu luang saya
                  senang membuat poster digital dan membaca artikel kesehatan.
                </p>
                <textarea
                  id="favorites"
                  data-testid="reflection-favorites"
                  required
                  rows={3}
                  value={reflections.favorites}
                  onChange={(e) =>
                    setReflections((prev) => ({
                      ...prev,
                      favorites: e.target.value,
                    }))
                  }
                  placeholder="Tuliskan mata pelajaran yang kamu sukai dan kegiatan yang membuatmu lupa waktu..."
                  className="w-full rounded-2xl border border-line bg-paper/50 px-4 py-3 font-body text-sm text-navy placeholder:text-slate2/70 outline-none transition-colors duration-300 focus:border-navy focus:bg-white focus:ring-2 focus:ring-lime"
                />
              </div>

              <div>
                <label
                  htmlFor="avoided"
                  className="mb-1.5 block font-display text-[15px] font-semibold text-navy"
                >
                  2. Aktivitas, pelajaran, atau jenis tugas yang paling
                  dihindari/dibenci
                </label>
                <p className="mb-2.5 font-body text-xs text-slate2">
                  Contoh: Saya paling menghindari hafalan pasal hukum yang panjang atau
                  menghitung rumus fisika mekanika berjam-jam.
                </p>
                <textarea
                  id="avoided"
                  data-testid="reflection-avoided"
                  required
                  rows={3}
                  value={reflections.avoided}
                  onChange={(e) =>
                    setReflections((prev) => ({
                      ...prev,
                      avoided: e.target.value,
                    }))
                  }
                  placeholder="Tuliskan hal-hal yang paling membuatmu stres atau cepat bosan..."
                  className="w-full rounded-2xl border border-line bg-paper/50 px-4 py-3 font-body text-sm text-navy placeholder:text-slate2/70 outline-none transition-colors duration-300 focus:border-navy focus:bg-white focus:ring-2 focus:ring-lime"
                />
              </div>

              <div>
                <label
                  htmlFor="workEnvironment"
                  className="mb-1.5 block font-display text-[15px] font-semibold text-navy"
                >
                  3. Gambaran lingkungan kerja yang diinginkan 5 tahun setelah lulus
                </label>
                <p className="mb-2.5 font-body text-xs text-slate2">
                  Contoh: Bekerja di tim kreatif yang fleksibel, banyak berdiskusi
                  dengan orang, atau bekerja di laboratorium/riset yang tenang.
                </p>
                <textarea
                  id="workEnvironment"
                  data-testid="reflection-work-env"
                  required
                  rows={3}
                  value={reflections.workEnvironment}
                  onChange={(e) =>
                    setReflections((prev) => ({
                      ...prev,
                      workEnvironment: e.target.value,
                    }))
                  }
                  placeholder="Bayangkan keseharian kerja yang membuatmu bersemangat 5 tahun lagi..."
                  className="w-full rounded-2xl border border-line bg-paper/50 px-4 py-3 font-body text-sm text-navy placeholder:text-slate2/70 outline-none transition-colors duration-300 focus:border-navy focus:bg-white focus:ring-2 focus:ring-lime"
                />
              </div>
            </div>

            <div className="flex flex-col-reverse items-stretch justify-between gap-4 sm:flex-row sm:items-center">
              <button
                type="button"
                onClick={handlePrevPage}
                disabled={isSubmitting}
                data-testid="quiz-back-questions-btn"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-line bg-white px-6 py-3 font-body text-xs font-bold text-navy transition-colors duration-300 hover:bg-navy hover:text-lime disabled:opacity-40"
              >
                <ArrowLeft size={15} />
                Kembali ke Soal
              </button>

              <button
                type="submit"
                disabled={isSubmitting}
                data-testid="quiz-submit-analyze-btn"
                className="inline-flex items-center justify-center gap-2.5 rounded-full bg-lime px-8 py-3.5 font-body text-sm font-bold text-navy transition-transform duration-300 hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 size={17} className="animate-spin" />
                    AI Agent Sedang Menganalisis...
                  </>
                ) : (
                  <>
                    <Sparkles size={17} />
                    Analisis Hasil Saya
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </main>
    </div>
  );
}

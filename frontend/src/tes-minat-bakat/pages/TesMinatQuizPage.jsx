import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  GraduationCap,
  Loader2,
  Sparkles,
} from "lucide-react";
import { LIKERT_OPTIONS, RIASEC_QUESTIONS } from "../data/questions";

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

  useEffect(() => {
    document.title = "Kuesioner RIASEC & Refleksi | ArahKuliah AI";
  }, []);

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
      const { scores, hollandCode } = calculateRiasecScores(answers);
      const apiBase = process.env.REACT_APP_ANALYZE_API_URL || "";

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

      const storedPayload = {
        scores,
        hollandCode,
        reflections: {
          favorites: reflections.favorites.trim(),
          avoided: reflections.avoided.trim(),
          workEnvironment: reflections.workEnvironment.trim(),
        },
        analysis: data,
        createdAt: new Date().toISOString(),
      };

      sessionStorage.setItem("arahkuliah_result", JSON.stringify(storedPayload));
      navigate("/tes-minat-bakat/result");
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Terjadi kesalahan jaringan. Silakan coba lagi.";
      setValidationError(message);
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-indigo-50/60 via-slate-50 to-white font-body text-slate-900">
      {/* Header + Progress Bar */}
      <header className="sticky top-0 z-20 bg-white/90 backdrop-blur-md border-b border-indigo-100">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-3.5">
          <div className="flex items-center justify-between gap-4">
            <Link
              to="/tes-minat-bakat"
              className="inline-flex items-center gap-2 text-sm font-semibold text-slate-800 hover:text-indigo-600 transition-colors"
            >
              <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center">
                <GraduationCap className="w-4 h-4" />
              </div>
              <span>ArahKuliah AI</span>
            </Link>

            <div className="text-xs sm:text-sm font-medium text-indigo-700 bg-indigo-50 px-3 py-1 rounded-full border border-indigo-100">
              {stage === "riasec"
                ? `Tahap 1 • Halaman ${currentPage + 1} dari ${TOTAL_PAGES}`
                : "Tahap 2 • Refleksi Terbuka"}
            </div>
          </div>

          <div className="mt-3">
            <div className="flex items-center justify-between text-xs text-slate-500 mb-1.5">
              <span>
                {stage === "riasec"
                  ? `${answeredCount} dari ${RIASEC_QUESTIONS.length} pertanyaan terjawab`
                  : "3 pertanyaan refleksi akhir"}
              </span>
              <span className="font-semibold text-indigo-600">
                {progressPercentage}%
              </span>
            </div>
            <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full transition-all duration-300"
                style={{ width: `${progressPercentage}%` }}
              />
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
        {validationError && (
          <div className="mb-6 flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
            <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
            <p>{validationError}</p>
          </div>
        )}

        {stage === "riasec" ? (
          <div>
            <div className="mb-6">
              <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
                Seberapa sesuai pernyataan berikut dengan dirimu?
              </h1>
              <p className="mt-1 text-sm text-slate-600">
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
                    className="bg-white rounded-2xl border border-indigo-100/90 p-5 sm:p-6 shadow-sm"
                  >
                    <div className="flex items-start gap-3 mb-4">
                      <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-indigo-50 text-indigo-700 font-bold text-xs shrink-0 mt-0.5">
                        {questionNumber}
                      </span>
                      <p className="text-slate-800 font-medium text-sm sm:text-base leading-relaxed">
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
                            className={`flex flex-col items-center justify-center rounded-xl border py-2.5 px-1.5 text-center transition-all ${
                              isSelected
                                ? "border-indigo-600 bg-indigo-600 text-white shadow-sm shadow-indigo-200"
                                : "border-slate-200 bg-slate-50/70 text-slate-700 hover:border-indigo-300 hover:bg-indigo-50/50"
                            }`}
                          >
                            <span className="text-base sm:text-lg font-bold">
                              {option.value}
                            </span>
                            <span
                              className={`text-[10px] sm:text-[11px] leading-tight mt-1 ${
                                isSelected ? "text-indigo-100" : "text-slate-500"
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
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                Sebelumnya
              </button>

              <button
                type="button"
                onClick={handleNextPage}
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 text-sm font-semibold shadow-sm shadow-indigo-200 transition-colors"
              >
                {currentPage === TOTAL_PAGES - 1
                  ? "Lanjut ke Refleksi"
                  : "Selanjutnya"}
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleAnalyzeSubmit} className="space-y-6">
            <div className="bg-indigo-600 text-white rounded-2xl p-6 shadow-md shadow-indigo-200/60">
              <div className="flex items-center gap-2 text-indigo-100 text-xs font-semibold uppercase tracking-wider">
                <CheckCircle2 className="w-4 h-4" />
                30 Soal RIASEC Selesai
              </div>
              <h1 className="text-xl sm:text-2xl font-bold mt-1.5">
                Tahap 2: Ceritakan Preferensimu
              </h1>
              <p className="mt-1.5 text-sm text-indigo-100 leading-relaxed">
                Jawabanmu di bawah ini membantu AI Agent memahami konteks unikmu dan
                menyaring jurusan yang berisiko membuatmu tidak nyaman.
              </p>
            </div>

            <div className="bg-white rounded-2xl border border-indigo-100 p-5 sm:p-6 shadow-sm space-y-5">
              <div>
                <label
                  htmlFor="favorites"
                  className="block text-sm font-semibold text-slate-900 mb-1.5"
                >
                  1. Mata pelajaran favorit &amp; aktivitas waktu luang
                </label>
                <p className="text-xs text-slate-500 mb-2">
                  Contoh: Saya suka Biologi dan Bahasa Inggris. Di waktu luang saya
                  senang membuat poster digital dan membaca artikel kesehatan.
                </p>
                <textarea
                  id="favorites"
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
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100"
                />
              </div>

              <div>
                <label
                  htmlFor="avoided"
                  className="block text-sm font-semibold text-slate-900 mb-1.5"
                >
                  2. Aktivitas, pelajaran, atau jenis tugas yang paling dihindari/dibenci
                </label>
                <p className="text-xs text-slate-500 mb-2">
                  Contoh: Saya paling menghindari hafalan pasal hukum yang panjang atau
                  menghitung rumus fisika mekanika berjam-jam.
                </p>
                <textarea
                  id="avoided"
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
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100"
                />
              </div>

              <div>
                <label
                  htmlFor="workEnvironment"
                  className="block text-sm font-semibold text-slate-900 mb-1.5"
                >
                  3. Gambaran lingkungan kerja yang diinginkan 5 tahun setelah lulus
                </label>
                <p className="text-xs text-slate-500 mb-2">
                  Contoh: Bekerja di tim kreatif yang fleksibel, banyak berdiskusi dengan
                  orang, atau bekerja di laboratorium/riset yang tenang.
                </p>
                <textarea
                  id="workEnvironment"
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
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100"
                />
              </div>
            </div>

            <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-4">
              <button
                type="button"
                onClick={handlePrevPage}
                disabled={isSubmitting}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                Kembali ke Soal
              </button>

              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex items-center justify-center gap-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-7 py-3.5 text-sm sm:text-base font-semibold shadow-lg shadow-indigo-200 disabled:opacity-70 disabled:cursor-not-allowed transition-all"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    AI Agent Sedang Menganalisis...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5" />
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

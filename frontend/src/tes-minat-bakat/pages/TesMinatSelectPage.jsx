import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  BrainCircuit,
  Clock,
  Compass,
  GraduationCap,
  Sparkles,
} from "lucide-react";
import { TesMinatBrand } from "../components/TesMinatBrand";
import { Eyebrow, Reveal } from "../../components/landing/Reveal";
import { Squiggle } from "../../components/landing/Learn";
import { supabase } from "../../lib/supabaseClient";
import { buildBreadcrumbSchema, useSeo } from "../../lib/seo";

const AVAILABLE_TESTS = [
  {
    id: "riasec",
    badge: "Tersedia Sekarang",
    available: true,
    icon: Compass,
    title: "Tes Minat Bakat (RIASEC + Refleksi AI)",
    description:
      "Pemetaan 6 dimensi kepribadian Holland Code (Realistic, Investigative, Artistic, Social, Enterprising, Conventional) dan 3 refleksi personal untuk menghasilkan 3 jurusan terbaik, 3 alternatif, dan Red Flag Filter.",
    duration: "5–7 menit",
    questions: "30 soal + 3 refleksi",
    to: "/tes-minat-bakat/test",
  },
  {
    id: "academic-readiness",
    badge: "Segera Hadir",
    available: false,
    icon: GraduationCap,
    title: "Tes Kesiapan Akademik & Bahasa Türkiye",
    description:
      "Evaluasi kesiapan studi dengan pengantar Bahasa Turki (TÖMER) atau Bahasa Inggris serta pemetaan jalur masuk universitas negeri dan swasta.",
    duration: "±10 menit",
    questions: "Segera tersedia",
    to: null,
  },
  {
    id: "learning-style",
    badge: "Segera Hadir",
    available: false,
    icon: BrainCircuit,
    title: "Tes Gaya Belajar & Adaptasi Lingkungan",
    description:
      "Mengukur gaya belajar mandiri, preferensi kota pelajar di Türkiye, dan kesiapan beradaptasi di lingkungan kampus internasional.",
    duration: "±8 menit",
    questions: "Segera tersedia",
    to: null,
  },
];

export default function TesMinatSelectPage() {
  const [userName, setUserName] = useState("");
  useSeo({
    title: "Pilih Jenis Tes Minat Bakat | TurkiUp",
    description:
      "Pilih tes minat bakat RIASEC Holland Code dengan refleksi AI untuk mendapatkan rekomendasi jurusan kuliah yang paling sesuai.",
    canonicalPath: "/tes-minat-bakat/pilih-tes",
    structuredData: buildBreadcrumbSchema([
      { name: "Beranda", path: "/" },
      { name: "ArahKuliah AI", path: "/tes-minat-bakat" },
      { name: "Pilih Tes", path: "/tes-minat-bakat/pilih-tes" },
    ]),
  });

  useEffect(() => {
    if (!supabase) return undefined;
    let active = true;
    supabase.auth.getUser().then(async ({ data }) => {
      if (!data.user) return;
      const { data: profile } = await supabase.from("users").select("name").eq("auth_user_id", data.user.id).maybeSingle();
      if (active) setUserName(profile?.name?.trim().split(/\s+/)[0] || data.user.user_metadata?.name?.trim().split(/\s+/)[0] || "Siswa");
    });
    return () => { active = false; };
  }, []);

  return (
    <div
      className="min-h-screen flex flex-col bg-paper font-body text-navy"
      data-testid="tes-minat-select-page"
    >
      <header className="sticky top-0 z-20 h-[72px] border-b border-line bg-paper/90 backdrop-blur-md">
        <div className="mx-auto flex h-full max-w-[1200px] items-center justify-between px-5 lg:px-8">
          <TesMinatBrand />
          <div className="flex items-center gap-2">
            {userName && <span className="hidden rounded-full bg-lime px-3 py-1 font-body text-[11px] font-bold text-navy sm:inline">Halo, {userName}</span>}
            <Link
            to="/tes-minat-bakat"
            className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-4 py-2 font-body text-xs font-bold text-navy transition-colors hover:border-navy"
          >
            <ArrowLeft size={14} />
            Kembali
          </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 py-12 sm:py-16">
        <div className="mx-auto max-w-[1200px] px-5 lg:px-8">
          <Reveal className="max-w-2xl">
            <Eyebrow>Pilih Tes Asesmen</Eyebrow>
            <h1 className="mt-3 font-display text-3xl font-bold leading-tight text-navy sm:text-5xl">
              Pilih tes yang ingin kamu kerjakan.
            </h1>
            <Squiggle className="mt-3 h-3 w-20" color="#FF6B35" />
            <p className="mt-4 font-body text-sm leading-relaxed text-slate2 sm:text-base">
              Pilih asesmen di bawah ini sesuai kebutuhan persiapan kuliahmu. Hasil
              tes akan tersimpan otomatis ke akun dan riwayat Portal Siswa.
            </p>
          </Reveal>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {AVAILABLE_TESTS.map((test) => {
              const Icon = test.icon;
              return (
                <article
                  key={test.id}
                  data-testid={`test-option-${test.id}`}
                  className={`flex flex-col justify-between rounded-[26px] border p-6 transition-all duration-300 ${
                    test.available
                      ? "border-navy bg-white shadow-[0_20px_50px_-34px_rgba(11,13,26,0.45)]"
                      : "border-line bg-white/70 opacity-80"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`grid h-11 w-11 place-items-center rounded-2xl ${
                          test.available
                            ? "bg-navy text-lime"
                            : "bg-[#EFEFE6] text-slate2"
                        }`}
                      >
                        <Icon size={20} />
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-3 py-1 font-body text-[11px] font-bold ${
                          test.available
                            ? "bg-lime text-navy"
                            : "bg-[#EFEFE6] text-slate2"
                        }`}
                      >
                        {test.available && <Sparkles size={12} />}
                        {test.badge}
                      </span>
                    </div>

                    <h2 className="mt-5 font-display text-xl font-bold leading-snug text-navy">
                      {test.title}
                    </h2>
                    <p className="mt-2.5 font-body text-sm leading-relaxed text-slate2">
                      {test.description}
                    </p>
                  </div>

                  <div className="mt-6 border-t border-line pt-4">
                    <div className="mb-4 flex items-center justify-between text-xs font-semibold text-slate2">
                      <span className="inline-flex items-center gap-1.5">
                        <Clock size={13} className="text-orange" />
                        {test.duration}
                      </span>
                      <span>{test.questions}</span>
                    </div>

                    {test.available && test.to ? (
                      <Link
                        to={test.to}
                        data-testid={`start-test-${test.id}`}
                        className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-lime px-5 py-3 font-body text-xs font-bold text-navy transition-transform duration-300 hover:-translate-y-0.5"
                      >
                        Mulai Tes Ini
                        <ArrowRight size={15} />
                      </Link>
                    ) : (
                      <button
                        type="button"
                        disabled
                        className="inline-flex w-full cursor-not-allowed items-center justify-center rounded-full bg-[#EFEFE6] px-5 py-3 font-body text-xs font-bold text-slate2"
                      >
                        Segera Hadir
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </main>

      <footer className="border-t border-line bg-navy py-6 text-center font-body text-xs text-zinc-300">
        TurkiUp • ArahKuliah AI — Tes Minat Bakat RIASEC &amp; Rekomendasi Jurusan
      </footer>
    </div>
  );
}

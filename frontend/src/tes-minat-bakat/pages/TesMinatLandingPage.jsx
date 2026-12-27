import { useEffect } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  BrainCircuit,
  CheckCircle2,
  Clock,
  Compass,
  GraduationCap,
  ShieldAlert,
} from "lucide-react";
import { TesMinatBrand } from "../components/TesMinatBrand";
import { Eyebrow, Reveal } from "../../components/landing/Reveal";
import { Squiggle } from "../../components/landing/Learn";
import { buildBreadcrumbSchema, SITE_URL, useSeo } from "../../lib/seo";

export default function TesMinatLandingPage() {
  useSeo({
    title: "Tes Minat Bakat & Rekomendasi Jurusan AI | TurkiUp",
    description:
      "Tes minat bakat RIASEC Holland Code yang dipadukan dengan AI Agent untuk membantu calon mahasiswa menentukan jurusan kuliah terbaik di Turki.",
    canonicalPath: "/tes-minat-bakat",
    structuredData: [
      {
        "@context": "https://schema.org",
        "@type": "WebApplication",
        name: "ArahKuliah AI — Tes Minat Bakat TurkiUp",
        applicationCategory: "EducationalApplication",
        operatingSystem: "Web",
        url: `${SITE_URL}/tes-minat-bakat`,
        inLanguage: "id",
      },
      buildBreadcrumbSchema([
        { name: "Beranda", path: "/" },
        { name: "ArahKuliah AI", path: "/tes-minat-bakat" },
      ]),
    ],
  });

  return (
    <div
      className="min-h-screen flex flex-col bg-paper font-body text-navy"
      data-testid="tes-minat-landing-page"
    >
      <header className="sticky top-0 z-20 h-[72px] border-b border-line bg-paper/90 backdrop-blur-md">
        <div className="mx-auto flex h-full max-w-[1200px] items-center justify-between px-5 lg:px-8">
          <TesMinatBrand />
          <Link
            to="/tes-minat-bakat/pilih-tes"
            data-testid="tes-minat-nav-cta"
            className="inline-flex items-center gap-2 rounded-full bg-lime px-5 py-2.5 font-body text-xs font-bold text-navy transition-transform duration-300 hover:-translate-y-0.5"
          >
            Mulai Tes
            <ArrowRight size={15} />
          </Link>
        </div>
      </header>

      <main className="flex-1">
        <section
          className="bg-paper py-16 sm:py-24"
          data-testid="tes-minat-hero-section"
        >
          <div className="mx-auto max-w-[1200px] px-5 lg:px-8">
            <Reveal className="max-w-3xl">
              <Eyebrow>RIASEC Holland Code + AI Agent</Eyebrow>
              <h1 className="mt-4 font-display text-[44px] font-bold leading-[1.02] tracking-tight text-navy sm:text-6xl lg:text-[68px]">
                Temukan jurusan kuliah yang tepat.
              </h1>
              <p className="-mt-1 font-script text-[44px] font-bold leading-none text-navy sm:text-[52px]">
                Tanpa salah jurusan.
              </p>
              <Squiggle className="mt-3 h-3.5 w-24" color="#FF6B35" />

              <p className="mt-6 max-w-2xl font-body text-sm leading-relaxed text-slate2 sm:text-base">
                Kami menggabungkan tes psikometri{" "}
                <strong className="font-semibold text-navy">
                  RIASEC Holland Code
                </strong>{" "}
                dengan{" "}
                <strong className="font-semibold text-navy">AI Agent</strong> yang
                memahami minat, mata kuliah yang kamu hindari, serta realita
                perkuliahan sebelum kamu memilih jurusan.
              </p>

              <div className="mt-8 flex flex-col items-start gap-4 sm:flex-row sm:items-center">
                <Link
                  to="/tes-minat-bakat/pilih-tes"
                  data-testid="tes-minat-start-btn"
                  className="inline-flex items-center gap-2.5 rounded-full bg-lime px-7 py-3.5 font-body text-sm font-bold text-navy transition-transform duration-300 hover:-translate-y-0.5"
                >
                  Mulai Tes Sekarang
                  <ArrowRight size={16} />
                </Link>
                <div className="inline-flex items-center gap-2 font-body text-xs text-slate2">
                  <Clock size={15} className="text-orange" />
                  Estimasi 5–7 menit • Terintegrasi dengan Portal TurkiUp
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        <section
          className="bg-mint py-16 sm:py-20"
          data-testid="tes-minat-method-section"
        >
          <div className="mx-auto grid max-w-[1200px] gap-10 px-5 lg:grid-cols-[230px_1fr] lg:px-8">
            <Reveal>
              <Eyebrow>Metode Tes</Eyebrow>
              <h2 className="mt-3 font-display text-[28px] font-bold leading-tight text-navy sm:text-[30px]">
                Dua tahap
                <br />
                terpadu
              </h2>
              <p className="-mt-1 font-script text-[44px] font-bold leading-none text-navy">
                Akurat.
              </p>
              <Squiggle className="mt-2 h-3 w-16" color="#FF6B35" />
              <p className="mt-5 max-w-[210px] font-body text-sm leading-relaxed text-slate2">
                Mengukur kecenderungan minat sekaligus menyaring hal yang paling kamu
                hindari.
              </p>
            </Reveal>

            <div className="grid gap-5 md:grid-cols-2">
              <Reveal delay={0.05} className="h-full">
                <div
                  className="group flex h-full flex-col justify-between rounded-[24px] border border-line bg-white p-6 transition-shadow duration-300 hover:shadow-[0_20px_40px_-28px_rgba(11,13,26,0.45)]"
                  data-testid="tes-minat-stage-1-card"
                >
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <span className="rounded-full bg-lime px-3 py-1 font-body text-[11px] font-bold uppercase tracking-[0.12em] text-navy">
                        Tahap 1 • Psikometri
                      </span>
                      <span className="grid h-8 w-8 place-items-center rounded-full bg-lime text-navy transition-transform duration-300 group-hover:rotate-45">
                        <ArrowUpRight size={14} />
                      </span>
                    </div>
                    <div className="mt-5 grid h-11 w-11 place-items-center rounded-full bg-navy text-lime">
                      <Compass size={22} strokeWidth={1.7} />
                    </div>
                    <h3 className="mt-4 font-display text-xl font-bold text-navy">
                      30 Pertanyaan RIASEC Holland Code
                    </h3>
                    <p className="mt-2 font-body text-sm leading-relaxed text-slate2">
                      Mengukur kecenderunganmu pada 6 dimensi kepribadian karier:{" "}
                      <strong className="text-navy">
                        Realistic, Investigative, Artistic, Social, Enterprising,
                      </strong>{" "}
                      dan <strong className="text-navy">Conventional</strong>. Dibagi
                      menjadi 6 halaman ringkas agar nyaman diisi.
                    </p>
                  </div>
                </div>
              </Reveal>

              <Reveal delay={0.13} className="h-full">
                <div
                  className="group flex h-full flex-col justify-between rounded-[24px] border border-line bg-white p-6 transition-shadow duration-300 hover:shadow-[0_20px_40px_-28px_rgba(11,13,26,0.45)]"
                  data-testid="tes-minat-stage-2-card"
                >
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <span className="rounded-full bg-orange px-3 py-1 font-body text-[11px] font-bold uppercase tracking-[0.12em] text-white">
                        Tahap 2 • AI Agent
                      </span>
                      <span className="grid h-8 w-8 place-items-center rounded-full bg-lime text-navy transition-transform duration-300 group-hover:rotate-45">
                        <ArrowUpRight size={14} />
                      </span>
                    </div>
                    <div className="mt-5 grid h-11 w-11 place-items-center rounded-full bg-navy text-lime">
                      <BrainCircuit size={22} strokeWidth={1.7} />
                    </div>
                    <h3 className="mt-4 font-display text-xl font-bold text-navy">
                      Refleksi Terbuka &amp; Red Flag Filter
                    </h3>
                    <p className="mt-2 font-body text-sm leading-relaxed text-slate2">
                      Kamu menuliskan pelajaran favorit, tugas yang paling dihindari,
                      dan lingkungan kerja impianmu. AI Agent mencocokkan profilmu
                      dengan database jurusan serta menyaring jurusan yang berisiko
                      membuatmu tertekan.
                    </p>
                  </div>
                </div>
              </Reveal>
            </div>
          </div>
        </section>

        <section
          className="bg-paper py-16 sm:py-20"
          data-testid="tes-minat-output-section"
        >
          <div className="mx-auto max-w-[1200px] px-5 lg:px-8">
            <Reveal>
              <div className="rounded-[28px] bg-navy p-7 sm:p-10">
                <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
                  <div className="max-w-2xl">
                    <Eyebrow>Laporan Lengkap</Eyebrow>
                    <h2 className="mt-3 font-display text-[28px] font-bold leading-tight text-paper sm:text-[32px]">
                      Hasil Lengkap yang Akan Kamu Dapatkan
                    </h2>
                    <p className="mt-2 font-body text-sm leading-relaxed text-zinc-300">
                      Semua hasil dapat langsung dicetak atau disimpan sebagai PDF
                      untuk diskusi bersama orang tua maupun mentor TurkiUp.
                    </p>
                  </div>
                  <Link
                    to="/tes-minat-bakat/test"
                    data-testid="tes-minat-bottom-cta"
                    className="inline-flex shrink-0 items-center gap-2 self-start rounded-full bg-lime px-6 py-3 font-body text-sm font-bold text-navy transition-transform duration-300 hover:-translate-y-0.5 lg:self-auto"
                  >
                    Coba Tes Sekarang
                    <ArrowRight size={16} />
                  </Link>
                </div>

                <div className="mt-8 grid gap-5 md:grid-cols-3">
                  <div className="rounded-2xl border border-white/15 bg-white/5 p-6">
                    <CheckCircle2 size={24} strokeWidth={1.7} className="text-lime" />
                    <h3 className="mt-4 font-display text-[17px] font-bold text-paper">
                      Profil &amp; Grafik RIASEC
                    </h3>
                    <p className="mt-2 font-body text-sm leading-relaxed text-zinc-300">
                      Kode Holland 3 huruf tertinggi beserta visualisasi skor 6 dimensi
                      dan analisis gaya belajarmu.
                    </p>
                  </div>

                  <div className="rounded-2xl border border-white/15 bg-white/5 p-6">
                    <GraduationCap
                      size={24}
                      strokeWidth={1.7}
                      className="text-lime"
                    />
                    <h3 className="mt-4 font-display text-[17px] font-bold text-paper">
                      3 Jurusan Terbaik + Realita Kuliah
                    </h3>
                    <p className="mt-2 font-body text-sm leading-relaxed text-zinc-300">
                      Persentase kecocokan, alasan personal, prospek karier, hingga
                      peringatan mata kuliah tersulit.
                    </p>
                  </div>

                  <div className="rounded-2xl border border-white/15 bg-white/5 p-6">
                    <ShieldAlert size={24} strokeWidth={1.7} className="text-orange" />
                    <h3 className="mt-4 font-display text-[17px] font-bold text-paper">
                      Red Flag &amp; Rencana Aksi
                    </h3>
                    <p className="mt-2 font-body text-sm leading-relaxed text-zinc-300">
                      Daftar jurusan yang sebaiknya dihindari dan 3 langkah konkret
                      sebelum memutuskan pilihan.
                    </p>
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </section>
      </main>

      <footer className="border-t border-line bg-navy py-6 text-center font-body text-xs text-zinc-300">
        TurkiUp • ArahKuliah AI — Tes Minat Bakat RIASEC &amp; Rekomendasi Jurusan
      </footer>
    </div>
  );
}

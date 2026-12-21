import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CalendarCheck,
  CheckCircle2,
  Eye,
  EyeOff,
  GraduationCap,
  Headset,
  Lock,
  Mail,
  MessageCircle,
  Sparkles,
} from "lucide-react";
import { Logo } from "../components/landing/Logo";
import { Eyebrow, Reveal } from "../components/landing/Reveal";
import { Squiggle } from "../components/landing/Learn";
import { WA_URL } from "../data/content";
import { supabase } from "../lib/supabaseClient";
import { getPostLoginRedirect } from "@turkiup/auth";

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(false);

  const redirectTarget = getPostLoginRedirect(location.search, "https://my.turkiup.id/");
  const isWaCrmRedirect = (() => {
    try {
      return new URL(redirectTarget).hostname === "wa.turkiup.id";
    } catch {
      return false;
    }
  })();

  useEffect(() => {
    document.title = isWaCrmRedirect
      ? "Masuk Staff WhatsApp CRM | TurkiUp"
      : "Masuk Akun Siswa | TurkiUp";
  }, [isWaCrmRedirect]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setNotice("");

    if (!email.trim() || !email.includes("@")) {
      setError("Mohon masukkan alamat email yang valid.");
      return;
    }
    if (password.length < 6) {
      setError("Kata sandi minimal 6 karakter.");
      return;
    }
    if (!supabase) {
      setError("Layanan login belum terhubung. Silakan hubungi admin TurkiUp.");
      return;
    }

    setLoading(true);
    const { error: authError } = await supabase.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password,
    });
    setLoading(false);
    if (authError) {
      setError(authError.message === "Invalid login credentials"
        ? "Email atau kata sandi tidak sesuai."
        : `Login gagal: ${authError.message}`);
      return;
    }
    setNotice("Berhasil masuk — mengarahkan ke aplikasi...");
    const redirect = getPostLoginRedirect(location.search, "https://my.turkiup.id/");
    setTimeout(() => window.location.replace(redirect), 400);
  };

  return (
    <div
      className="min-h-screen flex flex-col bg-paper font-body text-navy"
      data-testid="login-page"
    >
      {/* Top Navbar */}
      <header className="sticky top-0 z-20 h-[72px] border-b border-line bg-paper/95 backdrop-blur-md">
        <div className="mx-auto flex h-full max-w-[1200px] items-center justify-between gap-4 px-5 lg:px-8">
          <Logo />
          <Link
            to={process.env.REACT_APP_PUBLIC_URL || "https://www.turkiup.id/"}
            data-testid="login-back-home"
            className="group inline-flex items-center gap-2 rounded-full border border-line bg-white px-4 py-2 font-body text-xs font-bold text-navy transition-colors duration-300 hover:bg-navy hover:text-lime sm:px-5 sm:py-2.5"
          >
            <ArrowLeft
              size={14}
              className="transition-transform duration-300 group-hover:-translate-x-0.5"
            />
            <span className="hidden sm:inline">Kembali ke </span>Beranda
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 py-10 sm:py-16">
        <div className="mx-auto grid max-w-[1120px] items-stretch gap-6 px-5 lg:grid-cols-2 lg:gap-8 lg:px-8">
          {/* Info Panel (Dark Navy Card) */}
          <Reveal className="order-2 flex lg:order-1">
            <div className="flex w-full flex-col justify-between rounded-[28px] bg-navy p-7 sm:p-10">
              <div>
                <Eyebrow>
                  {isWaCrmRedirect
                    ? "TurkiUp Connect · Omnichat"
                    : "Portal Siswa & Pendaftar"}
                </Eyebrow>
                <h1 className="mt-3 font-display text-[32px] font-bold leading-[1.08] tracking-tight text-paper sm:text-[42px]">
                  {isWaCrmRedirect
                    ? "Kelola WhatsApp CRM TurkiUp."
                    : "Masuk ke perjalanan kuliah Turkimu."}
                </h1>
                <p className="-mt-1 font-script text-[40px] font-bold leading-none text-lime sm:text-[46px]">
                  {isWaCrmRedirect ? "Tanpa ribet." : "Lebih terarah."}
                </p>
                <Squiggle className="mt-3 h-3 w-20" color="#FF6B35" />
                <p className="mt-5 font-body text-sm leading-relaxed text-zinc-300">
                  {isWaCrmRedirect
                    ? "Masuk menggunakan akun staff TurkiUp yang telah diberi izin akses untuk membalas pesan, mengelola leads, dan mengirim template WhatsApp."
                    : "Akses hasil Tes Minat Bakat ArahKuliah AI, layanan pendampingan pendaftaran, dan progres persiapan kuliahmu di Turki."}
                </p>
              </div>

              <div className="mt-8 space-y-4">
                <div className="flex items-start gap-3.5 rounded-2xl border border-white/15 bg-white/5 p-4">
                  <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-lime text-navy">
                    <Sparkles size={17} />
                  </div>
                  <div>
                    <h2 className="font-display text-[15px] font-bold text-paper">
                      Tes Minat Bakat AI Agent
                    </h2>
                    <p className="mt-0.5 font-body text-xs leading-relaxed text-zinc-300">
                      Simpan riwayat skor RIASEC dan rekomendasi jurusan terbaikmu.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5 rounded-2xl border border-white/15 bg-white/5 p-4">
                  <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-orange text-white">
                    <GraduationCap size={17} />
                  </div>
                  <div>
                    <h2 className="font-display text-[15px] font-bold text-paper">
                      Pendampingan Kuliah Turki
                    </h2>
                    <p className="mt-0.5 font-body text-xs leading-relaxed text-zinc-300">
                      Pantau progres pendaftaran universitas dan jadwal intake terbaru.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5 rounded-2xl border border-white/15 bg-white/5 p-4">
                  <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white/15 text-lime">
                    <CalendarCheck size={17} />
                  </div>
                  <div>
                    <h2 className="font-display text-[15px] font-bold text-paper">
                      Pantau Jadwal &amp; Berkas
                    </h2>
                    <p className="mt-0.5 font-body text-xs leading-relaxed text-zinc-300">
                      Cek tenggat waktu pendaftaran dan kelengkapan dokumenmu dengan mudah.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </Reveal>

          {/* Login Form Card */}
          <Reveal delay={0.08} className="order-1 flex lg:order-2">
            <div className="flex w-full flex-col justify-between rounded-[28px] border border-line bg-white p-6 sm:p-9">
              <div>
                <div className="mb-6">
                <span className="rounded-full bg-lime px-3 py-1 font-body text-[11px] font-bold uppercase tracking-[0.12em] text-navy">
                  {isWaCrmRedirect ? "Masuk Akun Staff" : "Masuk Akun Siswa"}
                </span>
                <h2 className="mt-3 font-display text-[28px] font-bold leading-tight text-navy">
                  {isWaCrmRedirect
                    ? "Masuk ke WhatsApp CRM"
                    : "Selamat datang kembali"}
                </h2>
                <p className="mt-1 font-body text-sm text-slate2">
                  {isWaCrmRedirect
                    ? "Gunakan email dan kata sandi staff TurkiUp untuk mengakses wa.turkiup.id."
                    : "Masukkan email dan kata sandi akun pendaftar TurkiUp kamu."}
                </p>
              </div>

              {error && (
                <div
                  className="mb-5 flex items-start gap-3 rounded-2xl border-l-4 border-orange bg-orange/10 p-4 text-xs text-navy sm:text-sm"
                  data-testid="login-error-box"
                >
                  <AlertCircle size={17} className="mt-0.5 shrink-0 text-orange" />
                  <p>{error}</p>
                </div>
              )}

              {notice && (
                <div
                  className="mb-5 flex items-start gap-3 rounded-2xl border border-line bg-mint p-4 text-xs text-navy sm:text-sm"
                  data-testid="login-success-box"
                >
                  <CheckCircle2 size={17} className="mt-0.5 shrink-0 text-navy" />
                  <p className="font-medium">{notice}</p>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                <div>
                  <label
                    htmlFor="login-email"
                    className="block font-display text-[14px] font-semibold text-navy"
                  >
                    Email
                  </label>
                  <div className="relative mt-2">
                    <Mail
                      size={16}
                      className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate2"
                    />
                    <input
                      id="login-email"
                      type="email"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="nama@email.com"
                      data-testid="login-email-input"
                      className="w-full rounded-2xl border border-line bg-paper/40 py-3 pl-11 pr-4 font-body text-sm text-navy placeholder:text-slate2/70 outline-none transition-colors duration-300 focus:border-navy focus:bg-white focus:ring-2 focus:ring-lime"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor="login-password"
                      className="block font-display text-[14px] font-semibold text-navy"
                    >
                      Kata Sandi
                    </label>
                    <button
                      type="button"
                      onClick={async () => {
                                              setError("");
                                              setNotice("");
                                              if (!email.trim() || !email.includes("@")) {
                                                setError("Masukkan email terlebih dahulu untuk reset kata sandi.");
                                                return;
                                              }
                                              if (!supabase) {
                                                setError("Layanan autentikasi belum terhubung.");
                                                return;
                                              }
                                              const { error: resetError } = await supabase.auth.resetPasswordForEmail(email.trim().toLowerCase(), {
                                                redirectTo: `${window.location.origin}/login`,
                                              });
                                              if (resetError) setError(`Reset kata sandi gagal: ${resetError.message}`);
                                              else setNotice("Tautan reset kata sandi telah dikirim ke email kamu.");
                                            }}
                      data-testid="login-forgot-btn"
                      className="font-body text-xs font-semibold text-orange transition-colors duration-300 hover:text-navy"
                    >
                      Lupa kata sandi?
                    </button>
                  </div>
                  <div className="relative mt-2">
                    <Lock
                      size={16}
                      className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate2"
                    />
                    <input
                      id="login-password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Masukkan kata sandi"
                      data-testid="login-password-input"
                      className="w-full rounded-2xl border border-line bg-paper/40 py-3 pl-11 pr-11 font-body text-sm text-navy placeholder:text-slate2/70 outline-none transition-colors duration-300 focus:border-navy focus:bg-white focus:ring-2 focus:ring-lime"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={
                        showPassword
                          ? "Sembunyikan kata sandi"
                          : "Tampilkan kata sandi"
                      }
                      data-testid="login-toggle-password"
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-slate2 transition-colors duration-300 hover:text-navy"
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                <label className="flex cursor-pointer items-center gap-2.5 font-body text-xs text-slate2">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    data-testid="login-remember-checkbox"
                    className="h-4 w-4 rounded border-line accent-navy"
                  />
                  Ingat sesi saya di perangkat ini
                </label>

                <button
                  type="submit"
                  data-testid="login-submit-btn"
                  disabled={loading}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-lime px-7 py-3.5 font-body text-sm font-bold text-navy transition-transform duration-300 hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? "Memeriksa..." : "Masuk Sekarang"}
                  {!loading && <ArrowRight size={16} />}
                </button>
              </form>
              </div>

              <div className="mt-7 space-y-5 border-t border-line pt-6">
                <p className="text-center font-body text-xs text-slate2 sm:text-sm">
                  Belum punya akun TurkiUp?{" "}
                  <a
                    href={process.env.REACT_APP_REGISTER_URL || "https://www.turkiup.id/register"}
                    data-testid="login-register-link"
                    className="font-bold text-navy underline decoration-orange decoration-2 underline-offset-4 transition-colors duration-300 hover:text-orange"
                  >
                    Daftar di sini
                  </a>
                </p>

                <div
                  className="flex flex-col justify-between gap-4 rounded-2xl border border-line bg-mint p-4 sm:flex-row sm:items-center sm:p-5"
                  data-testid="login-help-box"
                >
                  <div className="flex items-start gap-3">
                    <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-navy text-lime">
                      <Headset size={17} />
                    </div>
                    <div>
                      <h3 className="font-display text-[14px] font-bold text-navy">
                        Butuh bantuan masuk?
                      </h3>
                      <p className="mt-0.5 font-body text-xs leading-relaxed text-slate2">
                        Kendala akun atau pendaftaran? Hubungi CS / Admin TurkiUp.
                      </p>
                    </div>
                  </div>
                  <a
                    href={WA_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-testid="login-cs-whatsapp-btn"
                    className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full border border-line bg-white px-4 py-2 font-body text-xs font-bold text-navy transition-colors duration-300 hover:bg-navy hover:text-lime"
                  >
                    <MessageCircle size={14} />
                    Chat CS
                  </a>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </main>
    </div>
  );
}

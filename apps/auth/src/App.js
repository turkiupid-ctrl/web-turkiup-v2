import { useEffect, useMemo, useState } from "react";
import { BrowserRouter, Routes, Route, useLocation, useNavigate } from "react-router-dom";
import { AlertCircle, CheckCircle2, LockKeyhole, LogOut, Mail } from "lucide-react";
import "@/App.css";
import "@/index.css";
import { supabase } from "./lib/supabaseClient";
import LoginPage from "./pages/LoginPage";

const ALLOWED_ORIGINS = new Set(
  (process.env.REACT_APP_ALLOWED_APP_URLS || "")
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean)
    .map((value) => new URL(value).origin),
);

function safeRedirect(value) {
  const fallback = "https://my.turkiup.id/";
  try {
    const url = new URL(value || fallback);
    return ALLOWED_ORIGINS.has(url.origin) ? url.toString() : fallback;
  } catch {
    return fallback;
  }
}

function LoginCenter() {
  const location = useLocation();
  const navigate = useNavigate();
  const target = useMemo(() => safeRedirect(new URLSearchParams(location.search).get("redirect")), [location.search]);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    document.title = "Masuk TurkiUp";
    if (!supabase) {
      setError("Supabase belum dikonfigurasi di Auth Center.");
      setLoading(false);
      return undefined;
    }
    let active = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      setSession(data.session);
      setLoading(false);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => setSession(nextSession));
    return () => { active = false; listener.subscription.unsubscribe(); };
  }, []);

  useEffect(() => {
    if (!loading && session) window.location.replace(target);
  }, [loading, session, target]);

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    setNotice("");
    if (!supabase) return;
    setSubmitting(true);
    const { error: authError } = await supabase.auth.signInWithPassword({ email: email.trim().toLowerCase(), password });
    setSubmitting(false);
    if (authError) {
      setError(authError.message === "Invalid login credentials" ? "Email atau kata sandi tidak sesuai." : authError.message);
      return;
    }
    setNotice("Login berhasil. Mengarahkan kembali...");
  };

  const logout = async () => {
    await supabase?.auth.signOut();
    setSession(null);
    navigate("/", { replace: true });
  };

  if (loading) return <main className="grid min-h-screen place-items-center bg-paper text-sm text-slate2">Memeriksa sesi...</main>;
  if (session) return <main className="grid min-h-screen place-items-center bg-paper px-5 text-center text-navy"><div><CheckCircle2 className="mx-auto text-lime" size={40} /><p className="mt-4 font-display text-xl font-bold">Sesi aktif</p><p className="mt-2 text-sm text-slate2">Mengalihkan ke aplikasi...</p><button onClick={logout} className="mt-5 inline-flex items-center gap-2 rounded-full bg-navy px-5 py-3 text-xs font-bold text-lime"><LogOut size={14} /> Keluar</button></div></main>;

  return <main className="grid min-h-screen place-items-center bg-paper px-5 py-10 text-navy"><div className="w-full max-w-md rounded-[28px] border border-line bg-white p-7 shadow-[0_25px_70px_-30px_rgba(11,13,26,0.65)] sm:p-9"><div className="mb-7"><div className="mb-4 grid h-12 w-12 place-items-center rounded-2xl bg-navy text-lime"><LockKeyhole size={22} /></div><p className="text-[11px] font-bold uppercase tracking-[0.18em] text-orange">TurkiUp Auth Center</p><h1 className="mt-2 font-display text-3xl font-bold">Masuk sekali, akses semua aplikasi</h1><p className="mt-2 text-sm text-slate2">Login untuk Portal User, Portal Admin, dan Tes Minat Bakat.</p></div>{error && <div className="mb-5 flex gap-2 rounded-2xl border-l-4 border-orange bg-orange/10 p-4 text-sm"><AlertCircle size={17} className="shrink-0 text-orange" />{error}</div>}{notice && <div className="mb-5 flex gap-2 rounded-2xl bg-mint p-4 text-sm"><CheckCircle2 size={17} className="shrink-0" />{notice}</div>}<form onSubmit={submit} className="grid gap-4"><label className="grid gap-2 text-sm font-bold">Email<div className="relative"><Mail size={16} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate2" /><input required type="email" value={email} onChange={(event) => setEmail(event.target.value)} className="w-full rounded-xl border border-line bg-[#F8F8F3] px-4 py-3 pl-11 text-sm font-normal outline-none focus:border-navy focus:ring-2 focus:ring-lime" /></div></label><label className="grid gap-2 text-sm font-bold">Password<input required type="password" value={password} onChange={(event) => setPassword(event.target.value)} className="w-full rounded-xl border border-line bg-[#F8F8F3] px-4 py-3 text-sm font-normal outline-none focus:border-navy focus:ring-2 focus:ring-lime" /></label><button disabled={submitting} className="mt-2 rounded-full bg-lime px-6 py-3 text-sm font-bold disabled:opacity-60">{submitting ? "Memeriksa..." : "Masuk"}</button></form></div></main>;
}

export default function App() {
  return <BrowserRouter><Routes><Route path="/" element={<LoginPage />} /><Route path="/login" element={<LoginPage />} /><Route path="*" element={<LoginPage />} /></Routes></BrowserRouter>;
}

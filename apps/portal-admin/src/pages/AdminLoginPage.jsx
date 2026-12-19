import { useEffect, useState } from "react";
import { ArrowLeft, Lock, Mail } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabaseClient";

export default function AdminLoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    document.title = "Masuk Admin | TurkiUp";
  }, []);

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    if (!supabase) {
      setError("Supabase belum dikonfigurasi.");
      return;
    }
    setLoading(true);
    const { data, error: authError } = await supabase.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password,
    });
    if (authError) {
      setError("Email atau password admin tidak sesuai.");
      setLoading(false);
      return;
    }
    const { data: staff, error: staffError } = await supabase.from("staff").select("id, is_active").eq("auth_user_id", data.user.id).maybeSingle();
    if (staffError) {
      await supabase.auth.signOut();
      setError(`Profil admin tidak dapat diperiksa: ${staffError.message}`);
      setLoading(false);
      return;
    }
    if (!staff?.is_active) {
      await supabase.auth.signOut();
      setError("Akun ini tidak memiliki akses admin aktif. Pastikan email tersebut terdaftar di tabel staff dan is_active bernilai true.");
      setLoading(false);
      return;
    }
    const { data: sessionData } = await supabase.auth.getSession();
    if (!sessionData.session) {
      setError("Sesi admin tidak tersimpan. Periksa konfigurasi Supabase dan coba lagi.");
      setLoading(false);
      return;
    }
    navigate("/admin", { replace: true });
  };

  return (
    <main className="grid min-h-screen place-items-center bg-paper px-5 py-12 text-navy">
      <div className="w-full max-w-md rounded-[28px] border border-line bg-white p-7 shadow-[0_25px_70px_-30px_rgba(11,13,26,0.65)] sm:p-9">
        <Link to="/" className="inline-flex items-center gap-2 text-xs font-bold text-slate2 hover:text-navy">
          <ArrowLeft size={14} /> Kembali ke beranda
        </Link>
        <p className="mt-8 text-[11px] font-bold uppercase tracking-[0.18em] text-orange">Admin workspace</p>
        <h1 className="mt-2 font-display text-3xl font-bold">Masuk ke dashboard</h1>
        <p className="mt-2 text-sm text-slate2">Gunakan akun staff TurkiUp untuk mengelola dashboard.</p>
        {error && <p className="mt-5 rounded-2xl border-l-4 border-orange bg-orange/10 p-4 text-xs text-slate2">{error}</p>}
        <form onSubmit={submit} className="mt-6 grid gap-4">
          <label className="grid gap-2 text-sm font-bold">Email<div className="relative"><Mail size={16} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate2" /><input type="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="admin@turkiup.id" className="w-full rounded-xl border border-line bg-[#F8F8F3] px-4 py-3 pl-11 text-sm font-normal outline-none focus:border-navy focus:ring-2 focus:ring-lime" /></div></label>
          <label className="grid gap-2 text-sm font-bold">Password<div className="relative"><Lock size={16} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate2" /><input type="password" required value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Password admin" className="w-full rounded-xl border border-line bg-[#F8F8F3] px-4 py-3 pl-11 text-sm font-normal outline-none focus:border-navy focus:ring-2 focus:ring-lime" /></div></label>
          <button type="submit" disabled={loading} className="mt-2 w-full rounded-full bg-lime px-6 py-3 font-body text-sm font-bold text-navy disabled:cursor-not-allowed disabled:opacity-60">{loading ? "Memeriksa..." : "Masuk sebagai admin"}</button>
        </form>
        <p className="mt-6 border-t border-line pt-5 text-center text-xs text-slate2">Akun siswa? <Link to="/login" className="font-bold text-navy underline decoration-orange decoration-2 underline-offset-4">Masuk di sini</Link></p>
      </div>
    </main>
  );
}

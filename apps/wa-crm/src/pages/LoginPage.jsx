import { useEffect, useState } from "react";
import { Lock, Mail } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabaseClient";

export default function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    document.title = "Masuk WhatsApp CRM | TurkiUp";
  }, []);

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    if (!supabase) {
      setError("Supabase belum dikonfigurasi. Periksa file .env terlebih dahulu.");
      return;
    }

    setLoading(true);
    const { data, error: authError } = await supabase.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password,
    });

    if (authError) {
      setError("Email atau password staff tidak sesuai.");
      setLoading(false);
      return;
    }

    const { data: staff, error: staffError } = await supabase
      .from("staff")
      .select("id, role, is_active")
      .eq("auth_user_id", data.user.id)
      .maybeSingle();

    if (staffError) {
      await supabase.auth.signOut();
      setError(`Profil staff tidak dapat diperiksa: ${staffError.message}`);
      setLoading(false);
      return;
    }

    if (!staff?.is_active) {
      await supabase.auth.signOut();
      setError(
        "Akun ini tidak memiliki akses staff aktif. Pastikan email terdaftar di tabel staff dengan is_active = true."
      );
      setLoading(false);
      return;
    }

    if (staff.role !== "Super Admin") {
      const { data: allowedRow } = await supabase
        .from("wa_crm_allowed_staff")
        .select("staff_id")
        .eq("staff_id", staff.id)
        .maybeSingle();

      if (!allowedRow) {
        await supabase.auth.signOut();
        setError(
          "Akun staff Anda belum diberikan izin akses ke WhatsApp CRM. Hubungi Super Admin."
        );
        setLoading(false);
        return;
      }
    }

    navigate("/", { replace: true });
  };

  return (
    <main className="grid min-h-dvh place-items-center bg-paper px-5 py-12 text-navy">
      <div className="w-full max-w-md rounded-[28px] border border-line bg-white p-7 shadow-card sm:p-9">
        <div className="flex items-center gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-lime font-display text-lg font-extrabold text-navy">
            TU
          </span>
          <div>
            <p className="font-body text-[11px] font-bold uppercase tracking-[0.18em] text-orange">
              TurkiUp Connect
            </p>
            <h1 className="font-display text-2xl font-bold leading-tight text-navy">
              WhatsApp CRM
            </h1>
          </div>
        </div>

        <p className="mt-4 font-body text-sm text-slate2">
          Masuk menggunakan akun staff TurkiUp untuk mengelola obrolan WhatsApp melalui Omnichat.
        </p>

        {error && (
          <p className="mt-5 rounded-2xl border-l-4 border-orange bg-orange/10 p-4 font-body text-xs text-navy">
            {error}
          </p>
        )}

        <form onSubmit={submit} className="mt-6 grid gap-4">
          <label className="grid gap-1.5 font-body text-xs font-bold text-navy">
            Email Staff
            <div className="relative">
              <Mail
                size={16}
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate2"
              />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="staff@turkiup.id"
                className="w-full rounded-xl border border-line bg-paper px-4 py-3 pl-11 font-body text-sm font-normal text-navy outline-none focus:border-navy focus:ring-2 focus:ring-lime"
              />
            </div>
          </label>

          <label className="grid gap-1.5 font-body text-xs font-bold text-navy">
            Password
            <div className="relative">
              <Lock
                size={16}
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate2"
              />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Masukkan password"
                className="w-full rounded-xl border border-line bg-paper px-4 py-3 pl-11 font-body text-sm font-normal text-navy outline-none focus:border-navy focus:ring-2 focus:ring-lime"
              />
            </div>
          </label>

          <button
            type="submit"
            disabled={loading}
            className="cta-sweep mt-2 w-full rounded-full bg-lime px-6 py-3 font-body text-sm font-bold text-navy transition-colors duration-300 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Memeriksa akses..." : "Masuk ke WhatsApp CRM"}
          </button>
        </form>
      </div>
    </main>
  );
}

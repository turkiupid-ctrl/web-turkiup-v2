import { useEffect, useState } from "react";
import { BrowserRouter, Navigate, Route, Routes, useNavigate } from "react-router-dom";
import { getAuthRedirectUrl } from "@turkiup/auth";
import "@/index.css";
import LoginPage from "./pages/LoginPage";
import CrmWorkspace from "./pages/CrmWorkspace";
import { supabase } from "./lib/supabaseClient";

const shouldUseCentralAuth = () =>
  Boolean(process.env.REACT_APP_AUTH_URL) &&
  typeof window !== "undefined" &&
  window.location.hostname.endsWith(".turkiup.id");

function ProtectedCrm() {
  const navigate = useNavigate();
  const [checking, setChecking] = useState(true);
  const [staff, setStaff] = useState(null);
  const [accessDeniedReason, setAccessDeniedReason] = useState("");

  useEffect(() => {
    let active = true;

    const redirectToLogin = () => {
      if (shouldUseCentralAuth()) {
        window.location.replace(getAuthRedirectUrl(window.location.href));
      } else {
        navigate("/login", { replace: true });
      }
    };

    const verify = async (session) => {
      if (!session) {
        if (active) setChecking(false);
        redirectToLogin();
        return;
      }

      const { data: staffProfile } = await supabase
        .from("staff")
        .select("id, name, email, role, is_active")
        .eq("auth_user_id", session.user.id)
        .maybeSingle();

      if (!active) return;
      if (!staffProfile?.is_active) {
        setAccessDeniedReason(
          "Akun ini tidak terdaftar sebagai staff aktif TurkiUp."
        );
        setChecking(false);
        return;
      }

      if (staffProfile.role !== "Super Admin") {
        const { data: allowedRow } = await supabase
          .from("wa_crm_allowed_staff")
          .select("staff_id")
          .eq("staff_id", staffProfile.id)
          .maybeSingle();

        if (!active) return;
        if (!allowedRow) {
          setAccessDeniedReason(
            "Akun staff Anda belum diberikan izin akses ke WhatsApp CRM. Hubungi Super Admin."
          );
          setChecking(false);
          return;
        }
      }

      setAccessDeniedReason("");
      setStaff(staffProfile);
      setChecking(false);
    };

    if (!supabase) {
      navigate("/login", { replace: true });
      setChecking(false);
      return undefined;
    }

    supabase.auth.getSession().then(({ data }) => verify(data.session));
    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => verify(session)
    );

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, [navigate]);

  if (checking) {
    return (
      <main className="grid min-h-dvh place-items-center bg-paper font-body text-sm text-slate2">
        Memeriksa akses staff WhatsApp CRM...
      </main>
    );
  }

  if (accessDeniedReason) {
    return (
      <main className="grid min-h-dvh place-items-center bg-paper px-5 text-navy">
        <div className="w-full max-w-md rounded-[28px] border border-line bg-white p-7 text-center shadow-card">
          <p className="font-body text-[11px] font-bold uppercase tracking-[0.18em] text-orange">
            Akses Ditolak
          </p>
          <h1 className="mt-2 font-display text-2xl font-bold">
            Tidak Memiliki Izin CRM
          </h1>
          <p className="mt-3 font-body text-sm text-slate2">
            {accessDeniedReason}
          </p>
          <button
            type="button"
            onClick={async () => {
              await supabase?.auth.signOut();
              if (shouldUseCentralAuth()) {
                window.location.replace(getAuthRedirectUrl(window.location.origin));
              } else {
                navigate("/login", { replace: true });
              }
            }}
            className="cta-sweep mt-6 w-full rounded-full bg-lime py-3 font-body text-sm font-bold text-navy"
          >
            Keluar & Ganti Akun
          </button>
        </div>
      </main>
    );
  }

  return staff ? <CrmWorkspace staff={staff} /> : null;
}

function LoginRoute() {
  useEffect(() => {
    if (shouldUseCentralAuth()) {
      window.location.replace(getAuthRedirectUrl(window.location.origin));
    }
  }, []);

  if (shouldUseCentralAuth()) {
    return (
      <main className="grid min-h-dvh place-items-center bg-paper font-body text-sm text-slate2">
        Mengalihkan ke TurkiUp Auth Center...
      </main>
    );
  }

  return <LoginPage />;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<ProtectedCrm />} />
        <Route path="/login" element={<LoginRoute />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

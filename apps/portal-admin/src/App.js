import { useEffect, useState } from "react";
import { BrowserRouter, Navigate, Route, Routes, useNavigate } from "react-router-dom";
import "@/App.css";
import "@/index.css";
import "lenis/dist/lenis.css";
import Lenis from "lenis";
import AdminLoginPage from "./pages/AdminLoginPage";
import AdminDashboard from "./admin/pages/AdminDashboard";
import { supabase } from "./lib/supabaseClient";

let lenis;

function ProtectedAdmin() {
  const navigate = useNavigate();
  const [checking, setChecking] = useState(true);
  const [allowed, setAllowed] = useState(false);

  useEffect(() => {
    let active = true;
    const verify = async (session) => {
      if (!session) {
        navigate("/admin/login", { replace: true });
        if (active) setChecking(false);
        return;
      }
      const { data: staffProfile } = await supabase.from("staff").select("id, is_active").eq("auth_user_id", session.user.id).maybeSingle();
      if (!active) return;
      if (!staffProfile?.is_active) {
        navigate("/admin/login", { replace: true });
        setChecking(false);
        return;
      }
      setAllowed(true);
      setChecking(false);
    };
    if (!supabase) {
      navigate("/login", { replace: true });
      setChecking(false);
      return undefined;
    }
    supabase.auth.getSession().then(({ data }) => verify(data.session));
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => verify(session));
    return () => { active = false; listener.subscription.unsubscribe(); };
  }, [navigate]);

  if (checking) return <main className="grid min-h-screen place-items-center bg-paper text-sm text-slate2">Memeriksa akses admin...</main>;
  return allowed ? <AdminDashboard /> : null;
}

function App() {
  useEffect(() => {
    lenis = new Lenis({ duration: 1.2 });
    let id;
    const raf = (time) => { lenis.raf(time); id = requestAnimationFrame(raf); };
    id = requestAnimationFrame(raf);
    return () => { cancelAnimationFrame(id); lenis.destroy(); };
  }, []);
  return <BrowserRouter><Routes><Route path="/" element={<ProtectedAdmin />} /><Route path="/admin" element={<ProtectedAdmin />} /><Route path="/login" element={<AdminLoginPage />} /><Route path="/admin/login" element={<AdminLoginPage />} /><Route path="*" element={<Navigate to="/" replace />} /></Routes></BrowserRouter>;
}

export default App;

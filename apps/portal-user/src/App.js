import { useEffect, useState } from "react";
import { BrowserRouter, Navigate, Route, Routes, useNavigate } from "react-router-dom";
import "@/App.css";
import "@/index.css";
import "lenis/dist/lenis.css";
import Lenis from "lenis";
import LoginPage from "./pages/LoginPage";
import UserPortal from "./portal/pages/UserPortal";
import { supabase } from "./lib/supabaseClient";
import { getAuthRedirectUrl, getCurrentAppUrl } from "@turkiup/auth";

let lenis;

function ProtectedPortal() {
  const navigate = useNavigate();
  const [checking, setChecking] = useState(true);
  const [session, setSession] = useState(null);

  useEffect(() => {
    let active = true;
    if (!supabase) {
      navigate("/login", { replace: true });
      return undefined;
    }
    supabase.auth.getSession().then(async ({ data }) => {
      if (!active) return;
      if (!data.session) {
        const authUrl = process.env.REACT_APP_AUTH_URL;
        window.location.assign(authUrl ? getAuthRedirectUrl(`${getCurrentAppUrl()}/`) : "/login");
        setChecking(false);
        return;
      }
      const { data: staffProfile } = await supabase.from("staff").select("id").eq("auth_user_id", data.session.user.id).maybeSingle();
      if (staffProfile) {
        navigate("/login", { replace: true });
        setChecking(false);
        return;
      }
      setSession(data.session);
      setChecking(false);
    });
    const { data: listener } = supabase.auth.onAuthStateChange(async (_event, nextSession) => {
      if (!nextSession) {
        window.location.assign(getAuthRedirectUrl(`${getCurrentAppUrl()}/`));
        return;
      }
      const { data: staffProfile } = await supabase.from("staff").select("id").eq("auth_user_id", nextSession.user.id).maybeSingle();
      if (staffProfile) {
        navigate("/login", { replace: true });
        return;
      }
      setSession(nextSession);
    });
    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, [navigate]);

  if (checking || !session) return <main className="grid min-h-screen place-items-center bg-paper text-sm text-slate2">Memeriksa sesi...</main>;
  return <UserPortal />;
}

function App() {
  useEffect(() => {
    lenis = new Lenis({ duration: 1.2 });
    let id;
    const raf = (time) => { lenis.raf(time); id = requestAnimationFrame(raf); };
    id = requestAnimationFrame(raf);
    return () => { cancelAnimationFrame(id); lenis.destroy(); };
  }, []);
  return <BrowserRouter><Routes><Route path="/" element={<ProtectedPortal />} /><Route path="/portal" element={<ProtectedPortal />} /><Route path="/login" element={<LoginPage />} /><Route path="*" element={<Navigate to="/" replace />} /></Routes></BrowserRouter>;
}

export default App;

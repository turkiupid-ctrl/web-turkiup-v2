import { BrowserRouter, Navigate, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import "@/App.css";
import "@/index.css";
import TesMinatLandingPage from "./tes-minat-bakat/pages/TesMinatLandingPage";
import TesMinatSelectPage from "./tes-minat-bakat/pages/TesMinatSelectPage";
import TesMinatQuizPage from "./tes-minat-bakat/pages/TesMinatQuizPage";
import TesMinatResultPage from "./tes-minat-bakat/pages/TesMinatResultPage";
import LoginPage from "./pages/LoginPage";
import { supabase } from "./lib/supabaseClient";
import { getAuthRedirectUrl, getCurrentAppUrl } from "@turkiup/auth";

let lenis;

function ProtectedAssessment({ children }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [checking, setChecking] = useState(true);
  const [session, setSession] = useState(null);

  useEffect(() => {
    if (!supabase) {
      setChecking(false);
      return undefined;
    }
    let active = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      setSession(data.session);
      setChecking(false);
      if (!data.session) {
        const target = `${getCurrentAppUrl()}${location.pathname}`;
        const authUrl = process.env.REACT_APP_AUTH_URL;
        window.location.assign(authUrl ? getAuthRedirectUrl(target) : `/login?redirect=${encodeURIComponent(location.pathname)}`);
      }
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      if (!nextSession) {
        const target = `${getCurrentAppUrl()}${location.pathname}`;
        window.location.assign(getAuthRedirectUrl(target));
      }
    });
    return () => { active = false; listener.subscription.unsubscribe(); };
  }, [navigate, location.pathname]);

  if (checking) return <main className="grid min-h-screen place-items-center bg-paper text-sm text-slate2">Memeriksa sesi...</main>;
  if (!supabase) return children;
  return session ? children : null;
}

function App() {
  useEffect(() => {
    lenis = new Lenis({ duration: 1.2 });
    let id;
    const raf = (time) => { lenis.raf(time); id = requestAnimationFrame(raf); };
    id = requestAnimationFrame(raf);
    return () => { cancelAnimationFrame(id); lenis.destroy(); };
  }, []);
  return <BrowserRouter><Routes><Route path="/login" element={<LoginPage />} /><Route path="/" element={<TesMinatLandingPage />} /><Route path="/pilih-tes" element={<TesMinatSelectPage />} /><Route path="/test" element={<ProtectedAssessment><TesMinatQuizPage /></ProtectedAssessment>} /><Route path="/result" element={<ProtectedAssessment><TesMinatResultPage /></ProtectedAssessment>} /><Route path="*" element={<Navigate to="/" replace />} /></Routes></BrowserRouter>;
}

export default App;

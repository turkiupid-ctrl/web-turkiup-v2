import { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route, useLocation, useNavigate, useParams } from "react-router-dom";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import "@/App.css";
import Navbar from "./components/landing/Navbar";
import Hero from "./components/landing/Hero";
import Trusted from "./components/landing/Trusted";
import Learn from "./components/landing/Learn";
import Work from "./components/landing/Work";
import Schedule from "./components/landing/Schedule";
import Pricing from "./components/landing/Pricing";
import Clients from "./components/landing/Clients";
import Testimonials from "./components/landing/Testimonials";
import Instructor from "./components/landing/Instructor";
import Footer from "./components/landing/Footer";
import LatestNews from "./components/landing/LatestNews";
import TurkeyMap from "./components/landing/TurkeyMap";
import FloatingCta from "./components/landing/FloatingCta";
import NewsList from "./lib/NewsList";
import NewsDetail from "./lib/NewsDetail";
import Register from "./lib/Register";
import Services from "./lib/Services";
import Majors from "./lib/Majors";
import SchedulePage from "./lib/SchedulePage";
import { UniversityList, UniversityDetail } from "./lib/Universities";
import LoginPage from "./pages/LoginPage";
import AdminLoginPage from "./pages/AdminLoginPage";
import AdminDashboard from "./admin/pages/AdminDashboard";
import UserPortal from "./portal/pages/UserPortal";
import { supabase } from "./lib/supabaseClient";
import { buildOrganizationSchema, buildWebsiteSchema, useSeo } from "./lib/seo";
import TesMinatLandingPage from "./tes-minat-bakat/pages/TesMinatLandingPage";
import TesMinatSelectPage from "./tes-minat-bakat/pages/TesMinatSelectPage";
import TesMinatQuizPage from "./tes-minat-bakat/pages/TesMinatQuizPage";
import TesMinatResultPage from "./tes-minat-bakat/pages/TesMinatResultPage";

let lenis;

const ScrollManager = () => {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    const t = setTimeout(() => {
      const el = hash && document.querySelector(hash);
      if (el) lenis?.scrollTo(el, { offset: -72, immediate: true });
      else lenis?.scrollTo(0, { immediate: true });
    }, 60);
    return () => clearTimeout(t);
  }, [pathname, hash]);
  return null;
};

const InvoiceVerificationPage = () => {
  const { invoiceId } = useParams();
  useSeo({
    title: `Verifikasi Invoice ${invoiceId || ""} | TurkiUp`,
    description: "Halaman verifikasi invoice resmi TurkiUp.",
    noindex: true,
  });
  return <main className="mx-auto max-w-3xl px-5 py-16 text-navy lg:py-24"><div className="rounded-3xl border border-line bg-white p-7 shadow-[0_20px_50px_-32px_rgba(11,13,26,0.55)]"><p className="text-[9px] font-bold uppercase tracking-[0.16em] text-orange">TurkiUp resmi</p><h1 className="mt-2 font-display text-3xl font-bold">Detail invoice</h1><p className="mt-2 text-sm text-slate2">Halaman verifikasi invoice {invoiceId}.</p><div className="mt-8 rounded-2xl bg-[#F8F8F3] p-5 text-sm"><p>Invoice: <strong>{invoiceId}</strong></p><p className="mt-2 text-slate2">Data detail invoice tersedia melalui tautan resmi TurkiUp.</p></div><a href="/" className="mt-6 inline-flex rounded-xl bg-navy px-5 py-3 text-[11px] font-bold text-lime">Kembali ke TurkiUp</a></div></main>;
};

const NotFoundPage = () => {
  useSeo({
    title: "Halaman Tidak Ditemukan | TurkiUp",
    description: "Halaman yang kamu cari tidak ditemukan di TurkiUp.",
    noindex: true,
  });
  return (
    <main className="grid min-h-[70vh] place-items-center bg-paper px-5 pt-[110px] text-center text-navy">
      <div className="max-w-md">
        <p className="font-body text-xs font-bold uppercase tracking-[0.18em] text-orange">404</p>
        <h1 className="mt-3 font-display text-4xl font-bold">Halaman tidak ditemukan</h1>
        <p className="mt-3 font-body text-sm text-slate2">
          Maaf, halaman yang kamu tuju tidak tersedia atau sudah dipindahkan.
        </p>
        <a
          href="/"
          className="mt-6 inline-flex rounded-full bg-lime px-6 py-3 font-body text-sm font-bold text-navy"
        >
          Kembali ke Beranda
        </a>
      </div>
    </main>
  );
};

const Home = () => {
  useSeo({
    title: "TurkiUp | Teman Kuliah Turki — Info Universitas, Jurusan & Beasiswa",
    description:
      "Platform informasi kuliah di Turki untuk calon mahasiswa Indonesia. Temukan universitas, jurusan, beasiswa Türkiye Bursları, estimasi biaya hidup, dan jadwal pendaftaran.",
    canonicalPath: "/",
    structuredData: [buildOrganizationSchema(), buildWebsiteSchema()],
  });
  return (
    <main>
      <Hero />
      <Trusted />
      <Learn />
      <Work />
      <Schedule />
      <Pricing />
      <Clients />
      <Testimonials />
      <LatestNews />
      <TurkeyMap />
      <Instructor />
    </main>
  );
};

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
        navigate("/login", { replace: true });
        setChecking(false);
        return;
      }
      const { data: staffProfile } = await supabase.from("staff").select("id").eq("auth_user_id", data.session.user.id).maybeSingle();
      if (staffProfile) {
        navigate("/admin", { replace: true });
        setChecking(false);
        return;
      }
      setSession(data.session);
      setChecking(false);
    });
    const { data: listener } = supabase.auth.onAuthStateChange(async (_event, nextSession) => {
      if (!nextSession) {
        navigate("/login", { replace: true });
        return;
      }
      const { data: staffProfile } = await supabase.from("staff").select("id").eq("auth_user_id", nextSession.user.id).maybeSingle();
      if (staffProfile) {
        navigate("/admin", { replace: true });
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

function ProtectedAssessment({ children }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [checking, setChecking] = useState(true);
  const [session, setSession] = useState(null);

  useEffect(() => {
    if (!supabase) {
      navigate(`/login?redirect=${encodeURIComponent(location.pathname)}`, { replace: true });
      return undefined;
    }
    let active = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      setSession(data.session);
      setChecking(false);
      if (!data.session) navigate(`/login?redirect=${encodeURIComponent(location.pathname)}`, { replace: true });
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      if (!nextSession) navigate(`/login?redirect=${encodeURIComponent(location.pathname)}`, { replace: true });
    });
    return () => { active = false; listener.subscription.unsubscribe(); };
  }, [navigate, location.pathname]);

  if (checking) return <main className="grid min-h-screen place-items-center bg-paper text-sm text-slate2">Memeriksa sesi...</main>;
  return session ? children : null;
}

function AppShell() {
  const { pathname } = useLocation();
  const isAdmin = pathname.startsWith("/admin");
  const isAdminLogin = pathname === "/admin/login";
  const isPortal = pathname.startsWith("/portal");
  const isTesMinat = pathname.startsWith("/tes-minat-bakat");
  const isRegister = pathname === "/register";
  const isLogin = pathname === "/login";
  const isServices = pathname === "/layanan";
  const hideChrome = isAdmin || isAdminLogin || isPortal || isTesMinat || isRegister || isLogin;

  return (
    <div className="grain overflow-x-clip bg-paper">
      {!hideChrome && <Navbar />}
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/berita" element={<NewsList />} />
        <Route path="/berita/:slug" element={<NewsDetail />} />
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/layanan" element={<Services />} />
        <Route path="/jurusan" element={<Majors />} />
        <Route path="/jadwal" element={<SchedulePage />} />
        <Route path="/universitas" element={<UniversityList />} />
        <Route path="/universitas/:slug" element={<UniversityDetail />} />
        <Route path="/admin/login" element={<AdminLoginPage />} />
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/invoice/:invoiceId" element={<InvoiceVerificationPage />} />
        <Route path="/portal" element={<ProtectedPortal />} />
        <Route path="/tes-minat-bakat" element={<TesMinatLandingPage />} />
        <Route path="/tes-minat-bakat/pilih-tes" element={<TesMinatSelectPage />} />
        <Route path="/tes-minat-bakat/test" element={<ProtectedAssessment><TesMinatQuizPage /></ProtectedAssessment>} />
        <Route path="/tes-minat-bakat/result" element={<ProtectedAssessment><TesMinatResultPage /></ProtectedAssessment>} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
      {!hideChrome && <Footer />}
      {!hideChrome && <FloatingCta />}
    </div>
  );
}

function App() {
  useEffect(() => {
    lenis = new Lenis({ duration: 1.2, anchors: { offset: -72 } });
    let id;
    const raf = (t) => {
      lenis.raf(t);
      id = requestAnimationFrame(raf);
    };
    id = requestAnimationFrame(raf);
    return () => {
      cancelAnimationFrame(id);
      lenis.destroy();
    };
  }, []);

  return (
    <BrowserRouter>
      <ScrollManager />
      <AppShell />
    </BrowserRouter>
  );
}

export default App;

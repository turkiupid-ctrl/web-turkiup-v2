import { lazy, Suspense, useEffect } from "react";
import { BrowserRouter, Routes, Route, useLocation, useParams } from "react-router-dom";
import "lenis/dist/lenis.css";
import "@/App.css";
import Navbar from "./components/landing/Navbar";
import Hero from "./components/landing/Hero";
import Trusted from "./components/landing/Trusted";
import Learn from "./components/landing/Learn";
import Footer from "./components/landing/Footer";
import FloatingCta from "./components/landing/FloatingCta";
import { supabase } from "./lib/supabaseClient";
import { buildOrganizationSchema, buildWebsiteSchema, useSeo } from "./lib/seo";

const Work = lazy(() => import("./components/landing/Work"));
const Schedule = lazy(() => import("./components/landing/Schedule"));
const Pricing = lazy(() => import("./components/landing/Pricing"));
const Clients = lazy(() => import("./components/landing/Clients"));
const Testimonials = lazy(() => import("./components/landing/Testimonials"));
const LatestNews = lazy(() => import("./components/landing/LatestNews"));
const TurkeyMap = lazy(() => import("./components/landing/TurkeyMap"));
const Instructor = lazy(() => import("./components/landing/Instructor"));

const NewsList = lazy(() => import("./lib/NewsList"));
const NewsDetail = lazy(() => import("./lib/NewsDetail"));
const Register = lazy(() => import("./lib/Register"));
const Services = lazy(() => import("./lib/Services"));
const Majors = lazy(() => import("./lib/Majors"));
const SchedulePage = lazy(() => import("./lib/SchedulePage"));
const UniversityList = lazy(() =>
  import("./lib/Universities").then((m) => ({ default: m.UniversityList })),
);
const UniversityDetail = lazy(() =>
  import("./lib/Universities").then((m) => ({ default: m.UniversityDetail })),
);
const LoginPage = lazy(() => import("./pages/LoginPage"));
const CheckoutPage = lazy(() => import("./pages/CheckoutPage"));

let lenis;

const ScrollManager = () => {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    const timer = setTimeout(() => {
      const element = hash && document.querySelector(hash);
      if (element) lenis?.scrollTo(element, { offset: -72, immediate: true });
      else lenis?.scrollTo(0, { immediate: true });
    }, 60);
    return () => clearTimeout(timer);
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
      <Suspense fallback={null}>
        <Work />
        <Schedule />
        <Pricing />
        <Clients />
        <Testimonials />
        <LatestNews />
        <TurkeyMap />
        <Instructor />
      </Suspense>
    </main>
  );
};

function AppShell() {
  const { pathname } = useLocation();
  return (
    <div className="grain overflow-x-clip bg-paper">
      <Navbar />
      <Suspense fallback={<main className="min-h-screen bg-paper" />}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/berita" element={<NewsList />} />
          <Route path="/berita/:slug" element={<NewsDetail />} />
          <Route path="/register" element={<Register />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/layanan" element={<Services />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/jurusan" element={<Majors />} />
          <Route path="/jadwal" element={<SchedulePage />} />
          <Route path="/universitas" element={<UniversityList />} />
          <Route path="/universitas/:slug" element={<UniversityDetail />} />
          <Route path="/invoice/:invoiceId" element={<InvoiceVerificationPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>
      <Footer />
      <FloatingCta />
    </div>
  );
}

function App() {
  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia("(pointer: fine)").matches) {
      return undefined;
    }
    let id;
    let cancelled = false;
    import("lenis").then(({ default: Lenis }) => {
      if (cancelled) return;
      lenis = new Lenis({ duration: 1.2, anchors: { offset: -72 } });
      const raf = (time) => {
        lenis.raf(time);
        id = requestAnimationFrame(raf);
      };
      id = requestAnimationFrame(raf);
    });
    return () => {
      cancelled = true;
      if (id) cancelAnimationFrame(id);
      lenis?.destroy();
      lenis = undefined;
    };
  }, []);
  return <BrowserRouter><ScrollManager /><AppShell /></BrowserRouter>;
}

export default App;

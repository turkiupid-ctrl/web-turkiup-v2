import { useEffect } from "react";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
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
import CheckoutPage from "./pages/CheckoutPage";
import { supabase } from "./lib/supabaseClient";
import { buildOrganizationSchema, buildWebsiteSchema, useSeo } from "./lib/seo";
import { useParams } from "react-router-dom";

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
  return <main><Hero /><Trusted /><Learn /><Work /><Schedule /><Pricing /><Clients /><Testimonials /><LatestNews /><TurkeyMap /><Instructor /></main>;
};

function AppShell() {
  const { pathname } = useLocation();
  return <div className="grain overflow-x-clip bg-paper"><Navbar /><Routes><Route path="/" element={<Home />} /><Route path="/berita" element={<NewsList />} /><Route path="/berita/:slug" element={<NewsDetail />} /><Route path="/register" element={<Register />} /><Route path="/login" element={<LoginPage />} /><Route path="/layanan" element={<Services />} /><Route path="/checkout" element={<CheckoutPage />} /><Route path="/jurusan" element={<Majors />} /><Route path="/jadwal" element={<SchedulePage />} /><Route path="/universitas" element={<UniversityList />} /><Route path="/universitas/:slug" element={<UniversityDetail />} /><Route path="/invoice/:invoiceId" element={<InvoiceVerificationPage />} /><Route path="*" element={<NotFoundPage />} /></Routes><Footer /><FloatingCta /></div>;
}

function App() {
  useEffect(() => {
    lenis = new Lenis({ duration: 1.2, anchors: { offset: -72 } });
    let id;
    const raf = (time) => { lenis.raf(time); id = requestAnimationFrame(raf); };
    id = requestAnimationFrame(raf);
    return () => { cancelAnimationFrame(id); lenis.destroy(); };
  }, []);
  return <BrowserRouter><ScrollManager /><AppShell /></BrowserRouter>;
}

export default App;

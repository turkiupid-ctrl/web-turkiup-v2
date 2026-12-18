import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { useEffect } from "react";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import "@/App.css";
import "@/index.css";
import TesMinatLandingPage from "./tes-minat-bakat/pages/TesMinatLandingPage";
import TesMinatQuizPage from "./tes-minat-bakat/pages/TesMinatQuizPage";
import TesMinatResultPage from "./tes-minat-bakat/pages/TesMinatResultPage";

let lenis;

function App() {
  useEffect(() => {
    lenis = new Lenis({ duration: 1.2 });
    let id;
    const raf = (time) => { lenis.raf(time); id = requestAnimationFrame(raf); };
    id = requestAnimationFrame(raf);
    return () => { cancelAnimationFrame(id); lenis.destroy(); };
  }, []);
  return <BrowserRouter><Routes><Route path="/" element={<TesMinatLandingPage />} /><Route path="/test" element={<TesMinatQuizPage />} /><Route path="/result" element={<TesMinatResultPage />} /><Route path="*" element={<Navigate to="/" replace />} /></Routes></BrowserRouter>;
}

export default App;

import { useEffect, useState } from "react";
import * as Icons from "lucide-react";
import { Link } from "react-router-dom";
import { PACKAGES } from "../data/content";
import { supabase } from "./supabaseClient";

export default function Services() {
  const [services, setServices] = useState(PACKAGES);

  useEffect(() => {
    if (!supabase) return undefined;
    let active = true;
    supabase.from("services").select("id, name, price, note, features, status").eq("status", "Aktif").then(({ data }) => {
      if (!active || !data?.length) return;
      const matchedIds = new Set();
      const updatedPackages = PACKAGES.map((pkg) => {
        if (pkg.popular) return pkg;
        const service = data.find((item) => {
          const name = item.name?.toLowerCase() || "";
          const matches = pkg.id === "notaris" ? name.includes("notaris") : name.includes("apostille") || name.includes("apostile");
          if (matches) matchedIds.add(item.id);
          return matches;
        });
        return service ? { ...pkg, name: service.name || pkg.name, price: service.price || pkg.price, note: service.note || pkg.note, features: Array.isArray(service.features) && service.features.length ? service.features : pkg.features } : pkg;
      });
      const newServices = data
        .filter((service) => !matchedIds.has(service.id))
        .map((service) => ({
          id: service.id,
          name: service.name,
          price: service.price,
          note: service.note || "Layanan TurkiUp",
          features: Array.isArray(service.features) ? service.features : [],
          icon: "Tags",
          cta: "Beli Layanan",
          href: `/checkout?service=${service.id}`,
        }));
      setServices([...updatedPackages, ...newServices]);
    });
    return () => { active = false; };
  }, []);

  return (
    <main className="min-h-screen bg-paper px-5 pb-20 pt-32 text-navy sm:px-8 lg:px-12">
      <div className="mx-auto max-w-[1200px]">
        <div className="max-w-2xl">
          <p className="font-body text-xs font-bold uppercase tracking-[0.18em] text-orange">Layanan TurkiUp</p>
          <h1 className="mt-4 font-display text-4xl font-bold leading-tight sm:text-6xl">Semua kebutuhan kuliah ke Turki, lebih terarah.</h1>
          <p className="mt-5 max-w-xl font-body text-base leading-relaxed text-slate2 sm:text-lg">Pilih bantuan yang kamu butuhkan untuk menyiapkan dokumen, menemukan kampus, dan menjaga proses pendaftaran tetap rapi.</p>
          <Link to="/register" className="mt-8 inline-flex rounded-full bg-navy px-7 py-3.5 font-body text-sm font-bold text-lime transition-transform hover:-translate-y-0.5">Buat akun gratis</Link>
        </div>
        <div className="mt-16 grid gap-6 md:grid-cols-3">
          {services.map((service) => {
            const Icon = Icons[service.icon];
            return (
              <article key={service.id} className={`flex flex-col rounded-3xl bg-white p-7 shadow-[0_20px_50px_-32px_rgba(11,13,26,0.55)] ${service.popular ? "ring-2 ring-navy" : "border border-line"}`}>
                <div className="flex items-start justify-between gap-4">
                  <div><p className="font-body text-xs font-bold uppercase tracking-[0.12em] text-orange">{service.name}</p><p className="mt-5 font-display text-4xl font-bold">{service.price}</p></div>
                  <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-full ${service.popular ? "bg-lime" : "bg-orange text-white"}`}><Icon size={19} /></span>
                </div>
                <p className="mt-2 font-body text-sm text-slate2">{service.note}</p>
                <ul className="mt-7 flex-1 space-y-3">{service.features.map((feature) => <li key={feature} className="flex gap-2 font-body text-sm"><Icons.Check size={16} className="mt-0.5 shrink-0 text-orange" />{feature}</li>)}</ul>
                <a href={service.href} target="_blank" rel="noopener noreferrer" className={`mt-8 rounded-full py-3 text-center font-body text-sm font-bold ${service.popular ? "bg-lime text-navy" : "border border-line text-navy"}`}>{service.cta}</a>
              </article>
            );
          })}
        </div>
        <div className="mt-16 rounded-3xl bg-mint p-8 sm:p-12"><p className="font-body text-xs font-bold uppercase tracking-[0.18em] text-orange">Butuh arahan?</p><h2 className="mt-3 font-display text-3xl font-bold">Konsultasikan rencanamu bersama TurkiUp.</h2><p className="mt-3 max-w-xl font-body leading-relaxed text-slate2">Kami siap membantu menjawab pertanyaan tentang kampus, jurusan, dokumen, dan jadwal pendaftaran.</p><a href="https://wa.me/6281222990164" target="_blank" rel="noopener noreferrer" className="mt-6 inline-flex rounded-full bg-navy px-6 py-3 font-body text-sm font-bold text-lime">Konsultasi via WhatsApp</a></div>
      </div>
    </main>
  );
}

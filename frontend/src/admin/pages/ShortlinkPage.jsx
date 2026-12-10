import { useState } from "react";
import { Copy, ExternalLink, Link, Search } from "lucide-react";

function ShortlinkPage() {
  const [search, setSearch] = useState("");
  const [title, setTitle] = useState("");
  const [destination, setDestination] = useState("");
  const [alias, setAlias] = useState("");
  const [shortlinks, setShortlinks] = useState([
    { id: 1, title: "Pendaftaran Kampus", alias: "daftar-kampus", destination: "https://turkiup.id/daftar-kampus", clicks: 1284 },
    { id: 2, title: "Türkiye Bursları 2026", alias: "burslari-2026", destination: "https://turkiup.id/beasiswa/turkiye-burslari", clicks: 867 },
  ]);
  const [notice, setNotice] = useState("");

  const createShortlink = (event) => {
    event.preventDefault();
    if (!destination.trim()) return;
    const nextAlias = alias.trim() || `link-${shortlinks.length + 1}`;
    setShortlinks((items) => [{ id: Date.now(), title: title.trim() || "Shortlink baru", alias: nextAlias, destination: destination.trim(), clicks: 0 }, ...items]);
    setTitle("");
    setDestination("");
    setAlias("");
    setNotice("Shortlink berhasil dibuat.");
  };

  const copyShortlink = async (item) => {
    const url = `${window.location.origin}/s/${item.alias}`;
    await navigator.clipboard?.writeText(url);
    setNotice(`Link /s/${item.alias} disalin.`);
  };

  const filteredShortlinks = shortlinks.filter((item) => `${item.title} ${item.destination} ${item.alias}`.toLowerCase().includes(search.toLowerCase()));

  return (
    <main className="mx-auto max-w-[1440px] px-5 py-8 lg:px-8 lg:py-10" data-testid="admin-shortlink-page">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div><p className="text-[11px] text-slate2">Buat dan kelola tautan pendek untuk kampanye TurkiUp.</p></div>
        <span className="rounded-full bg-mint px-3 py-2 text-[9px] font-bold text-navy">{shortlinks.length} shortlink aktif</span>
      </div>
      <section className="rounded-[24px] bg-navy p-5 text-paper sm:p-6" data-testid="admin-shortlink-form">
        <div className="flex items-start gap-3"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-lime text-navy"><Link size={18} /></span><div><p className="text-[9px] font-bold uppercase tracking-[0.16em] text-lime">Buat shortlink</p><h2 className="mt-1 font-display text-[21px] font-bold">Bagikan link lebih mudah</h2></div></div>
        <form onSubmit={createShortlink} className="mt-6 grid gap-3 md:grid-cols-[1fr_1.5fr_auto]">
          <div className="grid gap-3">
            <input value={title} onChange={(event) => setTitle(event.target.value)} required placeholder="Judul shortlink" className="min-w-0 rounded-xl border border-white/15 bg-white/10 px-4 py-3 text-[11px] text-paper outline-none placeholder:text-zinc-400 focus:border-lime" aria-label="Judul shortlink" data-testid="shortlink-title" />
            <div className="flex min-w-0 items-center gap-2 text-[11px] text-paper">
              <span className="shrink-0 font-bold text-lime">turkiup.id/s/</span>
              <input value={alias} onChange={(event) => setAlias(event.target.value.replace(/[^a-zA-Z0-9-]/g, "-"))} placeholder="alias" className="min-w-0 flex-1 rounded-xl border border-white/15 bg-white/10 px-4 py-3 text-paper outline-none placeholder:text-zinc-400 focus:border-lime" aria-label="Alias shortlink" data-testid="shortlink-alias" />
            </div>
          </div>
          <input value={destination} onChange={(event) => setDestination(event.target.value)} type="url" required placeholder="https://turkiup.id/halaman-tujuan" className="min-w-0 self-start rounded-xl border border-white/15 bg-white/10 px-4 py-3 text-[11px] text-paper outline-none placeholder:text-zinc-400 focus:border-lime" aria-label="URL tujuan" data-testid="shortlink-destination" />
          <button type="submit" className="inline-flex self-start items-center justify-center gap-2 rounded-xl bg-lime px-5 py-3 text-[11px] font-bold text-navy transition-transform hover:-translate-y-0.5" data-testid="shortlink-create"><Link size={15} /> Buat link</button>
        </form>
      </section>
      {notice && <p className="mt-4 rounded-xl bg-mint px-4 py-3 text-[10px] font-bold text-navy" role="status">{notice}</p>}
      <section className="mt-6 rounded-[24px] border border-line bg-white p-5 sm:p-6" data-testid="admin-shortlink-list">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"><div><p className="text-[9px] font-bold uppercase tracking-[0.16em] text-orange">Shortlink kamu</p><h2 className="mt-1 font-display text-[17px] font-bold">Tautan yang tersimpan</h2></div><div className="flex items-center gap-2 rounded-full border border-line bg-[#F8F8F3] px-4 py-2.5 sm:w-72"><Search size={15} className="text-slate2" /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Cari shortlink..." className="min-w-0 flex-1 bg-transparent text-[10px] outline-none placeholder:text-slate2" aria-label="Cari shortlink" data-testid="shortlink-search" /><ExternalLink size={18} className="text-slate2" /></div></div>
        <div className="mt-5 divide-y divide-line">{filteredShortlinks.map((item) => <div key={item.id} className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-paper text-navy"><Link size={16} /></span><div className="min-w-0 flex-1"><p className="truncate text-[11px] font-bold text-navy">{item.title}</p><p className="truncate text-[9px] text-slate2">Asli: {item.destination}</p><p className="truncate text-[9px] font-bold text-orange">Shortlink: {window.location.origin}/s/{item.alias}</p></div><span className="text-[9px] font-bold text-slate2">{item.clicks.toLocaleString("id-ID")} klik</span><button onClick={() => copyShortlink(item)} className="inline-flex items-center justify-center gap-2 rounded-full border border-line px-3 py-2 text-[9px] font-bold text-navy transition-colors hover:border-navy" data-testid={`shortlink-copy-${item.alias}`}><Copy size={13} /> Salin</button></div>)}</div>
      </section>
    </main>
  );
}


export default ShortlinkPage;

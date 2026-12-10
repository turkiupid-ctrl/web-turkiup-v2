import { useState } from "react";
import { Download, QrCode, Search } from "lucide-react";

function QrCodePage() {
  const [search, setSearch] = useState("");
  const [title, setTitle] = useState("");
  const [destination, setDestination] = useState("");
  const [qrCodes, setQrCodes] = useState([
    { id: 1, title: "Pendaftaran Kampus", destination: "https://turkiup.id/daftar-kampus" },
    { id: 2, title: "Türkiye Bursları 2026", destination: "https://turkiup.id/beasiswa/turkiye-burslari" },
  ]);
  const [notice, setNotice] = useState("");

  const createQrCode = (event) => {
    event.preventDefault();
    if (!title.trim() || !destination.trim()) return;
    setQrCodes((items) => [{ id: Date.now(), title: title.trim(), destination: destination.trim() }, ...items]);
    setTitle("");
    setDestination("");
    setNotice("QR Code berhasil dibuat.");
  };

  const downloadQrCode = (item) => {
    const encodedData = encodeURIComponent(item.destination);
    const qrImage = new Image();
    const logoImage = new Image();
    qrImage.crossOrigin = "anonymous";
    qrImage.src = `https://api.qrserver.com/v1/create-qr-code/?size=500x500&data=${encodedData}`;
    logoImage.src = "/logo.svg";

    Promise.all([
      new Promise((resolve, reject) => { qrImage.onload = resolve; qrImage.onerror = reject; }),
      new Promise((resolve, reject) => { logoImage.onload = resolve; logoImage.onerror = reject; }),
    ]).then(() => {
      const canvas = document.createElement("canvas");
      canvas.width = 500;
      canvas.height = 500;
      const context = canvas.getContext("2d");
      context.drawImage(qrImage, 0, 0, 500, 500);
      const logoMaxWidth = 150;
      const logoMaxHeight = 56;
      const logoScale = Math.min(logoMaxWidth / logoImage.naturalWidth, logoMaxHeight / logoImage.naturalHeight);
      const logoWidth = logoImage.naturalWidth * logoScale;
      const logoHeight = logoImage.naturalHeight * logoScale;
      const frameX = 165;
      const frameY = 215;
      const frameWidth = 170;
      const frameHeight = 70;
      context.fillStyle = "#0B0D1A";
      context.fillRect(frameX, frameY, frameWidth, frameHeight);
      context.drawImage(logoImage, frameX + (frameWidth - logoWidth) / 2, frameY + (frameHeight - logoHeight) / 2, logoWidth, logoHeight);

      const link = document.createElement("a");
      link.href = canvas.toDataURL("image/png");
      link.download = `${item.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.png`;
      link.click();
      setNotice(`QR Code untuk ${item.title} siap diunduh.`);
    }).catch(() => setNotice("QR Code gagal diunduh. Silakan coba lagi."));
  };

  const filteredQrCodes = qrCodes.filter((item) => `${item.title} ${item.destination}`.toLowerCase().includes(search.toLowerCase()));

  return (
    <main className="mx-auto max-w-[1440px] px-5 py-8 lg:px-8 lg:py-10" data-testid="admin-qr-code-page">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"><div><p className="text-[11px] text-slate2">Buat QR Code untuk membagikan halaman TurkiUp dengan cepat.</p></div><span className="rounded-full bg-mint px-3 py-2 text-[9px] font-bold text-navy">{qrCodes.length} QR Code tersimpan</span></div>
      <section className="rounded-[24px] bg-navy p-5 text-paper sm:p-6" data-testid="admin-qr-code-form">
        <div className="flex items-start gap-3"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-lime text-navy"><QrCode size={18} /></span><div><p className="text-[9px] font-bold uppercase tracking-[0.16em] text-lime">Buat QR Code</p><h2 className="mt-1 font-display text-[21px] font-bold">Bagikan halaman secara visual</h2></div></div>
        <form onSubmit={createQrCode} className="mt-6 grid gap-3 md:grid-cols-[1fr_1.5fr_auto]"><input value={title} onChange={(event) => setTitle(event.target.value)} required placeholder="Judul QR Code" className="min-w-0 self-start rounded-xl border border-white/15 bg-white/10 px-4 py-3 text-[11px] text-paper outline-none placeholder:text-zinc-400 focus:border-lime" aria-label="Judul QR Code" data-testid="qr-code-title" /><input value={destination} onChange={(event) => setDestination(event.target.value)} type="url" required placeholder="https://turkiup.id/halaman-tujuan" className="min-w-0 self-start rounded-xl border border-white/15 bg-white/10 px-4 py-3 text-[11px] text-paper outline-none placeholder:text-zinc-400 focus:border-lime" aria-label="URL tujuan QR Code" data-testid="qr-code-destination" /><button type="submit" className="inline-flex self-start items-center justify-center gap-2 rounded-xl bg-lime px-5 py-3 text-[11px] font-bold text-navy transition-transform hover:-translate-y-0.5" data-testid="qr-code-create"><QrCode size={15} /> Buat QR Code</button></form>
      </section>
      {notice && <p className="mt-4 rounded-xl bg-mint px-4 py-3 text-[10px] font-bold text-navy" role="status">{notice}</p>}
      <section className="mt-6 rounded-[24px] border border-line bg-white p-5 sm:p-6" data-testid="admin-qr-code-list"><div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"><div><p className="text-[9px] font-bold uppercase tracking-[0.16em] text-orange">QR Code kamu</p><h2 className="mt-1 font-display text-[17px] font-bold">Kode yang tersimpan</h2></div><div className="flex items-center gap-2 rounded-full border border-line bg-[#F8F8F3] px-4 py-2.5 sm:w-72"><Search size={15} className="text-slate2" /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Cari QR Code..." className="min-w-0 flex-1 bg-transparent text-[10px] outline-none placeholder:text-slate2" aria-label="Cari QR Code" data-testid="qr-code-search" /><QrCode size={18} className="text-slate2" /></div></div><div className="mt-5 divide-y divide-line">{filteredQrCodes.map((item) => <div key={item.id} className="flex flex-col gap-4 py-4 sm:flex-row sm:items-center"><div className="relative grid h-20 w-20 shrink-0 place-items-center rounded-xl bg-paper"><img src={`https://api.qrserver.com/v1/create-qr-code/?size=120x120&data=${encodeURIComponent(item.destination)}`} alt={`QR Code ${item.title}`} className="h-16 w-16" /><span className="absolute grid h-8 w-8 place-items-center rounded-md border-2 border-navy bg-navy p-1 shadow-md"><img src="/favicon.svg" alt="Logo TurkiUp" className="h-full w-full object-contain" /></span></div><div className="min-w-0 flex-1"><p className="truncate text-[11px] font-bold text-navy">{item.title}</p><p className="truncate text-[9px] text-slate2">{item.destination}</p></div><button onClick={() => downloadQrCode(item)} className="inline-flex items-center justify-center gap-2 rounded-full border border-line px-3 py-2 text-[9px] font-bold text-navy transition-colors hover:border-navy" data-testid={`qr-code-download-${item.id}`}><Download size={13} /> Unduh PNG</button></div>)}</div></section>
    </main>
  );
}


export default QrCodePage;

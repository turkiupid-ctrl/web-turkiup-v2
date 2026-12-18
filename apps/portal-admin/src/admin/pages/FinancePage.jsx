import { Download, WalletCards } from "lucide-react";

function FinancePage() {
  const transactions = [
    { id: "TRX-2026-001", description: "Pembayaran Akun TurkiUp", type: "Pendapatan", amount: "Rp 1.250.000", date: "09 Des 2026", status: "Berhasil" },
    { id: "TRX-2026-002", description: "Jasa Apostille Reguler", type: "Pendapatan", amount: "Rp 850.000", date: "08 Des 2026", status: "Berhasil" },
    { id: "TRX-2026-003", description: "Biaya operasional platform", type: "Pengeluaran", amount: "Rp 420.000", date: "07 Des 2026", status: "Diproses" },
  ];

  return (
    <main className="mx-auto max-w-[1440px] px-5 py-8 lg:px-8 lg:py-10" data-testid="admin-finance-page">
      <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between"><div><p className="text-[11px] text-slate2">Ringkasan pemasukan dan pengeluaran platform.</p><h2 className="mt-1 font-display text-2xl font-bold">Finance overview</h2></div><button className="inline-flex items-center justify-center gap-2 self-start rounded-full bg-navy px-5 py-3 text-[11px] font-bold text-lime"><Download size={15} /> Export laporan</button></div>
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[['Pendapatan bulan ini', 'Rp 18.450.000', '+18,4%', 'bg-lime'], ['Pengeluaran bulan ini', 'Rp 6.240.000', '-4,2%', 'bg-orange'], ['Saldo berjalan', 'Rp 42.680.000', '+12,8%', 'bg-mint'], ['Invoice belum lunas', '12', 'Perlu ditindaklanjuti', 'bg-paper']].map(([label, value, change, tone]) => <article key={label} className="rounded-[22px] border border-line bg-white p-5"><div className="flex items-start justify-between gap-3"><p className="max-w-[150px] text-[11px] text-slate2">{label}</p><span className={`grid h-9 w-9 place-items-center rounded-xl ${tone}`}><WalletCards size={16} /></span></div><p className="mt-6 font-display text-[23px] font-bold tracking-tight">{value}</p><p className="mt-1 text-[9px] font-bold text-orange">{change}</p></article>)}
      </section>
      <section className="mt-6 rounded-[24px] border border-line bg-white p-5 sm:p-6"><div className="flex items-center justify-between"><div><p className="text-[9px] font-bold uppercase tracking-[0.16em] text-orange">Aktivitas keuangan</p><h2 className="mt-1 font-display text-[17px] font-bold">Transaksi terbaru</h2></div><button className="text-[9px] font-bold text-orange">Lihat semua</button></div><div className="mt-5 overflow-x-auto"><table className="w-full min-w-[700px] text-left"><thead><tr className="border-b border-line text-[7px] font-bold uppercase tracking-[0.14em] text-slate2"><th className="pb-3">Transaksi</th><th className="pb-3">Tipe</th><th className="pb-3">Nominal</th><th className="pb-3">Tanggal</th><th className="pb-3">Status</th></tr></thead><tbody className="divide-y divide-line">{transactions.map((transaction) => <tr key={transaction.id}><td className="py-4"><p className="text-[11px] font-bold">{transaction.description}</p><p className="mt-1 text-[9px] text-slate2">{transaction.id}</p></td><td className="py-4 text-[10px] text-slate2">{transaction.type}</td><td className="py-4 text-[11px] font-bold">{transaction.amount}</td><td className="py-4 text-[10px] text-slate2">{transaction.date}</td><td className="py-4"><span className={`rounded-full px-2.5 py-1 text-[7px] font-bold ${transaction.status === "Berhasil" ? "bg-lime text-navy" : "bg-orange/10 text-orange"}`}>{transaction.status}</span></td></tr>)}</tbody></table></div></section>
    </main>
  );
}


export default FinancePage;

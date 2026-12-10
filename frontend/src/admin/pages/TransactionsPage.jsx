import { Download, Plus, ReceiptText, Search } from "lucide-react";

const transactions = [
  { id: "TRX-2026-001", customer: "Alya Putri", description: "Pembayaran Akun TurkiUp", type: "Pendapatan", amount: "Rp 1.250.000", date: "09 Des 2026", status: "Berhasil" },
  { id: "TRX-2026-002", customer: "Rizky Pratama", description: "Jasa Apostille Reguler", type: "Pendapatan", amount: "Rp 850.000", date: "08 Des 2026", status: "Berhasil" },
  { id: "TRX-2026-003", customer: "Nadia Sari", description: "Jasa Cap Notaris", type: "Pendapatan", amount: "Rp 250.000", date: "07 Des 2026", status: "Diproses" },
];

function TransactionsPage() {
  return (
    <main className="mx-auto max-w-[1440px] px-5 py-8 lg:px-8 lg:py-10" data-testid="admin-transactions-page">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div><h2 className="font-display text-2xl font-bold">Daftar transaksi</h2></div>
        <div className="flex flex-wrap gap-2 self-start">
          <button className="inline-flex items-center justify-center gap-2 rounded-full bg-lime px-5 py-3 text-[11px] font-bold text-navy"><Plus size={15} /> Buat transaksi baru</button>
          <button className="inline-flex items-center justify-center gap-2 rounded-full bg-navy px-5 py-3 text-[11px] font-bold text-lime"><Download size={15} /> Export transaksi</button>
        </div>
      </div>
      <section className="grid gap-4 sm:grid-cols-3">
        {[['Total transaksi', '128'], ['Pendapatan bulan ini', 'Rp 18.450.000'], ['Menunggu pembayaran', '7']].map(([label, value], index) => <article key={label} className="rounded-[22px] border border-line bg-white p-5"><div className="flex items-start justify-between gap-3"><p className="text-[11px] text-slate2">{label}</p><span className={`grid h-9 w-9 place-items-center rounded-xl ${index === 1 ? "bg-lime" : "bg-mint"}`}><ReceiptText size={16} /></span></div><p className="mt-6 font-display text-[23px] font-bold tracking-tight">{value}</p></article>)}
      </section>
      <section className="mt-6 rounded-[24px] border border-line bg-white p-5 sm:p-6"><div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"><div><p className="text-[9px] font-bold uppercase tracking-[0.16em] text-orange">Aktivitas pembayaran</p><h2 className="mt-1 font-display text-[17px] font-bold">Semua transaksi</h2></div><div className="flex items-center gap-2 rounded-full border border-line px-3 py-2 text-[10px] text-slate2"><Search size={14} /><span>Cari transaksi...</span></div></div><div className="mt-5 overflow-x-auto"><table className="w-full min-w-[820px] text-left"><thead><tr className="border-b border-line text-[7px] font-bold uppercase tracking-[0.14em] text-slate2"><th className="pb-3">Transaksi</th><th className="pb-3">Customer</th><th className="pb-3">Tipe</th><th className="pb-3">Nominal</th><th className="pb-3">Tanggal</th><th className="pb-3">Status</th></tr></thead><tbody className="divide-y divide-line">{transactions.map((transaction) => <tr key={transaction.id}><td className="py-4"><p className="text-[11px] font-bold">{transaction.description}</p><p className="mt-1 text-[9px] text-slate2">{transaction.id}</p></td><td className="py-4 text-[10px] text-slate2">{transaction.customer}</td><td className="py-4 text-[10px] text-slate2">{transaction.type}</td><td className="py-4 text-[11px] font-bold">{transaction.amount}</td><td className="py-4 text-[10px] text-slate2">{transaction.date}</td><td className="py-4"><span className={`rounded-full px-2.5 py-1 text-[7px] font-bold ${transaction.status === "Berhasil" ? "bg-lime text-navy" : "bg-orange/10 text-orange"}`}>{transaction.status}</span></td></tr>)}</tbody></table></div></section>
    </main>
  );
}

export default TransactionsPage;

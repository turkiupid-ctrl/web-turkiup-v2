import { Mail, Phone, Plus, Search, Users } from "lucide-react";

const customers = [
  { id: "CUS-202601-0001", name: "Alya Putri", email: "alya.putri@email.com", phone: "+62 812-2299-0164", joined: "09 Des 2026", orders: 3, status: "Aktif" },
  { id: "CUS-202601-0002", name: "Rizky Pratama", email: "rizky.pratama@email.com", phone: "+62 813-4567-8901", joined: "08 Des 2026", orders: 2, status: "Aktif" },
  { id: "CUS-202601-0003", name: "Nadia Sari", email: "nadia.sari@email.com", phone: "+62 821-9876-5432", joined: "07 Des 2026", orders: 1, status: "Aktif" },
];

function CustomerPage() {
  return (
    <main className="mx-auto max-w-[1440px] px-5 py-8 lg:px-8 lg:py-10" data-testid="admin-customer-page">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"><div><h2 className="font-display text-2xl font-bold">Daftar customer</h2></div><div className="flex flex-wrap gap-2 self-start"><button className="inline-flex items-center justify-center gap-2 rounded-full bg-lime px-5 py-3 text-[11px] font-bold text-navy"><Plus size={15} /> Tambah customer</button><button className="inline-flex items-center justify-center gap-2 rounded-full bg-navy px-5 py-3 text-[11px] font-bold text-lime"><Users size={15} /> Export customer</button></div></div>
      <section className="grid gap-4 sm:grid-cols-3">{[["Total customer", "1.284"], ["Customer aktif", "1.176"], ["Customer baru bulan ini", "86"]].map(([label, value], index) => <article key={label} className="rounded-[22px] border border-line bg-white p-5"><div className="flex items-start justify-between gap-3"><p className="text-[11px] text-slate2">{label}</p><span className={`grid h-9 w-9 place-items-center rounded-xl ${index === 0 ? "bg-lime" : "bg-mint"}`}><Users size={16} /></span></div><p className="mt-6 font-display text-[23px] font-bold tracking-tight">{value}</p></article>)}</section>
      <section className="mt-6 rounded-[24px] border border-line bg-white p-5 sm:p-6"><div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"><div><p className="text-[9px] font-bold uppercase tracking-[0.16em] text-orange">Database customer</p><h2 className="mt-1 font-display text-[17px] font-bold">Customer terbaru</h2></div><div className="flex items-center gap-2 rounded-full border border-line px-3 py-2 text-[10px] text-slate2"><Search size={14} /><span>Cari customer...</span></div></div><div className="mt-5 overflow-x-auto"><table className="w-full min-w-[760px] text-left"><thead><tr className="border-b border-line text-[7px] font-bold uppercase tracking-[0.14em] text-slate2"><th className="pb-3">Customer</th><th className="pb-3">Kontak</th><th className="pb-3">Bergabung</th><th className="pb-3">Pesanan</th><th className="pb-3">Status</th></tr></thead><tbody className="divide-y divide-line">{customers.map((customer) => <tr key={customer.email}><td className="py-4"><p className="text-[11px] font-bold">{customer.name}</p><p className="mt-1 text-[9px] text-slate2">{customer.id}</p></td><td className="py-4 text-[10px] text-slate2"><p className="flex items-center gap-1"><Mail size={12} />{customer.email}</p><p className="mt-1 flex items-center gap-1"><Phone size={12} />{customer.phone}</p></td><td className="py-4 text-[10px] text-slate2">{customer.joined}</td><td className="py-4 text-[11px] font-bold">{customer.orders}</td><td className="py-4"><span className="rounded-full bg-lime px-2.5 py-1 text-[7px] font-bold text-navy">{customer.status}</span></td></tr>)}</tbody></table></div></section>
    </main>
  );
}

export default CustomerPage;

import { useCallback, useEffect, useState } from "react";
import { Plus, ShieldCheck, X } from "lucide-react";
import { supabase } from "../../lib/supabaseClient";

const emptyForm = { name: "", email: "", role: "Staff", password: "TurkiUp2025" };

export default function StaffPage() {
  const [staff, setStaff] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [modalOpen, setModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadStaff = useCallback(async () => {
    if (!supabase) return;
    const { data, error: queryError } = await supabase.from("staff").select("id, name, email, role, must_reset_password, is_active, created_at").order("name");
    if (queryError) setError(queryError.message);
    else setStaff(data || []);
  }, []);

  useEffect(() => { loadStaff(); }, [loadStaff]);

  const submit = async (event) => {
    event.preventDefault();
    setLoading(true); setError(""); setSuccess("");
    const { error: functionError } = await supabase.functions.invoke("create-staff", { body: form });
    setLoading(false);
    if (functionError) { setError(functionError.message); return; }
    setModalOpen(false); setForm(emptyForm); setSuccess("Staff berhasil ditambahkan. Staff wajib mengganti password saat login pertama."); loadStaff();
  };

  return <main className="mx-auto max-w-[1440px] px-5 py-8 lg:px-8 lg:py-10" data-testid="admin-staff-page">
    {error && <p className="mb-4 rounded-2xl border-l-4 border-orange bg-orange/10 p-4 text-xs text-slate2">{error}</p>}
    {success && <p className="mb-4 rounded-2xl border-l-4 border-lime bg-lime/20 p-4 text-xs text-navy">{success}</p>}
    <section className="rounded-[24px] border border-line bg-white p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-4"><div className="flex items-center gap-3"><span className="grid h-11 w-11 place-items-center rounded-2xl bg-lime text-navy"><ShieldCheck size={20} /></span><div><p className="font-body text-[11px] font-bold uppercase tracking-[0.16em] text-orange">Manajemen akses</p><h2 className="mt-1 font-display text-xl font-bold">Staff TurkiUp</h2></div></div><button type="button" onClick={() => { setError(""); setModalOpen(true); }} className="inline-flex items-center gap-2 rounded-xl bg-navy px-4 py-3 text-sm font-bold text-paper transition hover:bg-orange"><Plus size={16} />Tambah Staff</button></div>
      <div className="mt-6 overflow-x-auto"><table className="w-full min-w-[680px] text-left"><thead><tr className="border-b border-line text-[9px] font-bold uppercase tracking-[0.14em] text-slate2"><th className="pb-3">Nama</th><th className="pb-3">Email</th><th className="pb-3">Role</th><th className="pb-3">Status password</th><th className="pb-3">Status</th></tr></thead><tbody className="divide-y divide-line">{staff.map((item) => <tr key={item.id}><td className="py-4 text-sm font-bold">{item.name}</td><td className="py-4 text-sm text-slate2">{item.email}</td><td className="py-4 text-sm">{item.role}</td><td className="py-4"><span className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${item.must_reset_password ? "bg-orange/10 text-orange" : "bg-lime text-navy"}`}>{item.must_reset_password ? "Wajib reset" : "Sudah direset"}</span></td><td className="py-4 text-sm text-slate2">{item.is_active ? "Aktif" : "Nonaktif"}</td></tr>)}</tbody></table>{!staff.length && <p className="py-12 text-center text-sm text-slate2">Belum ada data staff.</p>}</div>
    </section>
    {modalOpen && <div className="fixed inset-0 z-[70] grid place-items-center bg-navy/60 p-4" role="dialog" aria-modal="true"><form onSubmit={submit} className="customer-modal-scroll max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-[28px] border border-line bg-white p-7 text-navy shadow-2xl sm:p-9"><div className="flex items-start justify-between gap-4"><div><p className="font-body text-[11px] font-bold uppercase tracking-[0.16em] text-orange">Akses pengguna</p><h3 className="mt-1 font-display text-2xl font-bold">Tambah Staff</h3></div><button type="button" onClick={() => setModalOpen(false)} className="rounded-xl p-2 text-slate2 hover:bg-paper" aria-label="Tutup"><X size={20} /></button></div><p className="mt-3 text-sm text-slate2">Password sementara akan mewajibkan staff melakukan reset saat login pertama.</p><div className="mt-6 grid gap-4"><label className="grid gap-2 text-sm font-bold">Nama<input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full rounded-xl border border-line bg-[#F8F8F3] px-4 py-3 text-sm font-normal outline-none focus:border-navy focus:ring-2 focus:ring-lime" placeholder="Nama staff" /></label><label className="grid gap-2 text-sm font-bold">Email<input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full rounded-xl border border-line bg-[#F8F8F3] px-4 py-3 text-sm font-normal outline-none focus:border-navy focus:ring-2 focus:ring-lime" placeholder="staff@turkiup.id" /></label><label className="grid gap-2 text-sm font-bold">Role<select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className="w-full rounded-xl border border-line bg-[#F8F8F3] px-4 py-3 text-sm font-normal outline-none focus:border-navy focus:ring-2 focus:ring-lime"><option>Staff</option><option>Admin</option><option>Super Admin</option></select></label><label className="grid gap-2 text-sm font-bold">Password sementara<input required minLength="8" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="w-full rounded-xl border border-line bg-[#F8F8F3] px-4 py-3 text-sm font-normal outline-none focus:border-navy focus:ring-2 focus:ring-lime" /></label></div><div className="mt-7 flex justify-end gap-3"><button type="button" onClick={() => setModalOpen(false)} className="rounded-xl border border-line px-4 py-3 text-sm font-bold">Batal</button><button disabled={loading} className="rounded-xl bg-lime px-5 py-3 text-sm font-bold text-navy disabled:opacity-60">{loading ? "Menyimpan..." : "Simpan Staff"}</button></div></form></div>}
  </main>;
}

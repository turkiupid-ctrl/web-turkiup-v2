import { useEffect, useState } from "react";
import { BellOff, Pin, Plus, Save, UserCheck, X } from "lucide-react";
import { DEFAULT_LABELS, LABEL_STYLES, getInitials } from "../lib/crmApi";

export default function ContactInfoDrawer({
  open,
  contact,
  staffList,
  allLabels,
  onClose,
  onUpdateContact,
}) {
  const [nameInput, setNameInput] = useState("");
  const [roleInput, setRoleInput] = useState("");
  const [notesInput, setNotesInput] = useState("");
  const [customLabel, setCustomLabel] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (contact) {
      setNameInput(contact.name || "");
      setRoleInput(contact.role || "");
      setNotesInput(contact.notes || "");
    }
  }, [contact]);

  if (!open || !contact) return null;

  const labels = Array.isArray(contact.labels) ? contact.labels : [];
  const availableLabels = Array.from(
    new Set([...DEFAULT_LABELS, ...allLabels, ...labels])
  );

  const toggleLabel = async (label) => {
    const nextLabels = labels.includes(label)
      ? labels.filter((l) => l !== label)
      : [...labels, label];
    await onUpdateContact(contact.id, { labels: nextLabels });
  };

  const handleAddCustomLabel = async (e) => {
    e.preventDefault();
    const trimmed = customLabel.trim();
    if (!trimmed) return;
    if (!labels.includes(trimmed)) {
      await onUpdateContact(contact.id, { labels: [...labels, trimmed] });
    }
    setCustomLabel("");
  };

  const handleSaveDetails = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onUpdateContact(contact.id, {
        name: nameInput.trim() || contact.phone,
        role: roleInput.trim(),
        notes: notesInput,
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <aside className="fixed inset-y-0 right-0 z-40 flex w-full shrink-0 flex-col overflow-y-auto border-l border-line bg-white sm:w-[340px] lg:static lg:z-auto lg:w-[320px] thin-scroll">
      <div className="flex h-[72px] shrink-0 items-center justify-between border-b border-line px-5">
        <h3 className="font-display text-base font-bold text-navy">
          Info Kontak & CRM
        </h3>
        <button
          type="button"
          onClick={onClose}
          className="grid h-9 w-9 place-items-center rounded-full border border-line bg-paper text-navy transition-colors duration-300 hover:bg-lime"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="space-y-5 p-5">
        <div className="flex flex-col items-center rounded-[24px] bg-paper p-5 text-center border border-line">
          <span className="grid h-16 w-16 place-items-center rounded-full bg-navy font-display text-lg font-extrabold text-lime">
            {getInitials(contact.name || contact.phone)}
          </span>
          <h4 className="mt-3 font-display text-lg font-bold text-navy">
            {contact.name}
          </h4>
          <p className="font-body text-xs text-slate2">{contact.phone}</p>
          {contact.role && (
            <span className="mt-2 rounded-full bg-lime px-3 py-0.5 font-body text-[11px] font-bold text-navy">
              {contact.role}
            </span>
          )}
        </div>

        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() =>
              onUpdateContact(contact.id, { pinned: !contact.pinned })
            }
            className={`flex items-center justify-center gap-1.5 rounded-2xl border px-2.5 py-2.5 font-body text-xs font-bold transition-colors ${
              contact.pinned
                ? "border-navy bg-navy text-lime"
                : "border-line bg-paper text-navy hover:bg-lime"
            }`}
          >
            <Pin className="h-3.5 w-3.5" />
            {contact.pinned ? "Disematkan" : "Sematkan"}
          </button>

          <button
            type="button"
            onClick={() =>
              onUpdateContact(contact.id, { muted: !contact.muted })
            }
            className={`flex items-center justify-center gap-1.5 rounded-2xl border px-2.5 py-2.5 font-body text-xs font-bold transition-colors ${
              contact.muted
                ? "border-orange bg-orange/10 text-orange"
                : "border-line bg-paper text-navy hover:bg-lime"
            }`}
          >
            <BellOff className="h-3.5 w-3.5" />
            {contact.muted ? "Dibisukan" : "Bisukan"}
          </button>

          <button
            type="button"
            onClick={() =>
              onUpdateContact(contact.id, { is_group: !contact.is_group })
            }
            className={`flex items-center justify-center gap-1.5 rounded-2xl border px-2.5 py-2.5 font-body text-xs font-bold transition-colors ${
              contact.is_group
                ? "border-navy bg-lime text-navy"
                : "border-line bg-paper text-navy hover:bg-lime"
            }`}
          >
            {contact.is_group ? "Grup WA" : "Jadikan Grup"}
          </button>
        </div>

        <div className="rounded-2xl border border-line bg-paper p-4">
          <label className="mb-2 flex items-center gap-1.5 font-body text-[11px] font-bold uppercase tracking-[0.16em] text-orange">
            <UserCheck className="h-3.5 w-3.5" /> PIC / Staff Penanggung Jawab
          </label>
          <select
            value={contact.assigned_staff_id ? String(contact.assigned_staff_id) : ""}
            onChange={(e) =>
              onUpdateContact(contact.id, {
                assigned_staff_id: e.target.value ? Number(e.target.value) : null,
              })
            }
            className="w-full rounded-xl border border-line bg-white px-3 py-2 font-body text-xs font-bold text-navy focus:border-navy focus:outline-none"
          >
            <option value="">Belum ditugaskan</option>
            {staffList.map((st) => (
              <option key={st.id} value={st.id}>
                {st.name} ({st.role})
              </option>
            ))}
          </select>
        </div>

        <div className="rounded-2xl border border-line bg-paper p-4">
          <p className="mb-2.5 font-body text-[11px] font-bold uppercase tracking-[0.16em] text-orange">
            Label CRM
          </p>
          <div className="flex flex-wrap gap-1.5">
            {availableLabels.map((lbl) => {
              const active = labels.includes(lbl);
              const styleClass =
                LABEL_STYLES[lbl] || "border border-line bg-white text-navy";
              return (
                <button
                  key={lbl}
                  type="button"
                  onClick={() => toggleLabel(lbl)}
                  className={`rounded-full px-3 py-1 font-body text-[11px] font-bold transition-all ${
                    active
                      ? `${styleClass} ring-2 ring-navy/30`
                      : "border border-line bg-white text-slate2 hover:border-navy hover:text-navy"
                  }`}
                >
                  {active ? "✓ " : "+ "}
                  {lbl}
                </button>
              );
            })}
          </div>

          <form onSubmit={handleAddCustomLabel} className="mt-3 flex gap-1.5">
            <input
              type="text"
              value={customLabel}
              onChange={(e) => setCustomLabel(e.target.value)}
              placeholder="Label baru..."
              className="flex-1 rounded-xl border border-line bg-white px-3 py-1.5 font-body text-xs text-navy focus:border-navy focus:outline-none"
            />
            <button
              type="submit"
              className="grid h-8 w-8 place-items-center rounded-xl bg-navy text-lime hover:opacity-90"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>

        <form
          onSubmit={handleSaveDetails}
          className="space-y-3 rounded-2xl border border-line bg-paper p-4"
        >
          <p className="font-body text-[11px] font-bold uppercase tracking-[0.16em] text-orange">
            Detail & Catatan Leads
          </p>
          <div>
            <label className="mb-1 block font-body text-xs font-bold text-navy">
              Nama Kontak
            </label>
            <input
              type="text"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              className="w-full rounded-xl border border-line bg-white px-3 py-2 font-body text-xs text-navy focus:border-navy focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block font-body text-xs font-bold text-navy">
              Peran / Program Diminati
            </label>
            <input
              type="text"
              value={roleInput}
              onChange={(e) => setRoleInput(e.target.value)}
              placeholder="Misal: S1 Teknik · Batch 2026"
              className="w-full rounded-xl border border-line bg-white px-3 py-2 font-body text-xs text-navy focus:border-navy focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block font-body text-xs font-bold text-navy">
              Catatan CRM Internal
            </label>
            <textarea
              rows={3}
              value={notesInput}
              onChange={(e) => setNotesInput(e.target.value)}
              placeholder="Catat progres follow-up, dokumen, atau jadwal konsultasi..."
              className="w-full rounded-xl border border-line bg-white px-3 py-2 font-body text-xs text-navy focus:border-navy focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={saving}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-lime py-2.5 font-body text-xs font-bold text-navy transition-transform hover:-translate-y-0.5 disabled:opacity-60"
          >
            <Save className="h-3.5 w-3.5" />
            {saving ? "Menyimpan..." : "Simpan Catatan"}
          </button>
        </form>
      </div>
    </aside>
  );
}

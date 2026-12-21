import { useEffect, useState } from "react";
import { Plus, Trash2, X } from "lucide-react";

export default function TemplateModal({
  open,
  onClose,
  templates,
  activeContact,
  onSendTemplate,
  sending,
}) {
  const [selectedId, setSelectedId] = useState("");
  const [manualTemplateId, setManualTemplateId] = useState("");
  const [previewText, setPreviewText] = useState("");
  const [varRows, setVarRows] = useState([
    { key: "{name}", value: "" },
    { key: "{business_name}", value: "TurkiUp" },
  ]);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    setError("");
    if (activeContact?.name) {
      setVarRows((prev) =>
        prev.map((row) =>
          row.key === "{name}" && !row.value
            ? { ...row, value: activeContact.name }
            : row
        )
      );
    }
  }, [open, activeContact]);

  if (!open) return null;

  const handleSelectSaved = (tplId) => {
    setSelectedId(tplId);
    const tpl = templates.find((t) => t.id === tplId);
    if (!tpl) return;
    setManualTemplateId(tpl.omnichat_template_id);
    setPreviewText(tpl.body_preview || "");
    if (Array.isArray(tpl.variables) && tpl.variables.length > 0) {
      setVarRows(
        tpl.variables.map((v) => ({
          key: v,
          value: v === "{name}" ? activeContact?.name || "" : "",
        }))
      );
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    const templateId = manualTemplateId.trim();
    if (!templateId) {
      setError("Template ID Omnichat wajib diisi.");
      return;
    }

    const variables = {};
    for (const row of varRows) {
      const k = row.key.trim();
      if (k) {
        variables[k] = row.value;
      }
    }

    let renderedPreview = previewText.trim();
    if (renderedPreview) {
      Object.entries(variables).forEach(([k, v]) => {
        renderedPreview = renderedPreview.split(k).join(v || k);
      });
    }

    try {
      await onSendTemplate({
        templateId,
        variables,
        text: renderedPreview || `[Template: ${templateId}]`,
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal mengirim template");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy/60 p-4 backdrop-blur-[2px]">
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-[28px] border border-line bg-paper p-6 shadow-card thin-scroll">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="font-body text-[11px] font-bold uppercase tracking-[0.18em] text-orange">
              Omnichat Template API
            </p>
            <h3 className="mt-1 font-display text-2xl font-bold text-navy">
              Kirim Pesan Template
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="grid h-9 w-9 place-items-center rounded-full border border-line bg-white text-navy transition-colors duration-300 hover:bg-lime"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {error && (
          <p className="mt-4 rounded-2xl border-l-4 border-orange bg-orange/10 p-3 font-body text-xs text-navy">
            {error}
          </p>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {templates.length > 0 && (
            <div>
              <label className="mb-1 block font-body text-xs font-bold text-navy">
                Pilih Template Tersimpan
              </label>
              <select
                value={selectedId}
                onChange={(e) => handleSelectSaved(e.target.value)}
                className="w-full rounded-2xl border border-line bg-white px-4 py-2.5 font-body text-sm text-navy focus:border-navy focus:outline-none"
              >
                <option value="">-- Input manual atau pilih template --</option>
                {templates.map((tpl) => (
                  <option key={tpl.id} value={tpl.id}>
                    {tpl.name} ({tpl.omnichat_template_id})
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label className="mb-1 block font-body text-xs font-bold text-navy">
              Template ID (dari Ping / Omnichat Dashboard)
            </label>
            <input
              type="text"
              required
              value={manualTemplateId}
              onChange={(e) => setManualTemplateId(e.target.value)}
              placeholder="510b32e9-d6d9-4c75-83ae-f95cdfcc96e3"
              className="w-full rounded-2xl border border-line bg-white px-4 py-2.5 font-body text-sm text-navy placeholder:text-slate2 focus:border-navy focus:outline-none"
            />
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label className="font-body text-xs font-bold text-navy">
                Variables Template
              </label>
              <button
                type="button"
                onClick={() =>
                  setVarRows((prev) => [...prev, { key: "", value: "" }])
                }
                className="inline-flex items-center gap-1 rounded-full border border-line bg-white px-2.5 py-1 font-body text-[11px] font-bold text-navy hover:bg-lime"
              >
                <Plus className="h-3 w-3" /> Tambah Variable
              </button>
            </div>
            <div className="space-y-2">
              {varRows.map((row, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={row.key}
                    onChange={(e) => {
                      const val = e.target.value;
                      setVarRows((prev) =>
                        prev.map((r, i) => (i === idx ? { ...r, key: val } : r))
                      );
                    }}
                    placeholder="{name}"
                    className="w-2/5 rounded-xl border border-line bg-white px-3 py-2 font-body text-xs text-navy focus:border-navy focus:outline-none"
                  />
                  <input
                    type="text"
                    value={row.value}
                    onChange={(e) => {
                      const val = e.target.value;
                      setVarRows((prev) =>
                        prev.map((r, i) =>
                          i === idx ? { ...r, value: val } : r
                        )
                      );
                    }}
                    placeholder="Nilai variable"
                    className="flex-1 rounded-xl border border-line bg-white px-3 py-2 font-body text-xs text-navy focus:border-navy focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setVarRows((prev) => prev.filter((_, i) => i !== idx))
                    }
                    className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-line bg-white text-slate2 hover:text-orange"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1 block font-body text-xs font-bold text-navy">
              Catatan / Preview Isi Pesan di CRM (Opsional)
            </label>
            <textarea
              rows={2}
              value={previewText}
              onChange={(e) => setPreviewText(e.target.value)}
              placeholder="Halo {name}, terima kasih sudah menghubungi {business_name}..."
              className="w-full rounded-2xl border border-line bg-white px-4 py-2 font-body text-xs text-navy placeholder:text-slate2 focus:border-navy focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={sending}
            className="cta-sweep w-full rounded-full bg-lime py-3 font-body text-sm font-bold text-navy transition-colors duration-300 disabled:opacity-60"
          >
            {sending ? "Mengirim Template..." : "Kirim Template via Omnichat"}
          </button>
        </form>
      </div>
    </div>
  );
}

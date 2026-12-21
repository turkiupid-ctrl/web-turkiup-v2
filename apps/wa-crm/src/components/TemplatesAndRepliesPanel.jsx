import { useState } from "react";
import { FileCode2, Plus, Trash2, Zap } from "lucide-react";

export default function TemplatesAndRepliesPanel({
  templates,
  quickReplies,
  onCreateTemplate,
  onDeleteTemplate,
  onCreateQuickReply,
  onDeleteQuickReply,
}) {
  const [section, setSection] = useState("quick");
  const [shortcut, setShortcut] = useState("");
  const [qrTitle, setQrTitle] = useState("");
  const [qrContent, setQrContent] = useState("");

  const [tplName, setTplName] = useState("");
  const [tplId, setTplId] = useState("");
  const [tplVars, setTplVars] = useState("{name}, {business_name}");
  const [tplBody, setTplBody] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleAddQuickReply = async (e) => {
    e.preventDefault();
    if (!shortcut.trim() || !qrTitle.trim() || !qrContent.trim()) return;
    setSubmitting(true);
    try {
      await onCreateQuickReply({
        shortcut,
        title: qrTitle,
        content: qrContent,
      });
      setShortcut("");
      setQrTitle("");
      setQrContent("");
    } finally {
      setSubmitting(false);
    }
  };

  const handleAddTemplate = async (e) => {
    e.preventDefault();
    if (!tplName.trim() || !tplId.trim()) return;
    setSubmitting(true);
    try {
      const parsedVars = tplVars
        .split(",")
        .map((v) => v.trim())
        .filter(Boolean);
      await onCreateTemplate({
        name: tplName,
        omnichatTemplateId: tplId,
        bodyPreview: tplBody,
        variables: parsedVars,
      });
      setTplName("");
      setTplId("");
      setTplBody("");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex-1 overflow-y-auto p-4 space-y-4 thin-scroll">
      <div className="grid grid-cols-2 gap-2 rounded-2xl border border-line bg-white p-1.5">
        <button
          type="button"
          onClick={() => setSection("quick")}
          className={`flex items-center justify-center gap-1.5 rounded-xl py-2 font-body text-xs font-bold transition-colors ${
            section === "quick"
              ? "bg-navy text-lime"
              : "text-slate2 hover:text-navy"
          }`}
        >
          <Zap className="h-3.5 w-3.5" /> Quick Reply
        </button>
        <button
          type="button"
          onClick={() => setSection("templates")}
          className={`flex items-center justify-center gap-1.5 rounded-xl py-2 font-body text-xs font-bold transition-colors ${
            section === "templates"
              ? "bg-navy text-lime"
              : "text-slate2 hover:text-navy"
          }`}
        >
          <FileCode2 className="h-3.5 w-3.5" /> Template Ping
        </button>
      </div>

      {section === "quick" ? (
        <>
          <form
            onSubmit={handleAddQuickReply}
            className="space-y-2.5 rounded-2xl border border-line bg-white p-4"
          >
            <p className="font-body text-[11px] font-bold uppercase tracking-[0.16em] text-orange">
              Tambah Quick Reply
            </p>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                required
                value={shortcut}
                onChange={(e) => setShortcut(e.target.value)}
                placeholder="/jadwal"
                className="rounded-xl border border-line bg-paper px-3 py-2 font-body text-xs text-navy focus:border-navy focus:outline-none"
              />
              <input
                type="text"
                required
                value={qrTitle}
                onChange={(e) => setQrTitle(e.target.value)}
                placeholder="Judul singkat"
                className="rounded-xl border border-line bg-paper px-3 py-2 font-body text-xs text-navy focus:border-navy focus:outline-none"
              />
            </div>
            <textarea
              rows={2}
              required
              value={qrContent}
              onChange={(e) => setQrContent(e.target.value)}
              placeholder="Isi pesan balasan cepat..."
              className="w-full rounded-xl border border-line bg-paper px-3 py-2 font-body text-xs text-navy focus:border-navy focus:outline-none"
            />
            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-1.5 rounded-full bg-lime py-2 font-body text-xs font-bold text-navy hover:opacity-90"
            >
              <Plus className="h-3.5 w-3.5" /> Simpan Quick Reply
            </button>
          </form>

          <div className="space-y-2">
            {quickReplies.map((qr) => (
              <div
                key={qr.id}
                className="rounded-2xl border border-line bg-white p-3.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="inline-block rounded-full bg-lime px-2.5 py-0.5 font-body text-[10px] font-bold text-navy">
                      {qr.shortcut}
                    </span>
                    <span className="ml-2 font-display text-xs font-bold text-navy">
                      {qr.title}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeleteQuickReply(qr.id)}
                    className="text-slate2 hover:text-orange"
                    title="Hapus"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
                <p className="mt-2 font-body text-xs leading-relaxed text-slate2">
                  {qr.content}
                </p>
              </div>
            ))}
          </div>
        </>
      ) : (
        <>
          <form
            onSubmit={handleAddTemplate}
            className="space-y-2.5 rounded-2xl border border-line bg-white p-4"
          >
            <p className="font-body text-[11px] font-bold uppercase tracking-[0.16em] text-orange">
              Daftarkan Template Omnichat
            </p>
            <input
              type="text"
              required
              value={tplName}
              onChange={(e) => setTplName(e.target.value)}
              placeholder="Nama Template (misal: Welcome Leads)"
              className="w-full rounded-xl border border-line bg-paper px-3 py-2 font-body text-xs text-navy focus:border-navy focus:outline-none"
            />
            <input
              type="text"
              required
              value={tplId}
              onChange={(e) => setTplId(e.target.value)}
              placeholder="Template ID (UUID dari Ping Dashboard)"
              className="w-full rounded-xl border border-line bg-paper px-3 py-2 font-body text-xs text-navy focus:border-navy focus:outline-none"
            />
            <input
              type="text"
              value={tplVars}
              onChange={(e) => setTplVars(e.target.value)}
              placeholder="Variables (pisahkan koma: {name}, {business_name})"
              className="w-full rounded-xl border border-line bg-paper px-3 py-2 font-body text-xs text-navy focus:border-navy focus:outline-none"
            />
            <textarea
              rows={2}
              value={tplBody}
              onChange={(e) => setTplBody(e.target.value)}
              placeholder="Preview teks template (opsional)..."
              className="w-full rounded-xl border border-line bg-paper px-3 py-2 font-body text-xs text-navy focus:border-navy focus:outline-none"
            />
            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-1.5 rounded-full bg-lime py-2 font-body text-xs font-bold text-navy hover:opacity-90"
            >
              <Plus className="h-3.5 w-3.5" /> Simpan Template
            </button>
          </form>

          <div className="space-y-2">
            {templates.length === 0 && (
              <p className="rounded-2xl border border-line bg-white p-4 text-center font-body text-xs text-slate2">
                Belum ada template tersimpan. Tambahkan Template ID dari Ping
                Dashboard di atas.
              </p>
            )}
            {templates.map((tpl) => (
              <div
                key={tpl.id}
                className="rounded-2xl border border-line bg-white p-3.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-display text-xs font-bold text-navy truncate">
                      {tpl.name}
                    </p>
                    <p className="font-body text-[11px] text-slate2 truncate">
                      ID: {tpl.omnichat_template_id}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeleteTemplate(tpl.id)}
                    className="text-slate2 hover:text-orange"
                    title="Hapus"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
                {tpl.body_preview && (
                  <p className="mt-2 font-body text-xs text-slate2">
                    {tpl.body_preview}
                  </p>
                )}
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

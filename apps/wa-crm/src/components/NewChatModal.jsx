import { useEffect, useMemo, useState } from "react";
import { GraduationCap, MessageSquarePlus, Search, UserRound, UsersRound, X } from "lucide-react";
import { fetchDirectoryRecords } from "../lib/crmApi";

const SOURCE_OPTIONS = [
  { id: "customer", label: "Customer", icon: UsersRound },
  { id: "user", label: "User", icon: UserRound },
  { id: "peserta", label: "Peserta", icon: GraduationCap },
  { id: "manual", label: "Obrolan Baru", icon: MessageSquarePlus },
];

export default function NewChatModal({ open, onClose, onSubmit, submitting }) {
  const [sourceType, setSourceType] = useState("manual");
  const [directoryItems, setDirectoryItems] = useState([]);
  const [loadingDirectory, setLoadingDirectory] = useState(false);
  const [directorySearch, setDirectorySearch] = useState("");
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [selectedRecordId, setSelectedRecordId] = useState("");

  const [phone, setPhone] = useState("");
  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open || sourceType === "manual") {
      setDirectoryItems([]);
      return;
    }

    let active = true;
    setLoadingDirectory(true);
    setError("");
    fetchDirectoryRecords(sourceType)
      .then((rows) => {
        if (active) setDirectoryItems(rows);
      })
      .catch((err) => {
        if (active) {
          setDirectoryItems([]);
          setError(
            err instanceof Error
              ? `Gagal memuat data ${sourceType}: ${err.message}`
              : `Gagal memuat data ${sourceType}`
          );
        }
      })
      .finally(() => {
        if (active) setLoadingDirectory(false);
      });

    return () => {
      active = false;
    };
  }, [open, sourceType]);

  const filteredDirectory = useMemo(() => {
    const q = directorySearch.trim().toLowerCase();
    if (!q) return directoryItems.slice(0, 30);
    return directoryItems
      .filter((item) =>
        `${item.name} ${item.code} ${item.phone} ${item.email}`
          .toLowerCase()
          .includes(q)
      )
      .slice(0, 30);
  }, [directoryItems, directorySearch]);

  if (!open) return null;

  const handleChangeSource = (nextSource) => {
    setSourceType(nextSource);
    setDirectorySearch("");
    setSelectedRecordId("");
    setDropdownOpen(false);
    setError("");
    setPhone("");
    setName("");
    setRole("");
  };

  const handlePickRecord = (item) => {
    setSelectedRecordId(item.id);
    setDirectorySearch(item.code ? `${item.name} — ${item.code}` : item.name);
    setDropdownOpen(false);
    setName(item.name);
    setRole(item.role);
    setPhone(item.phone || "");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!phone.trim()) {
      setError("Nomor WhatsApp wajib diisi.");
      return;
    }
    try {
      await onSubmit({
        phone: phone.trim(),
        name: name.trim(),
        role: role.trim(),
      });
      setSourceType("manual");
      setDirectorySearch("");
      setSelectedRecordId("");
      setPhone("");
      setName("");
      setRole("");
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memulai obrolan");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy/60 p-4 backdrop-blur-[2px]">
      <div className="max-h-[92vh] w-full max-w-md overflow-y-auto rounded-[28px] border border-line bg-paper p-6 shadow-card thin-scroll">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="font-body text-[11px] font-bold uppercase tracking-[0.18em] text-orange">
              Mulai Percakapan
            </p>
            <h3 className="mt-1 font-display text-2xl font-bold text-navy">
              Obrolan Baru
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

        <form onSubmit={handleSubmit} className="mt-5 space-y-3">
          <div>
            <label className="mb-1.5 block font-body text-xs font-bold text-navy">
              Pilih Jenis Kontak
            </label>
            <div className="grid grid-cols-2 gap-2">
              {SOURCE_OPTIONS.map((opt) => {
                const Icon = opt.icon;
                const active = sourceType === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleChangeSource(opt.id)}
                    className={`flex items-center gap-2 rounded-2xl border px-3 py-2.5 text-left font-body text-xs font-bold transition-colors ${
                      active
                        ? "border-navy bg-navy text-lime"
                        : "border-line bg-white text-navy hover:bg-lime/40"
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span className="truncate">{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {sourceType !== "manual" && (
            <div className="relative">
              <label className="mb-1 block font-body text-xs font-bold text-navy">
                Pilih{" "}
                {sourceType === "customer"
                  ? "Customer"
                  : sourceType === "user"
                    ? "User"
                    : "Peserta"}
              </label>
              <div className="relative flex items-center rounded-2xl border border-line bg-white px-3.5 py-2.5 focus-within:border-navy">
                <Search className="mr-2 h-4 w-4 shrink-0 text-slate2" />
                <input
                  type="text"
                  value={directorySearch}
                  onFocus={() => setDropdownOpen(true)}
                  onChange={(e) => {
                    setDirectorySearch(e.target.value);
                    setDropdownOpen(true);
                    setSelectedRecordId("");
                  }}
                  placeholder={
                    loadingDirectory
                      ? "Memuat data..."
                      : `Cari nama, kode, atau nomor ${sourceType}...`
                  }
                  className="w-full bg-transparent font-body text-sm text-navy placeholder:text-slate2 focus:outline-none"
                />
                {directorySearch && (
                  <button
                    type="button"
                    onClick={() => {
                      setDirectorySearch("");
                      setSelectedRecordId("");
                      setDropdownOpen(true);
                    }}
                    className="ml-1 text-slate2 hover:text-navy"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              {dropdownOpen && (
                <div className="absolute left-0 right-0 top-full z-20 mt-1 max-h-48 overflow-y-auto rounded-2xl border border-line bg-white p-1.5 shadow-card thin-scroll">
                  {loadingDirectory ? (
                    <p className="px-3 py-2 font-body text-xs text-slate2">
                      Memuat daftar...
                    </p>
                  ) : filteredDirectory.length === 0 ? (
                    <p className="px-3 py-2 font-body text-xs text-slate2">
                      Data tidak ditemukan.
                    </p>
                  ) : (
                    filteredDirectory.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handlePickRecord(item)}
                        className={`block w-full rounded-xl px-3 py-2 text-left transition-colors hover:bg-paper ${
                          selectedRecordId === item.id ? "bg-mint" : ""
                        }`}
                      >
                        <p className="font-display text-xs font-bold text-navy truncate">
                          {item.name}
                        </p>
                        <p className="font-body text-[11px] text-slate2 truncate">
                          {item.phone || "Nomor WhatsApp belum tercatat"}
                          {item.code ? ` · ${item.code}` : ""}
                        </p>
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>
          )}

          <div>
            <label className="mb-1 block font-body text-xs font-bold text-navy">
              {sourceType === "manual"
                ? "Nomor WhatsApp / Group ID *"
                : "Nomor WhatsApp *"}
            </label>
            <input
              type="text"
              required
              value={phone}
              onChange={(e) => {
                const raw = e.target.value;
                const cleaned = raw.includes("@")
                  ? raw.replace(/\s+/g, "")
                  : raw.replace(/[\s\-().+]/g, "");
                setPhone(cleaned);
              }}
              placeholder={
                sourceType === "manual"
                  ? "6281234567890 atau 1203630xxx@g.us"
                  : "Wajib diisi, contoh: 6281234567890"
              }
              className="w-full rounded-2xl border border-line bg-white px-4 py-2.5 font-body text-sm text-navy placeholder:text-slate2 focus:border-navy focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block font-body text-xs font-bold text-navy">
              Nama Kontak / Grup
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Misal: Alya (Calon Maba Istanbul)"
              className="w-full rounded-2xl border border-line bg-white px-4 py-2.5 font-body text-sm text-navy placeholder:text-slate2 focus:border-navy focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block font-body text-xs font-bold text-navy">
              Keterangan / Peran
            </label>
            <input
              type="text"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              placeholder="Misal: Leads Beasiswa YTB 2026"
              className="w-full rounded-2xl border border-line bg-white px-4 py-2.5 font-body text-sm text-navy placeholder:text-slate2 focus:border-navy focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="cta-sweep mt-2 w-full rounded-full bg-lime py-3 font-body text-sm font-bold text-navy transition-colors duration-300 disabled:opacity-60"
          >
            {submitting ? "Membuka obrolan..." : "Mulai Obrolan"}
          </button>
        </form>
      </div>
    </div>
  );
}

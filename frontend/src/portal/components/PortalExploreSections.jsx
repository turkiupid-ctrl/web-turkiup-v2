import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { jsPDF } from "jspdf";
import {
  ArrowUpRight,
  BellRing,
  BookOpen,
  Building2,
  Check,
  Columns3,
  Download,
  History,
  MessageCircle,
  Plus,
  Search,
  ShoppingBag,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { WA_URL } from "../../data/content";

function normalizeSearchText(value) {
  return String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/ı/g, "i")
    .replace(/İ/g, "i")
    .replace(/ş/g, "s")
    .replace(/Ş/g, "s")
    .replace(/ğ/g, "g")
    .replace(/Ğ/g, "g")
    .replace(/ç/g, "c")
    .replace(/Ç/g, "c")
    .replace(/ö/g, "o")
    .replace(/Ö/g, "o")
    .replace(/ü/g, "u")
    .replace(/Ü/g, "u")
    .toLowerCase();
}

function CompareAutocompleteInput({
  label,
  placeholder,
  valueId,
  options,
  disabled = false,
  onSelect,
  emptyMatchText = "Tidak ada data yang cocok.",
}) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  const selectedOption = useMemo(
    () => options.find((opt) => opt.id === valueId) || null,
    [options, valueId],
  );

  useEffect(() => {
    setQuery(selectedOption ? selectedOption.label : "");
  }, [selectedOption]);

  useEffect(() => {
    const handleOutside = (event) => {
      if (!containerRef.current?.contains(event.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("pointerdown", handleOutside);
    return () => document.removeEventListener("pointerdown", handleOutside);
  }, []);

  const trimmed = query.trim();
  const isSelectedText = selectedOption && trimmed === selectedOption.label;
  const searchTerm = isSelectedText ? "" : trimmed;
  const showSuggestions = !disabled && open && searchTerm.length >= 3;

  const filteredOptions = useMemo(() => {
    if (searchTerm.length < 3) return [];
    const needle = normalizeSearchText(searchTerm);
    return options.filter((opt) =>
      normalizeSearchText(
        `${opt.label} ${opt.sublabel || ""} ${opt.searchExtra || ""}`,
      ).includes(needle),
    );
  }, [options, searchTerm]);

  return (
    <div className="relative block" ref={containerRef}>
      <span className="text-xs font-bold uppercase tracking-[0.12em] text-slate2">
        {label}
      </span>
      <div className="relative mt-2">
        <Search
          size={15}
          className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate2"
        />
        <input
          type="text"
          value={query}
          disabled={disabled}
          placeholder={placeholder}
          onFocus={() => {
            if (!disabled) setOpen(true);
          }}
          onChange={(e) => {
            const nextVal = e.target.value;
            setQuery(nextVal);
            setOpen(true);
            if (!nextVal.trim() && valueId) {
              onSelect("");
            }
          }}
          className="w-full rounded-xl border border-line bg-white py-2.5 pl-9 pr-9 text-sm font-bold text-navy outline-none focus:border-navy focus:ring-2 focus:ring-lime disabled:cursor-not-allowed disabled:opacity-60"
        />
        {!disabled && (query || valueId) && (
          <button
            type="button"
            aria-label={`Hapus pilihan ${label}`}
            onClick={() => {
              setQuery("");
              setOpen(false);
              onSelect("");
            }}
            className="absolute right-2.5 top-1/2 grid h-6 w-6 -translate-y-1/2 place-items-center rounded-full text-slate2 hover:bg-paper hover:text-navy"
          >
            <X size={14} />
          </button>
        )}
      </div>

      {!disabled && open && searchTerm.length > 0 && searchTerm.length < 3 && (
        <div className="absolute z-30 mt-1.5 w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-xs text-slate2 shadow-lg">
          Ketik minimal 3 huruf untuk memunculkan sugesti...
        </div>
      )}

      {showSuggestions && (
        <ul className="absolute z-30 mt-1.5 max-h-56 w-full overflow-y-auto rounded-xl border border-line bg-white p-1.5 shadow-xl">
          {filteredOptions.length > 0 ? (
            filteredOptions.map((opt) => (
              <li key={opt.id}>
                <button
                  type="button"
                  onClick={() => {
                    onSelect(opt.id);
                    setQuery(opt.label);
                    setOpen(false);
                  }}
                  className={`flex w-full flex-col rounded-lg px-3 py-2 text-left transition-colors ${
                    opt.id === valueId
                      ? "bg-lime/40 text-navy"
                      : "hover:bg-paper text-navy"
                  }`}
                >
                  <span className="text-sm font-bold">{opt.label}</span>
                  {opt.sublabel && (
                    <span className="text-[11px] text-slate2">{opt.sublabel}</span>
                  )}
                </button>
              </li>
            ))
          ) : (
            <li className="px-3 py-2 text-xs text-slate2">{emptyMatchText}</li>
          )}
        </ul>
      )}
    </div>
  );
}

export function CampusesMajorsSection({
  campuses,
  majors,
  reminders,
  onToggleReminder,
  compareCampusIds,
  onToggleCompareCampus,
  compareMajorIds,
  onToggleCompareMajor,
  loading = false,
  error = "",
}) {
  const [tab, setTab] = useState("kampus");
  const [query, setQuery] = useState("");
  const [limitNotice, setLimitNotice] = useState("");

  const filteredCampuses = useMemo(
    () =>
      campuses.filter((c) =>
        `${c.name} ${c.city} ${c.type}`.toLowerCase().includes(query.toLowerCase()),
      ),
    [campuses, query],
  );

  const filteredMajors = useMemo(
    () =>
      majors.filter((m) =>
        `${m.name} ${m.faculty} ${m.university} ${m.language}`
          .toLowerCase()
          .includes(query.toLowerCase()),
      ),
    [majors, query],
  );

  const handleCompareCampus = (id) => {
    const res = onToggleCompareCampus(id);
    if (res && !res.ok) setLimitNotice(res.message);
    else setLimitNotice("");
  };

  const handleCompareMajor = (id) => {
    const res = onToggleCompareMajor(id);
    if (res && !res.ok) setLimitNotice(res.message);
    else setLimitNotice("");
  };

  if (loading) {
    return <div className="rounded-3xl border border-line bg-white p-8 text-sm text-slate2">Memuat data kampus dan jurusan...</div>;
  }

  if (error) {
    return <div className="rounded-3xl border border-orange/30 bg-white p-8 text-sm text-orange">{error}</div>;
  }

  return (
    <div className="space-y-6">
      <section className="rounded-3xl bg-mint p-6 sm:p-7">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setTab("kampus")}
              className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-bold transition-colors ${
                tab === "kampus" ? "bg-navy text-lime" : "bg-white text-navy hover:bg-lime"
              }`}
            >
              <Building2 size={15} /> Daftar Kampus ({filteredCampuses.length})
            </button>
            <button
              type="button"
              onClick={() => setTab("jurusan")}
              className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-bold transition-colors ${
                tab === "jurusan" ? "bg-navy text-lime" : "bg-white text-navy hover:bg-lime"
              }`}
            >
              <BookOpen size={15} /> Daftar Jurusan ({filteredMajors.length})
            </button>
          </div>

          <label className="relative block w-full md:w-80">
            <Search
              size={16}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate2"
            />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={tab === "kampus" ? "Cari kampus atau kota..." : "Cari jurusan, fakultas, kampus..."}
              className="w-full rounded-xl border border-line bg-white py-3 pl-10 pr-3 text-sm text-navy outline-none focus:border-navy focus:ring-2 focus:ring-lime"
            />
          </label>
        </div>

        {limitNotice && (
          <p className="mt-4 rounded-xl bg-orange/15 px-4 py-2.5 text-xs font-bold text-orange">
            {limitNotice}
          </p>
        )}
      </section>

      {tab === "kampus" ? (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filteredCampuses.map((campus) => {
            const isReminded = reminders.includes(campus.id);
            const isCompared = compareCampusIds.includes(campus.id);
            return (
              <article
                key={campus.id}
                className="flex flex-col justify-between rounded-3xl border border-line bg-white p-5"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl border border-line bg-paper p-1.5">
                        <img src={campus.logo} alt={campus.name} className="max-h-full max-w-full object-contain" />
                      </div>
                      <div>
                        <h3 className="font-display text-base font-bold text-navy">{campus.name}</h3>
                        <p className="text-xs text-slate2">{campus.city} · {campus.type}</p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-2 rounded-2xl bg-paper p-3 text-xs">
                    <div>
                      <p className="text-slate2">Ranking Türkiye</p>
                      <p className="mt-0.5 font-bold text-navy">{campus.turkeyRank}</p>
                    </div>
                    <div>
                      <p className="text-slate2">Biaya Hidup / bln</p>
                      <p className="mt-0.5 font-bold text-navy">
                        {campus.livingCostLabel ||
                          (campus.livingCostMonthly > 0
                            ? `Rp ${campus.livingCostMonthly.toLocaleString("id-ID")}`
                            : "Belum tersedia")}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-line pt-4">
                  <button
                    type="button"
                    onClick={() => handleCompareCampus(campus.id)}
                    className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-bold ${
                      isCompared ? "bg-navy text-lime" : "border border-line text-navy hover:border-navy"
                    }`}
                  >
                    {isCompared ? <Check size={13} /> : <Columns3 size={13} />}
                    {isCompared ? "Dibandingkan" : "Bandingkan"}
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleReminder(campus.id)}
                    className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-bold ${
                      isReminded ? "bg-lime text-navy" : "border border-line text-navy hover:border-navy"
                    }`}
                  >
                    <BellRing size={13} />
                    {isReminded ? "Diingatkan" : "Reminder"}
                  </button>
                  <Link
                    to={`/universitas/${campus.slug}`}
                    className="ml-auto inline-flex items-center gap-1 text-xs font-bold text-navy hover:underline"
                  >
                    Profil <ArrowUpRight size={13} />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="overflow-x-auto rounded-3xl border border-line bg-white">
          <table className="w-full min-w-[820px] text-left">
            <thead className="bg-mint">
              <tr className="text-xs font-bold uppercase tracking-[0.12em] text-slate2">
                <th className="px-5 py-4">Jurusan</th>
                <th className="px-5 py-4">Fakultas</th>
                <th className="px-5 py-4">Universitas</th>
                <th className="px-5 py-4">Bahasa</th>
                <th className="px-5 py-4">Biaya / Tahun</th>
                <th className="px-5 py-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line text-sm">
              {filteredMajors.map((major) => {
                const isCompared = compareMajorIds.includes(major.id);
                return (
                  <tr key={major.id} className="hover:bg-paper">
                    <td className="px-5 py-4">
                      <p className="font-bold text-navy">{major.name}</p>
                      <span className="mt-1 inline-flex rounded-full bg-paper px-2 py-0.5 text-[11px] font-bold text-slate2">
                        {major.level}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-slate2">{major.faculty}</td>
                    <td className="px-5 py-4 font-bold text-navy">{major.university}</td>
                    <td className="px-5 py-4 text-slate2">{major.language}</td>
                    <td className="px-5 py-4 font-bold text-navy">{major.tuition}</td>
                    <td className="px-5 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => handleCompareMajor(major.id)}
                        className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-bold ${
                          isCompared ? "bg-navy text-lime" : "border border-line text-navy hover:border-navy"
                        }`}
                      >
                        {isCompared ? <Check size={13} /> : <Plus size={13} />}
                        {isCompared ? "Dipilih" : "Bandingkan"}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function AutoGrowTextarea({ value, onChange, placeholder, maxLength }) {
  const handleInput = (e) => {
    e.target.style.height = "auto";
    e.target.style.height = `${e.target.scrollHeight}px`;
  };

  return (
    <textarea
      rows={1}
      value={value}
      maxLength={maxLength}
      onChange={(e) => {
        handleInput(e);
        onChange(e);
      }}
      placeholder={placeholder}
      className="mt-2 w-full resize-none overflow-hidden rounded-xl border border-white/20 bg-white/10 px-3.5 py-2.5 text-sm font-medium leading-relaxed text-paper placeholder:text-zinc-400 outline-none focus:border-lime"
    />
  );
}

export function ComparisonSection({
  campuses,
  majors,
  compareCampusIds,
  compareMajorIds,
  onUpdateCompareSlot,
}) {
  const MAX_AI_INPUT = 120;
  const [priority, setPriority] = useState("");
  const [cityPref, setCityPref] = useState("");
  const [careerGoal, setCareerGoal] = useState("");
  const [aiError, setAiError] = useState("");
  const [aiResult, setAiResult] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const selectedCampuses = compareCampusIds
    .map((id) => campuses.find((c) => c.id === id))
    .filter(Boolean);
  const selectedMajors = compareMajorIds
    .map((id) => majors.find((m) => m.id === id))
    .filter(Boolean);

  const handleCampusSlotChange = (slotIndex, campusId) => {
    if (!campusId) {
      onUpdateCompareSlot(slotIndex, "", "");
      return;
    }
    const firstMajor = majors.find((m) => m.campusId === campusId);
    onUpdateCompareSlot(slotIndex, campusId, firstMajor ? firstMajor.id : "");
  };

  const handleMajorSlotChange = (slotIndex, majorId) => {
    const campusId = compareCampusIds[slotIndex] || "";
    onUpdateCompareSlot(slotIndex, campusId, majorId);
  };

  const runAiAnalysis = async (e) => {
    e.preventDefault();
    const cleanPriority = priority.trim().slice(0, MAX_AI_INPUT);
    const cleanCityPref = cityPref.trim().slice(0, MAX_AI_INPUT);
    const cleanCareerGoal = careerGoal.trim().slice(0, MAX_AI_INPUT);

    if (!cleanPriority || !cleanCityPref || !cleanCareerGoal) {
      setAiError("Mohon isi ketiga kolom kuesioner (maksimal 120 karakter per kolom) sebelum menganalisa.");
      return;
    }

    const pairs = [0, 1, 2]
      .map((slotIndex) => {
        const campus = campuses.find((c) => c.id === compareCampusIds[slotIndex]);
        const major = majors.find((m) => m.id === compareMajorIds[slotIndex]);
        if (!campus || !major) return null;
        return {
          slot: slotIndex + 1,
          campusName: campus.name,
          city: campus.city,
          type: campus.type,
          turkeyRank: campus.turkeyRank,
          worldRank: campus.worldRank,
          livingCostMonthly: campus.livingCostMonthly,
          majorName: major.name,
          faculty: major.faculty,
          language: major.language,
          tuition: major.tuition,
        };
      })
      .filter(Boolean);

    if (pairs.length === 0) {
      setAiError("Pilih minimal 1 pasangan kampus dan jurusan di atas sebelum menganalisa.");
      return;
    }

    setAiError("");
    setIsAnalyzing(true);

    try {
      const apiBase = (process.env.REACT_APP_API_URL || "").replace(/\/$/, "");
      const response = await fetch(`${apiBase}/api/portal-compare-analyze`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pairs,
          questionnaire: {
            priority: cleanPriority,
            cityPref: cleanCityPref,
            careerGoal: cleanCareerGoal,
          },
        }),
      });

      const contentType = response.headers.get("content-type") || "";
      if (!contentType.includes("application/json")) {
        throw new Error(
          `Endpoint /api/portal-compare-analyze tidak mengembalikan JSON (status ${response.status}). Pastikan dev server frontend sudah di-restart.`,
        );
      }

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Gagal mendapatkan analisa dari layanan AI.");
      }

      setAiResult(data);
    } catch (err) {
      setAiError(
        err instanceof Error
          ? err.message
          : "Terjadi kesalahan saat menghubungi layanan AI.",
      );
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleDownloadReport = () => {
    const cleanText = (val) =>
      String(val || "")
        .replace(/₺/g, "TRY ")
        .replace(/[–—]/g, "-")
        .replace(/·/g, "|")
        .replace(/ı/g, "i")
        .replace(/İ/g, "I")
        .replace(/ş/g, "s")
        .replace(/Ş/g, "S")
        .replace(/ğ/g, "g")
        .replace(/Ğ/g, "G");

    const doc = new jsPDF({ unit: "pt", format: "a4" });
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const margin = 40;
    const contentWidth = pageWidth - margin * 2;
    let y = 40;

    const ensureSpace = (heightNeeded = 40) => {
      if (y + heightNeeded > pageHeight - 50) {
        doc.addPage();
        y = 44;
      }
    };

    const drawSectionTitle = (num, title) => {
      ensureSpace(44);
      y += 10;
      doc.setFillColor(205, 245, 0);
      doc.roundedRect(margin, y - 11, 18, 18, 4, 4, "F");
      doc.setFont("helvetica", "bold");
      doc.setFontSize(9.5);
      doc.setTextColor(11, 13, 26);
      doc.text(String(num), margin + 9, y + 1.5, { align: "center" });

      doc.setFont("helvetica", "bold");
      doc.setFontSize(12);
      doc.setTextColor(11, 13, 26);
      doc.text(cleanText(title), margin + 26, y + 2);
      y += 14;
    };

    const drawTable = (headers, rows, colWidths) => {
      const padX = 8;
      const padY = 7;
      const lineH = 12;

      const drawHeader = () => {
        ensureSpace(32);
        let maxHeaderLines = 1;
        const headerWrapped = headers.map((h, i) => {
          const lines = doc.splitTextToSize(cleanText(h), colWidths[i] - padX * 2);
          if (lines.length > maxHeaderLines) maxHeaderLines = lines.length;
          return lines;
        });
        const headerH = maxHeaderLines * lineH + padY * 2;
        doc.setFillColor(11, 13, 26);
        doc.rect(margin, y, contentWidth, headerH, "F");
        doc.setFont("helvetica", "bold");
        doc.setFontSize(8.5);
        doc.setTextColor(205, 245, 0);

        let x = margin;
        headerWrapped.forEach((lines, i) => {
          lines.forEach((line, li) => {
            doc.text(line, x + padX, y + padY + 8 + li * lineH);
          });
          x += colWidths[i];
        });
        y += headerH;
      };

      drawHeader();

      rows.forEach((row, rIdx) => {
        const isHighlight = Boolean(row.highlight);
        const cells = Array.isArray(row) ? row : row.cells;
        let maxLines = 1;
        doc.setFont("helvetica", isHighlight ? "bold" : "normal");
        doc.setFontSize(8.5);

        const wrappedCells = cells.map((cell, ci) => {
          const lines = doc.splitTextToSize(cleanText(cell), colWidths[ci] - padX * 2);
          if (lines.length > maxLines) maxLines = lines.length;
          return lines;
        });

        const rowH = maxLines * lineH + padY * 2;
        if (y + rowH > pageHeight - 50) {
          doc.addPage();
          y = 44;
          drawHeader();
        }

        if (isHighlight) {
          doc.setFillColor(247, 254, 231);
        } else if (rIdx % 2 === 1) {
          doc.setFillColor(246, 246, 240);
        } else {
          doc.setFillColor(255, 255, 255);
        }
        doc.rect(margin, y, contentWidth, rowH, "F");
        doc.setDrawColor(226, 232, 240);
        doc.rect(margin, y, contentWidth, rowH, "S");

        let x = margin;
        wrappedCells.forEach((lines, ci) => {
          doc.setFont("helvetica", ci === 0 || isHighlight ? "bold" : "normal");
          doc.setTextColor(ci === 0 || isHighlight ? 11 : 51, ci === 0 || isHighlight ? 13 : 65, ci === 0 || isHighlight ? 26 : 85);
          lines.forEach((line, li) => {
            doc.text(line, x + padX, y + padY + 8 + li * lineH);
          });
          if (ci > 0) {
            doc.setDrawColor(226, 232, 240);
            doc.line(x, y, x, y + rowH);
          }
          x += colWidths[ci];
        });
        y += rowH;
      });
      y += 14;
    };

    // Header Banner
    doc.setFillColor(11, 13, 26);
    doc.roundedRect(margin, y, contentWidth, 66, 10, 10, "F");
    doc.setFillColor(205, 245, 0);
    doc.rect(margin, y + 14, 5, 38, "F");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(15);
    doc.setTextColor(205, 245, 0);
    doc.text("TurkiUp", margin + 18, y + 28);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(255, 255, 255);
    doc.text("Laporan Perbandingan Kampus, Jurusan & Analisa AI", margin + 18, y + 47);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.5);
    doc.setTextColor(203, 213, 225);
    doc.text(
      `Dicetak: ${new Date().toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" })}`,
      pageWidth - margin - 16,
      y + 28,
      { align: "right" },
    );
    doc.text("turkiup.id", pageWidth - margin - 16, y + 47, { align: "right" });
    y += 86;

    // 1. Pasangan Kampus & Jurusan
    drawSectionTitle(1, "Pasangan Kampus & Jurusan yang Dipilih");
    const slotRows = [0, 1, 2].map((idx) => {
      const campus = campuses.find((c) => c.id === compareCampusIds[idx]);
      const major = majors.find((m) => m.id === compareMajorIds[idx]);
      return [
        `Pilihan ${idx + 1}`,
        campus ? campus.name : "-",
        campus ? `${campus.city} (${campus.type})` : "-",
        major ? major.name : "-",
        major ? major.tuition : "-",
      ];
    });
    drawTable(
      ["Slot", "Universitas", "Lokasi & Tipe", "Jurusan", "Biaya Kuliah"],
      slotRows,
      [58, 150, 95, 127, 85],
    );

    // 2. Perbandingan Kampus & Biaya Hidup
    drawSectionTitle(2, "Perbandingan Kampus & Estimasi Biaya Hidup");
    if (selectedCampuses.length === 0) {
      doc.setFont("helvetica", "normal");
      doc.setFontSize(9.5);
      doc.setTextColor(100, 116, 139);
      doc.text("Belum ada kampus yang dipilih.", margin, y);
      y += 18;
    } else {
      const aspectWidth = 125;
      const colW = (contentWidth - aspectWidth) / selectedCampuses.length;
      const campusWidths = [aspectWidth, ...selectedCampuses.map(() => colW)];
      const campusHeaders = ["Aspek", ...selectedCampuses.map((c) => c.name)];
      const campusRows = [
        ["Kota & Tipe", ...selectedCampuses.map((c) => `${c.city} (${c.type})`)],
        ["Ranking Turkiye", ...selectedCampuses.map((c) => c.turkeyRank)],
        ["Ranking Dunia", ...selectedCampuses.map((c) => c.worldRank)],
        ["Apartemen / bln", ...selectedCampuses.map((c) => c.livingBreakdown?.apartemen || "-")],
        ["Asrama / bln", ...selectedCampuses.map((c) => c.livingBreakdown?.asrama || "-")],
        ["Makan / bln", ...selectedCampuses.map((c) => c.livingBreakdown?.makan || "-")],
        ["Transport / bln", ...selectedCampuses.map((c) => c.livingBreakdown?.transport || "-")],
        {
          highlight: true,
          cells: [
            "Total Biaya Hidup / bln",
            ...selectedCampuses.map(
              (c) =>
                c.livingCostLabel ||
                (c.livingCostMonthly > 0
                  ? `Rp ${c.livingCostMonthly.toLocaleString("id-ID")}`
                  : "Belum tersedia")
            ),
          ],
        },
      ];
      drawTable(campusHeaders, campusRows, campusWidths);
    }

    // 3. Kuesioner & Hasil Analisa AI
    drawSectionTitle(3, "Kuesioner & Hasil Analisa AI");
    const qRows = [
      ["Prioritas Utama", priority.trim() || "-"],
      ["Preferensi Lingkungan Kota", cityPref.trim() || "-"],
      ["Fokus Karir", careerGoal.trim() || "-"],
    ];
    drawTable(["Kriteria Kuesioner", "Jawaban Anda"], qRows, [155, contentWidth - 155]);

    const aiHeadline = aiResult
      ? aiResult.headline
      : "Analisa AI belum dijalankan sebelum mengunduh laporan.";
    const aiPoints = aiResult ? aiResult.reasons : [];

    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    const headlineLines = doc.splitTextToSize(cleanText(aiHeadline), contentWidth - 32);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    const reasonBlocks = aiPoints.map((r, i) =>
      doc.splitTextToSize(cleanText(`${i + 1}. ${r}`), contentWidth - 32),
    );
    const boxHeight =
      28 +
      headlineLines.length * 14 +
      reasonBlocks.reduce((acc, lines) => acc + lines.length * 13 + 6, 0) +
      10;

    ensureSpace(boxHeight + 10);
    doc.setFillColor(247, 254, 231);
    doc.setDrawColor(205, 245, 0);
    doc.roundedRect(margin, y, contentWidth, boxHeight, 8, 8, "FD");
    doc.setFillColor(11, 13, 26);
    doc.rect(margin, y, 5, boxHeight, "F");

    let boxY = y + 20;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10.5);
    doc.setTextColor(11, 13, 26);
    headlineLines.forEach((line) => {
      doc.text(line, margin + 16, boxY);
      boxY += 14;
    });

    boxY += 4;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(51, 65, 85);
    reasonBlocks.forEach((lines) => {
      lines.forEach((line) => {
        doc.text(line, margin + 16, boxY);
        boxY += 13;
      });
      boxY += 5;
    });

    // Page footers
    const totalPages = doc.getNumberOfPages();
    for (let p = 1; p <= totalPages; p += 1) {
      doc.setPage(p);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(8);
      doc.setTextColor(148, 163, 184);
      doc.text(
        `TurkiUp Portal Siswa | Halaman ${p} dari ${totalPages}`,
        pageWidth / 2,
        pageHeight - 24,
        { align: "center" },
      );
    }

    doc.save("perbandingan-kampus-analisa-ai-turkiup.pdf");
  };

  return (
    <div className="space-y-6">
      {/* Selector Panel */}
      <section className="rounded-3xl border border-line bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-bold">Pilih Maksimal 3 Kampus &amp; 3 Jurusan</h2>
            <p className="text-xs text-slate2">Pilih pasangan Kampus dan Jurusan untuk setiap slot perbandingan.</p>
          </div>
          <div className="flex gap-2">
            <span className="rounded-full bg-mint px-3 py-1 text-xs font-bold text-navy">
              Kampus: {selectedCampuses.length}/3
            </span>
            <span className="rounded-full bg-lime px-3 py-1 text-xs font-bold text-navy">
              Jurusan: {selectedMajors.length}/3
            </span>
          </div>
        </div>

        <div className="mt-5 space-y-3">
          {[0, 1, 2].map((slotIndex) => {
            const campusId = compareCampusIds[slotIndex] || "";
            const majorId = compareMajorIds[slotIndex] || "";
            const campusMajors = majors.filter((m) => m.campusId === campusId);
            const campusOptions = campuses.map((c) => ({
              id: c.id,
              label: c.name,
              sublabel: `${c.city} · ${c.type}`,
              searchExtra: c.slug || "",
            }));
            const majorOptions = campusMajors.map((m) => ({
              id: m.id,
              label: m.name,
              sublabel: `${m.level} · ${m.language} · ${m.tuition}`,
            }));

            return (
              <div
                key={slotIndex}
                className="grid gap-4 rounded-2xl border border-line bg-paper p-4 md:grid-cols-2"
              >
                <CompareAutocompleteInput
                  label={`Kampus ${slotIndex + 1}`}
                  placeholder={`Ketik min. 3 huruf nama Kampus ${slotIndex + 1}...`}
                  valueId={campusId}
                  options={campusOptions}
                  onSelect={(nextCampusId) => handleCampusSlotChange(slotIndex, nextCampusId)}
                  emptyMatchText="Kampus tidak ditemukan."
                />

                <CompareAutocompleteInput
                  label="Jurusan"
                  placeholder={
                    campusId
                      ? "Ketik min. 3 huruf nama jurusan..."
                      : "Pilih kampus terlebih dahulu"
                  }
                  valueId={majorId}
                  options={majorOptions}
                  disabled={!campusId}
                  onSelect={(nextMajorId) => handleMajorSlotChange(slotIndex, nextMajorId)}
                  emptyMatchText="Jurusan tidak ditemukan di kampus ini."
                />
              </div>
            );
          })}
        </div>
      </section>

      {/* Campus & Living Cost Comparison */}
      <section className="rounded-3xl border border-line bg-white p-6">
        <h3 className="font-display text-lg font-bold">Perbandingan Kampus & Biaya Hidup</h3>
        {selectedCampuses.length === 0 ? (
          <p className="mt-3 text-sm text-slate2">Pilih minimal 1 kampus di atas untuk melihat perbandingan.</p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="border-b border-line text-xs uppercase tracking-[0.1em] text-slate2">
                  <th className="py-3 pr-4">Aspek</th>
                  {selectedCampuses.map((c) => (
                    <th key={c.id} className="px-4 py-3 font-display text-sm font-bold text-navy">
                      {c.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                <tr>
                  <td className="py-3 pr-4 font-bold text-slate2">Kota & Tipe</td>
                  {selectedCampuses.map((c) => (
                    <td key={c.id} className="px-4 py-3">{c.city} · {c.type}</td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 pr-4 font-bold text-slate2">Ranking Türkiye / Dunia</td>
                  {selectedCampuses.map((c) => (
                    <td key={c.id} className="px-4 py-3 font-bold text-navy">{c.turkeyRank} / {c.worldRank}</td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 pr-4 font-bold text-slate2">Apartemen / bulan</td>
                  {selectedCampuses.map((c) => (
                    <td key={c.id} className="px-4 py-3">{c.livingBreakdown?.apartemen || "-"}</td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 pr-4 font-bold text-slate2">Asrama / bulan</td>
                  {selectedCampuses.map((c) => (
                    <td key={c.id} className="px-4 py-3">{c.livingBreakdown?.asrama || "-"}</td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 pr-4 font-bold text-slate2">Makan & Transport</td>
                  {selectedCampuses.map((c) => (
                    <td key={c.id} className="px-4 py-3">
                      {c.livingBreakdown?.makan || "-"} + {c.livingBreakdown?.transport || "-"}
                    </td>
                  ))}
                </tr>
                <tr className="bg-mint/50">
                  <td className="py-3 pr-4 font-bold text-navy">Estimasi Biaya Hidup / bln</td>
                  {selectedCampuses.map((c) => (
                    <td key={c.id} className="px-4 py-3 font-display font-bold text-navy">
                      {c.livingCostLabel ||
                        (c.livingCostMonthly > 0
                          ? `Rp ${c.livingCostMonthly.toLocaleString("id-ID")}`
                          : "Belum tersedia")}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Major Tuition Comparison */}
      <section className="rounded-3xl border border-line bg-white p-6">
        <h3 className="font-display text-lg font-bold">Perbandingan Biaya Jurusan</h3>
        {selectedMajors.length === 0 ? (
          <p className="mt-3 text-sm text-slate2">Pilih minimal 1 jurusan di atas untuk membandingkan biaya kuliah.</p>
        ) : (
          <div className="mt-4 grid gap-4 md:grid-cols-3">
            {selectedMajors.map((m) => (
              <div key={m.id} className="rounded-2xl border border-line bg-paper p-4">
                <span className="rounded-full bg-lime px-2.5 py-0.5 text-[11px] font-bold text-navy">
                  {m.language}
                </span>
                <h4 className="mt-3 font-display text-base font-bold text-navy">{m.name}</h4>
                <p className="mt-1 text-xs text-slate2">{m.faculty}</p>
                <p className="mt-2 text-xs font-bold text-navy">{m.university}</p>
                <div className="mt-4 border-t border-line pt-3">
                  <p className="text-[11px] text-slate2">Biaya Kuliah ({m.year})</p>
                  <p className="mt-0.5 font-display text-lg font-bold text-orange">{m.tuition}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* AI Questionnaire Analysis */}
      <section className="rounded-3xl bg-navy p-6 text-paper sm:p-8">
        <div className="flex items-center gap-2.5">
          <Sparkles size={20} className="text-lime" />
          <h3 className="font-display text-xl font-bold">
            Analisa AI: Kenapa Memilih Jurusan & Kampus Ini?
          </h3>
        </div>
        <p className="mt-2 text-sm text-zinc-300">
          Isi kuesioner singkat di bawah untuk mendapatkan analisa AI berdasarkan pilihan kampus dan jurusanmu.
        </p>

        <form onSubmit={runAiAnalysis} className="mt-5 grid gap-4">
          <label className="block">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-zinc-300">Prioritas Utama</span>
              <span className="text-[11px] text-zinc-400">{priority.length}/{MAX_AI_INPUT}</span>
            </div>
            <AutoGrowTextarea
              value={priority}
              maxLength={MAX_AI_INPUT}
              onChange={(e) => setPriority(e.target.value)}
              placeholder="Contoh: Biaya terjangkau & pengantar Inggris"
            />
          </label>

          <label className="block">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-zinc-300">Preferensi Lingkungan Kota</span>
              <span className="text-[11px] text-zinc-400">{cityPref.length}/{MAX_AI_INPUT}</span>
            </div>
            <AutoGrowTextarea
              value={cityPref}
              maxLength={MAX_AI_INPUT}
              onChange={(e) => setCityPref(e.target.value)}
              placeholder="Contoh: Kota pelajar tenang & biaya hidup hemat"
            />
          </label>

          <label className="block">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-zinc-300">Fokus Karir</span>
              <span className="text-[11px] text-zinc-400">{careerGoal.length}/{MAX_AI_INPUT}</span>
            </div>
            <AutoGrowTextarea
              value={careerGoal}
              maxLength={MAX_AI_INPUT}
              onChange={(e) => setCareerGoal(e.target.value)}
              placeholder="Contoh: Software engineer & riset global"
            />
          </label>

          {aiError && (
            <p className="rounded-xl bg-orange/20 px-4 py-2.5 text-xs font-bold text-lime">
              {aiError}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="submit"
              disabled={isAnalyzing}
              className="inline-flex items-center gap-2 rounded-full bg-lime px-6 py-3 text-xs font-bold text-navy transition-transform hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Sparkles size={15} /> {isAnalyzing ? "Menganalisa dengan AI..." : "Analisa Pilihan dengan AI"}
            </button>
            <button
              type="button"
              onClick={handleDownloadReport}
              className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-5 py-3 text-xs font-bold text-paper transition-colors hover:bg-white/20"
            >
              <Download size={15} /> Download Hasil &amp; Perbandingan
            </button>
          </div>
        </form>

        {aiResult && (
          <div className="mt-6 rounded-2xl border border-lime/30 bg-white/10 p-5">
            <p className="font-display text-lg font-bold text-lime">{aiResult.headline}</p>
            <ul className="mt-3 space-y-2 text-sm text-zinc-200">
              {aiResult.reasons.map((reason, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <Check size={16} className="mt-0.5 shrink-0 text-lime" />
                  <span>{reason}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>
    </div>
  );
}

export function ReminderSection({
  campuses,
  reminders,
  onToggleReminder,
  loading = false,
  error = "",
}) {
  const [notice, setNotice] = useState("");
  const activeCampuses = campuses.filter((c) => reminders.includes(c.id));
  const availableCampuses = campuses.filter((c) => !reminders.includes(c.id));

  const handleAdd = async (id) => {
    const res = await onToggleReminder(id);
    if (res && !res.ok) setNotice(res.message);
    else setNotice("");
  };

  if (loading) {
    return (
      <div className="rounded-3xl border border-line bg-white p-8 text-sm text-slate2">
        Memuat daftar reminder universitas...
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-3xl border border-orange/30 bg-white p-8 text-sm text-orange">
        {error}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <section className="rounded-3xl bg-navy p-6 text-paper sm:p-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-lime">Pengingat WhatsApp</p>
            <h2 className="mt-1 font-display text-2xl font-bold">
              Reminder Universitas ({reminders.length}/5 Slot)
            </h2>
            <p className="mt-1 text-sm text-zinc-300">
              Kamu dapat memantau maksimal 5 universitas untuk menerima notifikasi H-14, H-7, dan H-3 sebelum tutup.
            </p>
          </div>
          <span className="w-fit rounded-full bg-lime px-4 py-2 text-xs font-bold text-navy">
            {5 - reminders.length} slot tersisa
          </span>
        </div>
        {notice && (
          <p className="mt-4 rounded-xl bg-orange/20 px-4 py-2.5 text-xs font-bold text-lime">
            {notice}
          </p>
        )}
      </section>

      <section className="rounded-3xl border border-line bg-white p-6">
        <h3 className="font-display text-lg font-bold">Kampus yang Sedang Diingatkan</h3>
        {activeCampuses.length === 0 ? (
          <p className="mt-3 text-sm text-slate2">Belum ada universitas dalam daftar reminder. Pilih dari daftar di bawah.</p>
        ) : (
          <div className="mt-4 space-y-3">
            {activeCampuses.map((campus) => (
              <div
                key={campus.id}
                className="flex flex-col gap-3 rounded-2xl border border-line bg-paper p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-center gap-3">
                  <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-line bg-white p-1.5">
                    <img src={campus.logo} alt={campus.name} className="max-h-full max-w-full object-contain" />
                  </div>
                  <div>
                    <p className="font-display text-base font-bold text-navy">{campus.name}</p>
                    <p className="text-xs text-slate2">
                      Deadline: {campus.closeDate || "Belum tersedia"} · Status: <strong className="text-orange">{campus.status}</strong>
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleAdd(campus.id)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-4 py-2 text-xs font-bold text-orange hover:border-orange"
                >
                  <Trash2 size={14} /> Hapus Reminder
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="rounded-3xl bg-mint p-6">
        <h3 className="font-display text-lg font-bold">Tambah Kampus ke Reminder</h3>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {availableCampuses.map((campus) => (
            <div key={campus.id} className="flex items-center justify-between gap-3 rounded-2xl bg-white p-4">
              <div className="min-w-0">
                <p className="truncate font-display text-sm font-bold text-navy">{campus.name}</p>
                <p className="text-xs text-slate2">{campus.city}</p>
              </div>
              <button
                type="button"
                onClick={() => handleAdd(campus.id)}
                className="inline-flex shrink-0 items-center gap-1 rounded-full bg-navy px-3 py-1.5 text-xs font-bold text-lime"
              >
                <Plus size={13} /> Tambah
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export function OrderServiceSection({ services, loading = false, error = "", onCreateOrder, onGoToHistory }) {
  const [selectedService, setSelectedService] = useState(null);
  const [note, setNote] = useState("");
  const [orderedId, setOrderedId] = useState("");

  const handleConfirmOrder = (e) => {
    e.preventDefault();
    if (!selectedService) return;
    const newId = onCreateOrder(selectedService, note);
    setOrderedId(newId);
    setSelectedService(null);
    setNote("");
  };

  if (loading) {
    return <div className="rounded-3xl border border-line bg-white p-8 text-sm text-slate2">Memuat layanan...</div>;
  }

  if (error) {
    return <div className="rounded-3xl border border-orange/30 bg-white p-8 text-sm text-orange">{error}</div>;
  }

  return (
    <div className="space-y-6">
      {orderedId && (
        <div className="flex flex-col gap-3 rounded-2xl bg-lime p-5 text-navy sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-display text-base font-bold">Order {orderedId} berhasil dibuat!</p>
            <p className="text-xs font-medium">Kamu bisa memantau statusnya di Riwayat Layanan atau konfirmasi via WhatsApp.</p>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onGoToHistory}
              className="rounded-full bg-navy px-4 py-2 text-xs font-bold text-lime"
            >
              Lihat Riwayat
            </button>
            <a
              href={WA_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-bold text-navy"
            >
              <MessageCircle size={14} /> Konfirmasi WA
            </a>
          </div>
        </div>
      )}

      <div className="grid gap-5 md:grid-cols-2">
        {services.map((service) => (
          <article
            key={service.id}
            className="flex flex-col justify-between rounded-3xl border border-line bg-white p-6"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-full bg-mint px-3 py-1 text-xs font-bold text-navy">
                  {service.category}
                </span>
                <span className="text-xs font-bold text-slate2">{service.estimate}</span>
              </div>
              <h3 className="mt-4 font-display text-xl font-bold text-navy">{service.name}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate2">{service.desc}</p>
            </div>
            <div className="mt-6 flex items-center justify-between gap-3 border-t border-line pt-4">
              <div>
                <p className="text-[11px] text-slate2">Biaya Layanan</p>
                <p className="font-display text-lg font-bold text-navy">{service.price}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSelectedService(service);
                  setOrderedId("");
                }}
                className="inline-flex items-center gap-2 rounded-full bg-navy px-5 py-2.5 text-xs font-bold text-lime transition-transform hover:-translate-y-0.5"
              >
                <ShoppingBag size={14} /> Order Layanan
              </button>
            </div>
          </article>
        ))}
      </div>

      {selectedService && (
        <section className="rounded-3xl border-2 border-navy bg-white p-6">
          <h3 className="font-display text-lg font-bold">Konfirmasi Order: {selectedService.name}</h3>
          <p className="mt-1 text-xs text-slate2">Biaya: {selectedService.price} · Estimasi: {selectedService.estimate}</p>
          <form onSubmit={handleConfirmOrder} className="mt-4 space-y-4">
            <label className="block">
              <span className="text-xs font-bold text-slate2">Catatan / Kampus Tujuan (opsional)</span>
              <input
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Contoh: Untuk dokumen Ankara University & METU"
                className="mt-2 w-full rounded-xl border border-line bg-paper px-4 py-3 text-sm text-navy outline-none focus:border-navy focus:ring-2 focus:ring-lime"
              />
            </label>
            <div className="flex flex-wrap gap-3">
              <button
                type="submit"
                className="rounded-full bg-navy px-6 py-2.5 text-xs font-bold text-lime"
              >
                Buat Order Sekarang
              </button>
              <button
                type="button"
                onClick={() => setSelectedService(null)}
                className="rounded-full border border-line px-5 py-2.5 text-xs font-bold text-slate2"
              >
                Batal
              </button>
            </div>
          </form>
        </section>
      )}
    </div>
  );
}

export function ServiceHistorySection({
  history,
  loading = false,
  error = "",
  onGoToOrder,
}) {
  const statusStyles = {
    Selesai: "bg-lime text-navy",
    Lunas: "bg-lime text-navy",
    "Lunas (Konfirmasi WA)": "bg-lime text-navy",
    Diproses: "bg-mint text-navy",
    "Menunggu Pembayaran": "bg-orange/15 text-orange",
    Gagal: "bg-red-100 text-red-700",
    Kedaluwarsa: "bg-red-100 text-red-700",
    Dibatalkan: "bg-slate-100 text-slate2",
  };

  return (
    <section className="rounded-3xl border border-line bg-white p-6 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-lime text-navy">
            <History size={20} />
          </span>
          <div>
            <h2 className="font-display text-xl font-bold">Riwayat Layanan</h2>
            <p className="text-xs text-slate2">Pantau seluruh pemesanan layanan dan status pengerjaannya.</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onGoToOrder}
          className="inline-flex items-center gap-1.5 rounded-full bg-navy px-4 py-2 text-xs font-bold text-lime"
        >
          <Plus size={14} /> Order Baru
        </button>
      </div>

      {loading ? (
        <p className="mt-6 text-sm text-slate2">Memuat riwayat layanan dari database...</p>
      ) : error ? (
        <p className="mt-6 text-sm text-orange">{error}</p>
      ) : history.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-line bg-paper p-6 text-center">
          <p className="font-display text-base font-bold text-navy">
            Belum ada riwayat layanan
          </p>
          <p className="mt-1 text-xs text-slate2">
            Order layanan atau kuota tes yang kamu buat akan tersimpan dan tampil di sini.
          </p>
        </div>
      ) : (
        <div className="mt-6 space-y-3">
          {history.map((item) => (
          <article
            key={item.id}
            className="flex flex-col gap-4 rounded-2xl border border-line bg-paper p-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold text-navy">{item.id}</span>
                <span className="text-xs text-slate2">· {item.date}</span>
                <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-bold text-slate2">
                  {item.category}
                </span>
              </div>
              <h3 className="mt-1.5 font-display text-base font-bold text-navy">{item.serviceName}</h3>
              <p className="mt-1 text-xs text-slate2">{item.note}</p>
            </div>
            <div className="flex flex-wrap items-center gap-3 sm:flex-col sm:items-end">
              <span className={`rounded-full px-3 py-1 text-xs font-bold ${statusStyles[item.status] || "bg-white text-navy"}`}>
                {item.status}
              </span>
              <span className="font-display text-sm font-bold text-navy">{item.price}</span>
              <a
                href={WA_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-bold text-navy hover:underline"
              >
                <MessageCircle size={13} /> Tanya Admin
              </a>
            </div>
          </article>
        ))}
        </div>
      )}
    </section>
  );
}

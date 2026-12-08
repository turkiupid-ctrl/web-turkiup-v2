import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  BellRing,
  BookOpen,
  Building2,
  Check,
  Columns3,
  History,
  MessageCircle,
  Plus,
  Search,
  ShoppingBag,
  Sparkles,
  Trash2,
} from "lucide-react";
import { PORTAL_SERVICES } from "../data/portalMock";
import { WA_URL } from "../../data/content";

export function CampusesMajorsSection({
  campuses,
  majors,
  reminders,
  onToggleReminder,
  compareCampusIds,
  onToggleCompareCampus,
  compareMajorIds,
  onToggleCompareMajor,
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
                      <p className="mt-0.5 font-bold text-navy">₺{campus.livingCostMonthly.toLocaleString("id-ID")}</p>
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
  onToggleCompareCampus,
  compareMajorIds,
  onToggleCompareMajor,
}) {
  const MAX_AI_INPUT = 120;
  const [notice, setNotice] = useState("");
  const [priority, setPriority] = useState("");
  const [cityPref, setCityPref] = useState("");
  const [careerGoal, setCareerGoal] = useState("");
  const [aiError, setAiError] = useState("");
  const [aiResult, setAiResult] = useState(null);

  const selectedCampuses = campuses.filter((c) => compareCampusIds.includes(c.id));
  const selectedMajors = majors.filter((m) => compareMajorIds.includes(m.id));

  const handleSelectCampus = (id) => {
    const res = onToggleCompareCampus(id);
    if (res && !res.ok) setNotice(res.message);
    else setNotice("");
  };

  const handleSelectMajor = (id) => {
    const res = onToggleCompareMajor(id);
    if (res && !res.ok) setNotice(res.message);
    else setNotice("");
  };

  const runAiAnalysis = (e) => {
    e.preventDefault();
    const cleanPriority = priority.trim().slice(0, MAX_AI_INPUT);
    const cleanCityPref = cityPref.trim().slice(0, MAX_AI_INPUT);
    const cleanCareerGoal = careerGoal.trim().slice(0, MAX_AI_INPUT);

    if (!cleanPriority || !cleanCityPref || !cleanCareerGoal) {
      setAiError("Mohon isi ketiga kolom kuesioner (maksimal 120 karakter per kolom) sebelum menganalisa.");
      return;
    }

    setAiError("");
    const isCostFocused = /biaya|hemat|murah|terjangkau|beasiswa/i.test(cleanPriority);
    const bestCampus = isCostFocused
      ? [...selectedCampuses].sort((a, b) => a.livingCostMonthly - b.livingCostMonthly)[0]
      : selectedCampuses[0];
    const bestMajor = isCostFocused
      ? [...selectedMajors].sort((a, b) => a.tuitionNum - b.tuitionNum)[0]
      : selectedMajors[0];

    setAiResult({
      headline: bestCampus && bestMajor
        ? `${bestMajor.name} di ${bestCampus.name} paling selaras dengan profilmu`
        : "Analisa kombinasi pilihanmu selesai",
      reasons: [
        `Prioritas utama "${cleanPriority}" cocok dengan estimasi biaya hidup ${bestCampus ? `₺${bestCampus.livingCostMonthly.toLocaleString("id-ID")}/bulan di ${bestCampus.city}` : "kampus pilihanmu"} serta struktur biaya kuliah ${bestMajor ? bestMajor.tuition : "program yang dipilih"}.`,
        `Preferensi "${cleanCityPref}" mendukung kenyamanan adaptasi selama masa studi dan ketersediaan asrama/apartemen di sekitar kampus.`,
        `Fokus "${cleanCareerGoal}" selaras dengan kekuatan fakultas dan kurikulum pada ${selectedMajors.map((m) => m.name).join(", ") || "jurusan pilihanmu"}.`,
      ],
    });
  };

  return (
    <div className="space-y-6">
      {/* Selector Panel */}
      <section className="rounded-3xl border border-line bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-bold">Pilih Maksimal 3 Kampus & 3 Jurusan</h2>
            <p className="text-xs text-slate2">Klik item di bawah untuk menambah atau menghapus dari tabel perbandingan.</p>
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

        {notice && (
          <p className="mt-4 rounded-xl bg-orange/15 px-4 py-2.5 text-xs font-bold text-orange">
            {notice}
          </p>
        )}

        <div className="mt-5 grid gap-5 lg:grid-cols-2">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.12em] text-slate2">Kampus (maks 3)</p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {campuses.map((c) => {
                const active = compareCampusIds.includes(c.id);
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => handleSelectCampus(c.id)}
                    className={`rounded-full px-3.5 py-2 text-xs font-bold transition-colors ${
                      active ? "bg-navy text-lime" : "border border-line bg-paper text-navy hover:border-navy"
                    }`}
                  >
                    {active ? "✓ " : "+ "}
                    {c.name}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-[0.12em] text-slate2">Jurusan (maks 3)</p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {majors.map((m) => {
                const active = compareMajorIds.includes(m.id);
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => handleSelectMajor(m.id)}
                    className={`rounded-full px-3.5 py-2 text-xs font-bold transition-colors ${
                      active ? "bg-navy text-lime" : "border border-line bg-paper text-navy hover:border-navy"
                    }`}
                  >
                    {active ? "✓ " : "+ "}
                    {m.name}
                  </button>
                );
              })}
            </div>
          </div>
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
                    <td key={c.id} className="px-4 py-3">{c.livingBreakdown.apartemen}</td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 pr-4 font-bold text-slate2">Asrama / bulan</td>
                  {selectedCampuses.map((c) => (
                    <td key={c.id} className="px-4 py-3">{c.livingBreakdown.asrama}</td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 pr-4 font-bold text-slate2">Makan & Transport</td>
                  {selectedCampuses.map((c) => (
                    <td key={c.id} className="px-4 py-3">
                      {c.livingBreakdown.makan} + {c.livingBreakdown.transport}
                    </td>
                  ))}
                </tr>
                <tr className="bg-mint/50">
                  <td className="py-3 pr-4 font-bold text-navy">Estimasi Biaya Hidup / bln</td>
                  {selectedCampuses.map((c) => (
                    <td key={c.id} className="px-4 py-3 font-display font-bold text-navy">
                      ₺{c.livingCostMonthly.toLocaleString("id-ID")}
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
              className="inline-flex items-center gap-2 rounded-full bg-lime px-6 py-3 text-xs font-bold text-navy transition-transform hover:-translate-y-0.5"
            >
              <Sparkles size={15} /> Analisa Pilihan dengan AI
            </button>
            <span className="text-xs text-zinc-400">
              Maksimal {MAX_AI_INPUT} karakter per kolom agar request AI tetap ringkas &amp; aman.
            </span>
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

export function ReminderSection({ campuses, reminders, onToggleReminder }) {
  const [notice, setNotice] = useState("");
  const activeCampuses = campuses.filter((c) => reminders.includes(c.id));
  const availableCampuses = campuses.filter((c) => !reminders.includes(c.id));

  const handleAdd = (id) => {
    const res = onToggleReminder(id);
    if (res && !res.ok) setNotice(res.message);
    else setNotice("");
  };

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
                      Deadline: {campus.closeDate} · Status: <strong className="text-orange">{campus.status}</strong>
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

export function OrderServiceSection({ onCreateOrder, onGoToHistory }) {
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
        {PORTAL_SERVICES.map((service) => (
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

export function ServiceHistorySection({ history, onGoToOrder }) {
  const statusStyles = {
    Selesai: "bg-lime text-navy",
    Diproses: "bg-mint text-navy",
    "Menunggu Pembayaran": "bg-orange/15 text-orange",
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
    </section>
  );
}

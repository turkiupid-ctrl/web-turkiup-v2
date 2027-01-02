import { useEffect, useRef, useState } from "react";
import { Building2, ChevronDown, Search } from "lucide-react";
import { supabase } from "../../lib/supabaseClient";
import {
  UNIVERSITY_TABLE,
  universityToRow,
  rowToUniversity,
} from "../../lib/universityData";

function UniversitiesPage({ search, setSearch, type, setType }) {
  const [universities, setUniversities] = useState([]);
  const [error, setError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingUniversity, setEditingUniversity] = useState(null);
  const [cities, setCities] = useState([]);
  const [citySearch, setCitySearch] = useState("");
  const [citySuggestionsOpen, setCitySuggestionsOpen] = useState(false);
  const [imageFile, setImageFile] = useState(null);
  const [logoFile, setLogoFile] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const saveInProgressRef = useRef(false);
  const [form, setForm] = useState({
    title: "",
    city: "",
    city_id: "",
    type: "Negeri",
    founded: "",
    img: "",
    logo: "",
    description: "",
    website: "",
    instagram: "",
    youtube: "",
    turkey_ranking: "",
    turkey_source: "",
    world_ranking: "",
    world_source: "",
  });
  useEffect(() => {
    if (!error) return undefined;
    const timeout = window.setTimeout(() => setError(""), 3000);
    return () => window.clearTimeout(timeout);
  }, [error]);
  useEffect(() => {
    if (!supabase) return;
    Promise.all([
      supabase.from(UNIVERSITY_TABLE).select("*").order("title"),
      supabase
        .from("cities")
        .select("id, name")
        .eq("is_active", true)
        .order("name"),
      supabase.from("programs").select("university_id"),
    ]).then(([universitiesResult, citiesResult, programsResult]) => {
      if (universitiesResult.error)
        setError(
          `Data universitas tidak dapat dimuat: ${universitiesResult.error.message}`,
        );
      else {
        const programCounts = (programsResult.data || []).reduce((counts, program) => {
          counts[program.university_id] = (counts[program.university_id] || 0) + 1;
          return counts;
        }, {});
        setUniversities(
          (universitiesResult.data || []).map((row) =>
            rowToUniversity({
              ...row,
              programs: programCounts[row.id] || 0,
            }),
          ),
        );
      }
      if (citiesResult.error)
        setError(`Data kota tidak dapat dimuat: ${citiesResult.error.message}`);
      else setCities(citiesResult.data || []);
      if (programsResult.error)
        setError(`Data jurusan tidak dapat dimuat: ${programsResult.error.message}`);
    });
  }, []);
  const openForm = (university = null) => {
    setEditingUniversity(university);
    const initialCity = university?.city || "";
    setCitySearch(initialCity);
    setCitySuggestionsOpen(false);
    setImageFile(null);
    setLogoFile(null);
    setForm({
      title: university?.title || university?.name || "",
      city: initialCity,
      city_id: university?.city_id || "",
      type:
        university?.type?.split(" · ").pop() || university?.type || "Negeri",
      founded: university?.founded || "",
      img: university?.img || university?.image_url || "",
      logo: university?.logo || university?.logo_url || "",
      description: university?.description || "",
      website: university?.website || "",
      instagram: university?.instagram || "",
      youtube: university?.youtube || "",
      turkey_ranking:
        university?.turkey_ranking || university?.turkeyRanking || "",
      turkey_source:
        university?.turkey_source || university?.turkeySource || "",
      world_ranking:
        university?.world_ranking || university?.worldRanking || "",
      world_source: university?.world_source || university?.worldSource || "",
    });
    setModalOpen(true);
  };
  const uploadToR2 = async (file, folder, namePrefix) => {
    if (!file) return "";
    if (file.size > 1024 * 1024) throw new Error("Ukuran gambar maksimal 1 MB");
    if (!file.type.startsWith("image/"))
      throw new Error("File harus berupa gambar");
    const extension = file.name.includes(".")
      ? file.name.slice(file.name.lastIndexOf("."))
      : "";
    const uploadFileName = `${namePrefix}-${form.title.trim()}${extension}`;
    const sessionResult = await supabase.auth.getSession();
    const token = sessionResult.data.session?.access_token;
    if (!token || !process.env.REACT_APP_R2_UPLOAD_URL)
      throw new Error("Endpoint upload R2 belum dikonfigurasi");
    const response = await fetch(process.env.REACT_APP_R2_UPLOAD_URL, {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": file.type,
        "X-File-Name": uploadFileName,
        "X-Upload-Folder": folder,
      },
      body: file,
    });
    const result = await response.json();
    if (!response.ok)
      throw new Error(result.error || "Gagal mengupload file ke R2");
    return result.publicUrl;
  };

  const saveUniversity = async (event) => {
    event.preventDefault();
    if (saveInProgressRef.current) return;
    if (!form.title.trim() || !form.city.trim()) return;
    saveInProgressRef.current = true;
    setIsSaving(true);
    if (!supabase) {
      setError("Supabase belum dikonfigurasi.");
      saveInProgressRef.current = false;
      setIsSaving(false);
      return;
    }
    setError("");
    try {
      const [imageUrl, logoUrl] = await Promise.all([
        uploadToR2(imageFile, "universities/images", "Image"),
        uploadToR2(logoFile, "universities/logos", "Logo"),
      ]);
      const payload = universityToRow({
        ...form,
        img: imageUrl || form.img,
        logo: logoUrl || form.logo,
        city:
          cities.find((city) => String(city.id) === String(form.city_id))
            ?.name || form.city,
        city_id: form.city_id || null,
      });
      const result = editingUniversity?.id
        ? await supabase
            .from(UNIVERSITY_TABLE)
            .update(payload)
            .eq("id", editingUniversity.id)
            .select()
            .single()
        : await supabase
            .from(UNIVERSITY_TABLE)
            .insert(payload)
            .select()
            .single();
      if (result.error) {
        setError(`Universitas tidak dapat disimpan: ${result.error.message}`);
        return;
      }
      const saved = rowToUniversity(result.data);
      setUniversities((items) =>
        editingUniversity?.id
          ? items.map((item) =>
              item.id === editingUniversity.id ? saved : item,
            )
          : [...items, saved],
      );
      setModalOpen(false);
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : "Gagal menyimpan universitas.",
      );
    } finally {
      saveInProgressRef.current = false;
      setIsSaving(false);
    }
  };
  const ITEMS_PER_PAGE = 10;
  const [currentPage, setCurrentPage] = useState(1);

  const filtered = universities.filter(
    (university) =>
      `${university.name} ${university.city}`
        .toLowerCase()
        .includes(search.toLowerCase()) &&
      (type === "Semua" || university.type === type),
  );

  const totalPages = Math.max(1, Math.ceil(filtered.length / ITEMS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * ITEMS_PER_PAGE;
  const paginated = filtered.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, type]);

  return (
    <main
      className="mx-auto max-w-[1440px] px-5 py-8 lg:px-8 lg:py-10"
      data-testid="admin-universities-page"
    >
      {error && (
        <div
          className="fixed inset-x-0 top-5 z-[100] flex justify-center px-5"
          role="alert"
          aria-live="assertive"
        >
          <div className="flex w-full max-w-xl items-center justify-between gap-4 rounded-2xl border border-orange/20 bg-white px-5 py-3.5 text-xs font-bold text-orange shadow-[0_18px_45px_-20px_rgba(11,13,26,0.55)]">
            <span>{error}</span>
            <button
              type="button"
              onClick={() => setError("")}
              className="shrink-0 rounded-full px-2 py-1 text-lg leading-none text-orange/70 transition-colors hover:bg-orange/10 hover:text-orange"
              aria-label="Tutup notifikasi"
            >
              ×
            </button>
          </div>
        </div>
      )}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 rounded-2xl border border-line bg-white px-4 py-2.5 shadow-sm">
          <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate2">
            Jumlah universitas
          </span>
          <span className="grid h-8 min-w-8 place-items-center rounded-full bg-lime px-2 font-display text-sm font-bold text-navy">
            {universities.length}
          </span>
        </div>
        <button
          onClick={() => openForm()}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-navy px-5 py-3 text-[11px] font-bold text-lime transition-transform duration-300 hover:-translate-y-0.5"
          data-testid="admin-add-university"
        >
          <Building2 size={16} /> Tambah universitas
        </button>
      </div>
      {modalOpen && (
        <div
          className="fixed inset-0 z-[60] grid place-items-center bg-navy/70 p-5"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={saveUniversity}
            data-lenis-prevent
            className="customer-modal-scroll max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-[28px] border border-line bg-white p-7 text-navy shadow-[0_25px_70px_-30px_rgba(11,13,26,0.65)] sm:p-9"
          >
            <div className="flex items-start justify-between gap-5">
              <div>
                <p className="font-body text-[11px] font-bold uppercase tracking-[0.18em] text-orange">
                  Database kampus
                </p>
                <h2 className="mt-2 font-display text-[28px] font-bold leading-tight">
                  {editingUniversity
                    ? "Edit universitas"
                    : "Tambah universitas"}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-line bg-white text-xl leading-none text-slate2 transition-colors duration-300 hover:bg-lime hover:text-navy"
                aria-label="Tutup popup"
              >
                ×
              </button>
            </div>
            <div className="mt-8 grid gap-6">
              <section>
                <p className="font-body text-xs font-bold uppercase tracking-[0.16em] text-orange">
                  Informasi utama
                </p>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  <input
                    value={form.title}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        title: event.target.value,
                      }))
                    }
                    placeholder="Nama universitas"
                    className="w-full rounded-xl border border-line bg-[#F8F8F3] px-4 py-3 text-sm outline-none focus:border-navy focus:ring-2 focus:ring-lime"
                    required
                  />
                  <div className="relative">
                    <input
                      required
                      value={citySearch}
                      onFocus={() => setCitySuggestionsOpen(true)}
                      onChange={(event) => {
                        setCitySearch(event.target.value);
                        setCitySuggestionsOpen(true);
                        setForm((current) => ({
                          ...current,
                          city_id: "",
                          city: event.target.value,
                        }));
                      }}
                      placeholder="Ketik nama kota"
                      className="w-full rounded-xl border border-line bg-[#F8F8F3] px-4 py-3 pr-10 text-sm outline-none transition-colors focus:border-navy focus:ring-2 focus:ring-lime"
                    />
                    <ChevronDown
                      size={16}
                      className={`pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-slate2 transition-transform ${citySuggestionsOpen ? "rotate-180" : ""}`}
                    />
                    {citySuggestionsOpen && (
                      <div className="absolute left-0 right-0 top-full z-20 mt-2 max-h-56 overflow-y-auto rounded-2xl border border-line bg-white p-1.5 shadow-xl">
                        {cities
                          .filter((city) =>
                            city.name
                              .toLocaleLowerCase("tr-TR")
                              .includes(citySearch.toLocaleLowerCase("tr-TR")),
                          )
                          .map((city) => (
                            <button
                              type="button"
                              key={city.id}
                              onMouseDown={(event) => event.preventDefault()}
                              onClick={() => {
                                setCitySearch(city.name);
                                setForm((current) => ({
                                  ...current,
                                  city_id: String(city.id),
                                  city: city.name,
                                }));
                                setCitySuggestionsOpen(false);
                              }}
                              className="block w-full rounded-xl px-3 py-2.5 text-left text-sm hover:bg-lime"
                            >
                              {city.name}
                            </button>
                          ))}
                        {!cities.some((city) =>
                          city.name
                            .toLocaleLowerCase("tr-TR")
                            .includes(citySearch.toLocaleLowerCase("tr-TR")),
                        ) && (
                          <p className="px-3 py-2.5 text-xs text-slate2">
                            Kota tidak ditemukan.
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                  {[
                    ["founded", "Tahun berdiri"],
                    ["website", "Website"],
                    ["instagram", "Instagram"],
                    ["youtube", "YouTube"],
                    ["turkey_ranking", "Ranking Türkiye"],
                    ["turkey_source", "Sumber ranking Türkiye"],
                    ["world_ranking", "Ranking dunia"],
                    ["world_source", "Sumber ranking dunia"],
                  ].map(([key, label]) => (
                    <input
                      key={key}
                      value={form[key]}
                      onChange={(event) =>
                        setForm((current) => ({
                          ...current,
                          [key]: event.target.value,
                        }))
                      }
                      placeholder={label}
                      className="w-full rounded-xl border border-line bg-[#F8F8F3] px-4 py-3 text-sm outline-none focus:border-navy focus:ring-2 focus:ring-lime"
                    />
                  ))}
                  <div
                    className="flex w-full rounded-xl border border-line bg-[#F8F8F3] p-1"
                    role="group"
                    aria-label="Tipe universitas"
                  >
                    {["Negeri", "Swasta"].map((option) => (
                      <button
                        type="button"
                        key={option}
                        onClick={() =>
                          setForm((current) => ({ ...current, type: option }))
                        }
                        className={`flex-1 rounded-lg px-4 py-2.5 text-sm font-bold transition-colors ${form.type === option ? "bg-navy text-lime shadow-sm" : "text-slate2 hover:bg-white hover:text-navy"}`}
                        aria-pressed={form.type === option}
                      >
                        {option}
                      </button>
                    ))}
                  </div>
                </div>
              </section>
              <section className="border-t border-line pt-6">
                <p className="font-body text-xs font-bold uppercase tracking-[0.16em] text-orange">
                  Profil dan akademik
                </p>
                <textarea
                  value={form.description}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      description: event.target.value,
                    }))
                  }
                  placeholder="Deskripsi universitas"
                  className="mt-3 min-h-28 w-full rounded-xl border border-line bg-[#F8F8F3] px-4 py-3 text-sm outline-none focus:border-navy focus:ring-2 focus:ring-lime"
                />
                <p className="mt-3 rounded-2xl border-l-4 border-orange bg-orange/10 p-4 font-body text-xs leading-relaxed text-slate2">
                  Data jurusan dan jadwal pendaftaran dikelola dari menu
                  masing-masing.
                </p>
              </section>
              <section className="border-t border-line pt-6">
                <p className="font-body text-xs font-bold uppercase tracking-[0.16em] text-orange">
                  Media universitas
                </p>
                <div className="mt-3 grid gap-4 sm:grid-cols-2">
                  <label className="grid gap-2 text-sm font-bold">
                    Gambar utama
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(event) =>
                        setImageFile(event.target.files?.[0] || null)
                      }
                      className="w-full rounded-xl border border-line bg-[#F8F8F3] px-4 py-3 text-sm outline-none file:mr-3 file:rounded-full file:border-0 file:bg-lime file:px-3 file:py-1.5 file:text-xs file:font-bold focus:border-navy focus:ring-2 focus:ring-lime"
                    />
                    <span className="text-xs font-normal text-slate2">
                      {imageFile?.name ||
                        (form.img ? "Gambar tersimpan" : "Belum ada file")}
                    </span>
                  </label>
                  <label className="grid gap-2 text-sm font-bold">
                    Logo universitas
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(event) =>
                        setLogoFile(event.target.files?.[0] || null)
                      }
                      className="w-full rounded-xl border border-line bg-[#F8F8F3] px-4 py-3 text-sm outline-none file:mr-3 file:rounded-full file:border-0 file:bg-lime file:px-3 file:py-1.5 file:text-xs file:font-bold focus:border-navy focus:ring-2 focus:ring-lime"
                    />
                    <span className="text-xs font-normal text-slate2">
                      {logoFile?.name ||
                        (form.logo ? "Logo tersimpan" : "Belum ada file")}
                    </span>
                  </label>
                </div>
                <p className="mt-3 rounded-2xl border-l-4 border-orange bg-orange/10 p-4 font-body text-xs leading-relaxed text-slate2">
                  Format JPG, PNG, WebP, atau SVG. Ukuran maksimal 1 MB per file.
                </p>
              </section>
            </div>
            <div className="mt-8 flex justify-end gap-2 border-t border-line pt-6">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="group inline-flex items-center gap-2 rounded-full border border-line bg-white px-5 py-2.5 font-body text-xs font-bold text-navy transition-colors duration-300 hover:bg-navy hover:text-lime"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={isSaving}
                className="inline-flex items-center gap-2 rounded-full bg-lime px-6 py-2.5 font-body text-xs font-bold text-navy transition-transform duration-300 hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSaving ? "Menyimpan..." : "Simpan universitas"}
              </button>
            </div>
          </form>
        </div>
      )}
      <section
        className="mt-8 rounded-[24px] border border-line bg-white p-5 sm:p-6"
        data-testid="admin-university-list"
      >
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-2 rounded-full border border-line bg-[#F8F8F3] px-4 py-2.5 md:w-80">
            <Search size={16} className="text-slate2" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Cari universitas..."
              className="min-w-0 flex-1 bg-transparent text-[11px] outline-none placeholder:text-slate2"
              data-testid="admin-university-search"
            />
          </div>
          <div className="flex gap-2">
            {["Semua", "Negeri", "Swasta"].map((option) => (
              <button
                key={option}
                onClick={() => setType(option)}
                className={`rounded-full px-4 py-2 text-[9px] font-bold transition-colors duration-300 ${type === option ? "bg-navy text-lime" : "border border-line text-navy hover:border-navy"}`}
                data-testid={`admin-university-filter-${option.toLowerCase()}`}
              >
                {option}
              </button>
            ))}
          </div>
        </div>
        <div className="mt-6 overflow-x-auto">
          <table className="w-full min-w-[700px] text-left">
            <thead>
              <tr className="border-b border-line text-[7px] font-bold uppercase tracking-[0.14em] text-slate2">
                <th className="pb-3">Universitas</th>
                <th className="pb-3">Kota</th>
                <th className="pb-3">Tipe</th>
                <th className="pb-3">Jurusan</th>
                <th className="pb-3">Status</th>
                <th className="pb-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {paginated.map((university) => (
                <tr key={university.id || university.slug || university.name} className="group">
                  <td className="py-4">
                    <div className="flex items-center gap-3">
                      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-paper p-1">
                        {university.logo ? (
                          <img
                            src={university.logo}
                            alt={university.name}
                            className="h-full w-full object-contain"
                          />
                        ) : (
                          <span className="font-display text-xs font-bold uppercase tracking-wide text-navy">
                            {university.name
                              .split(/\s+/)
                              .filter(Boolean)
                              .slice(0, 2)
                              .map((w) => w[0])
                              .join("")}
                          </span>
                        )}
                      </span>
                      <span className="font-bold">{university.name}</span>
                    </div>
                  </td>
                  <td className="py-4 text-[11px] text-slate2">
                    {university.city}
                  </td>
                  <td className="py-4 text-[11px] text-slate2">
                    {university.type}
                  </td>
                  <td className="py-4 text-[11px] font-bold">
                    {university.programs}
                  </td>
                  <td className="py-4">
                    <span
                      className={`rounded-full px-2.5 py-1 text-[7px] font-bold ${university.status === "Aktif" ? "bg-lime text-navy" : "bg-orange/10 text-orange"}`}
                    >
                      {university.status}
                    </span>
                  </td>
                  <td className="py-4 text-right">
                    <button
                      onClick={() => openForm(university)}
                      className="rounded-full border border-line px-3 py-1.5 text-[9px] font-bold text-slate2 transition-colors duration-300 hover:border-navy hover:text-navy"
                      data-testid={`admin-edit-university-${university.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}
                    >
                      Edit
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <p className="py-12 text-center text-[11px] text-slate2">
              Universitas tidak ditemukan.
            </p>
          )}
        </div>
        {filtered.length > ITEMS_PER_PAGE && (
          <div
            className="mt-5 flex flex-col items-center justify-between gap-3 border-t border-line pt-4 sm:flex-row"
            data-testid="admin-university-pagination"
          >
            <p className="text-[11px] text-slate2">
              Menampilkan{" "}
              <strong className="text-navy">
                {startIndex + 1}–{Math.min(startIndex + ITEMS_PER_PAGE, filtered.length)}
              </strong>{" "}
              dari <strong className="text-navy">{filtered.length}</strong> universitas
            </p>
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={safePage <= 1}
                className="rounded-full border border-line px-3 py-1.5 text-[10px] font-bold text-navy transition-colors hover:border-navy disabled:cursor-not-allowed disabled:opacity-40"
              >
                Sebelumnya
              </button>
              {Array.from({ length: totalPages }, (_, idx) => idx + 1)
                .filter(
                  (page) =>
                    page === 1 ||
                    page === totalPages ||
                    Math.abs(page - safePage) <= 1,
                )
                .reduce((acc, page, idx, arr) => {
                  if (idx > 0 && page - arr[idx - 1] > 1) {
                    acc.push(`ellipsis-${page}`);
                  }
                  acc.push(page);
                  return acc;
                }, [])
                .map((item) =>
                  typeof item === "string" ? (
                    <span key={item} className="px-1 text-[10px] text-slate2">
                      ...
                    </span>
                  ) : (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setCurrentPage(item)}
                      className={`grid h-7 min-w-7 place-items-center rounded-full px-2 text-[10px] font-bold transition-colors ${
                        item === safePage
                          ? "bg-navy text-lime"
                          : "border border-line text-navy hover:border-navy"
                      }`}
                    >
                      {item}
                    </button>
                  ),
                )}
              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={safePage >= totalPages}
                className="rounded-full border border-line px-3 py-1.5 text-[10px] font-bold text-navy transition-colors hover:border-navy disabled:cursor-not-allowed disabled:opacity-40"
              >
                Berikutnya
              </button>
            </div>
          </div>
        )}
      </section>
    </main>
  );
}

export default UniversitiesPage;

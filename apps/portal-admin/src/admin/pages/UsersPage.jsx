import { useEffect, useRef, useState } from "react";
import { CheckCircle2, ChevronDown, Search, ShieldCheck, UserPlus, Users, X } from "lucide-react";
import { ADMIN_REGIONAL_API_BASE, ADMIN_REGIONAL_API_KEY, adminRegionOptions, AdminManualRegionField, AdminRegionField, AdminSelectField } from "../components/AdminFormFields";
import { isSupabaseConfigured, supabase } from "../../lib/supabaseClient";

const EMPTY_NEW_USER = { name: "", gender: "", phone: "", email: "", country: "Indonesia", address: "", province: "", city: "", district: "", village: "", rt: "", rw: "", postalCode: "", school: "", schoolCity: "", educationStatus: "", intake: "", level: "", source: "", otherSource: "" };

const PHONE_CODES = ["+966", "+971", "+974", "+673", "+62", "+90", "+60", "+65", "+66", "+63", "+84", "+81", "+82", "+86", "+91", "+61", "+64", "+44", "+49", "+31", "+33", "+39", "+34", "+7", "+1"];

function normalizeUser(user) {
  const storedPhone = String(user.phone || user.whatsapp || "");
  const storedCode = PHONE_CODES.find((code) => storedPhone.startsWith(code)) || "";
  return {
    ...EMPTY_NEW_USER,
    ...user,
    databaseId: user.id,
    id: user.user_code || user.id,
    name: user.name || user.full_name || "",
    phone: storedCode ? storedPhone.slice(storedCode.length) : storedPhone.replace(/^\+/, ""),
    phoneCode: storedCode || "+62",
    postalCode: user.postalCode || user.postal_code || "",
    schoolCity: user.schoolCity || user.school_city || "",
    educationStatus: user.educationStatus || user.education_status || "",
    otherSource: user.otherSource || user.other_source || "",
    city: user.city || "",
    joined: user.joined || (user.created_at ? new Date(user.created_at).toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" }) : "-"),
    status: user.status || "Aktif",
    authUserId: user.auth_user_id || "",
    mustResetPassword: user.must_reset_password !== false,
  };
}

function toDatabaseUser(user) {
  return {
    ...(user.databaseId ? { id: user.databaseId } : {}),
    name: user.name,
    gender: user.gender,
    phone: user.phone,
    email: user.email,
    country: user.country,
    address: user.address,
    province: user.province,
    city: user.city,
    district: user.district,
    village: user.village,
    rt: user.rt,
    rw: user.rw,
    postal_code: user.postalCode,
    phone: `${user.phoneCode || "+62"}${user.phone}`,
    school: user.school,
    school_city: user.schoolCity,
    education_status: user.educationStatus,
    intake: user.intake,
    level: user.level,
    source: user.source,
    other_source: user.otherSource,
    status: user.status,
  };
}

function UsersPage() {
  const [search, setSearch] = useState("");
  const [selectedUser, setSelectedUser] = useState(null);
  const [resetUser, setResetUser] = useState(null);
  const [resetLoading, setResetLoading] = useState(false);
  const [resetResult, setResetResult] = useState(null);
  const [editingUserId, setEditingUserId] = useState(null);
  const [showAddUser, setShowAddUser] = useState(false);
  const [countryOpen, setCountryOpen] = useState(false);
  const [phoneCodeOpen, setPhoneCodeOpen] = useState(false);
  const [genderOpen, setGenderOpen] = useState(false);
  const [emailError, setEmailError] = useState("");
  const [regions, setRegions] = useState({ provinces: [], cities: [], districts: [] });
  const [regionLoading, setRegionLoading] = useState("");
  const [regionError, setRegionError] = useState("");
  const [usersLoading, setUsersLoading] = useState(isSupabaseConfigured);
  const [usersError, setUsersError] = useState("");
  const [isSavingUser, setIsSavingUser] = useState(false);
  const regionRequestRef = useRef(0);
  const [phoneCodeSearch, setPhoneCodeSearch] = useState("");
  const [phoneCode, setPhoneCode] = useState("+62");
  const phoneCodeRef = useRef(null);
  const genderRef = useRef(null);
  const emptyNewUser = EMPTY_NEW_USER;
  const [newUser, setNewUser] = useState(emptyNewUser);
  const [users, setUsers] = useState([]);
  useEffect(() => {
    if (showAddUser) setPhoneCode(newUser.phoneCode || "+62");
  }, [showAddUser, newUser.phoneCode]);
  const filteredUsers = users.filter((user) => `${user.name} ${user.email} ${user.id} ${user.city}`.toLowerCase().includes(search.toLowerCase()));
  useEffect(() => {
    if (!supabase) return;
    let active = true;
    setUsersLoading(true);
    supabase.from("users").select("*").order("user_code", { ascending: false, nullsFirst: false }).then(({ data, error }) => {
      if (!active) return;
      if (error) setUsersError(`Data user tidak dapat dimuat: ${error.message}`);
      else setUsers((data || []).map(normalizeUser));
      setUsersLoading(false);
    });
    return () => { active = false; };
  }, []);
  const toggleStatus = (id) => setUsers((items) => items.map((user) => user.id === id ? { ...user, status: user.status === "Nonaktif" ? "Aktif" : "Nonaktif" } : user));
  useEffect(() => {
    if (!usersError) return undefined;
    const timeoutId = window.setTimeout(() => setUsersError(""), 3000);
    return () => window.clearTimeout(timeoutId);
  }, [usersError]);
  useEffect(() => {
    if (!phoneCodeOpen && !genderOpen) return undefined;
    const handleOutsideClick = (event) => {
      if (phoneCodeOpen && !phoneCodeRef.current?.contains(event.target)) {
        setPhoneCodeOpen(false);
        setPhoneCodeSearch("");
      }
      if (genderOpen && !genderRef.current?.contains(event.target)) setGenderOpen(false);
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, [phoneCodeOpen, genderOpen]);
  useEffect(() => {
    if (newUser.country !== "Indonesia") {
      regionRequestRef.current += 1;
      setRegions({ provinces: [], cities: [], districts: [] });
      setRegionError("");
      setRegionLoading("");
      setNewUser((current) => ({ ...current, province: "", city: "", district: "" }));
      return;
    }
    const requestId = regionRequestRef.current + 1;
    regionRequestRef.current = requestId;
    setRegionLoading("provinces");
    fetch(`${ADMIN_REGIONAL_API_BASE}/api/v1/wilayah/provinsi?per_page=100`, { headers: { "x-api-key": ADMIN_REGIONAL_API_KEY } })
      .then((response) => { if (!response.ok) throw new Error("Regional API error"); return response.json(); })
      .then((payload) => { if (requestId === regionRequestRef.current) setRegions((current) => ({ ...current, provinces: adminRegionOptions(payload) })); })
      .catch(() => { if (requestId === regionRequestRef.current) setRegionError("Data wilayah belum dapat dimuat. Silakan coba lagi."); })
      .finally(() => { if (requestId === regionRequestRef.current) setRegionLoading(""); });
  }, [newUser.country]);
  useEffect(() => {
    if (newUser.country !== "Indonesia" || !newUser.province) return;
    const requestId = regionRequestRef.current + 1;
    regionRequestRef.current = requestId;
    setRegionLoading("cities");
    const provinceOption = regions.provinces.find((option) => option.value === newUser.province);
    if (!provinceOption) return;
    const provinceCode = provinceOption.code;
    fetch(`${ADMIN_REGIONAL_API_BASE}/api/v1/wilayah/provinsi/${encodeURIComponent(provinceCode)}/kota?per_page=100`, { headers: { "x-api-key": ADMIN_REGIONAL_API_KEY } })
      .then((response) => { if (!response.ok) throw new Error("Regional API error"); return response.json(); })
      .then((payload) => { if (requestId === regionRequestRef.current) setRegions((current) => ({ ...current, cities: adminRegionOptions(payload), districts: [] })); })
      .catch(() => { if (requestId === regionRequestRef.current) setRegionError("Data wilayah belum dapat dimuat. Silakan coba lagi."); })
      .finally(() => { if (requestId === regionRequestRef.current) setRegionLoading(""); });
  }, [newUser.country, newUser.province, regions.provinces]);
  useEffect(() => {
    if (newUser.country !== "Indonesia" || !newUser.city) return;
    const requestId = regionRequestRef.current + 1;
    regionRequestRef.current = requestId;
    setRegionLoading("districts");
    const cityOption = regions.cities.find((option) => option.value === newUser.city);
    if (!cityOption) return;
    const cityCode = cityOption.code;
    fetch(`${ADMIN_REGIONAL_API_BASE}/api/v1/wilayah/kota/${encodeURIComponent(cityCode)}/kecamatan?per_page=100`, { headers: { "x-api-key": ADMIN_REGIONAL_API_KEY } })
      .then((response) => { if (!response.ok) throw new Error("Regional API error"); return response.json(); })
      .then((payload) => { if (requestId === regionRequestRef.current) setRegions((current) => ({ ...current, districts: adminRegionOptions(payload) })); })
      .catch(() => { if (requestId === regionRequestRef.current) setRegionError("Data wilayah belum dapat dimuat. Silakan coba lagi."); })
      .finally(() => { if (requestId === regionRequestRef.current) setRegionLoading(""); });
  }, [newUser.country, newUser.province, newUser.city, regions.cities]);
  const titleCaseFields = new Set(["name", "address", "province", "city", "district", "village", "school", "schoolCity"]);
  const toTitleCase = (value) => value.toLocaleLowerCase("id-ID").replace(/(^|[\s'-])([^\s'-])/g, (_, separator, character) => `${separator}${character.toLocaleUpperCase("id-ID")}`);
  const updateNewUser = (event) => {
    const { name, value } = event.target;
    setNewUser((current) => ({ ...current, [name]: titleCaseFields.has(name) ? toTitleCase(value) : value }));
  };
  const updateRegionField = (event) => {
    const { name, value } = event.target;
    const resets = name === "province" ? { city: "", district: "" } : name === "city" ? { district: "" } : {};
    setNewUser((current) => ({ ...current, [name]: value, ...resets }));
    if (name === "province") setRegions((current) => ({ ...current, cities: [], districts: [] }));
    if (name === "city") setRegions((current) => ({ ...current, districts: [] }));
  };
  const validateEmail = (event) => {
    const value = event.target.value.trim();
    setEmailError(value && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value) ? "Format email belum valid. Contoh: nama@email.com" : "");
  };
  const createAuthUser = async (payload) => {
    const { data, error } = await supabase.functions.invoke("create-user", { body: payload });
    if (error) throw error;
    if (data?.error) throw new Error(data.error);
    return data;
  };

  const createUser = async (event) => {
    event.preventDefault();
    if (!newUser.name.trim() || !newUser.phone.trim() || !newUser.email.trim()) return;
    setUsersError("");
    setIsSavingUser(true);
    const payload = toDatabaseUser({ ...newUser, phoneCode, name: newUser.name.trim(), status: "Aktif" });
    try {
      if (!supabase) {
        setUsersError("Supabase belum dikonfigurasi. Tambahkan REACT_APP_SUPABASE_URL dan REACT_APP_SUPABASE_ANON_KEY di frontend/.env.local.");
        return;
      }
      const result = editingUserId
        ? await supabase.from("users").update(payload).eq("id", editingUserId).select().single()
        : await createAuthUser({ ...payload, password: "TurkiUp2026" });
      if (result.error) {
        setUsersError(`User tidak dapat disimpan: ${result.error.message}`);
        return;
      }
      const savedUser = editingUserId ? result.data : result.user;
      setUsers((items) => editingUserId
        ? items.map((user) => user.databaseId === editingUserId ? normalizeUser(savedUser) : user)
        : [normalizeUser(savedUser), ...items]);
      setNewUser(emptyNewUser);
      setEditingUserId(null);
      setShowAddUser(false);
    } finally {
      setIsSavingUser(false);
    }
  };
  const resetUserPassword = async () => {
    if (!supabase || !resetUser) return;
    setResetLoading(true);
    setUsersError("");
    try {
      const data = await createAuthUser({
        action: "reset",
        email: resetUser.email,
        auth_user_id: resetUser.authUserId,
        database_id: resetUser.databaseId,
      });
      setUsers((items) => items.map((item) => item.databaseId === resetUser.databaseId
        ? { ...item, authUserId: data.auth_user_id || item.authUserId, mustResetPassword: true }
        : item));
      setResetResult({ email: resetUser.email, password: data.password });
    } catch (error) {
      setUsersError(`Password user tidak dapat direset: ${error.message}`);
      setResetUser(null);
    } finally {
      setResetLoading(false);
    }
  };

  const countryOptions = ["Indonesia", "Turki", "Malaysia", "Singapura", "Brunei", "Thailand", "Filipina", "Vietnam", "Jepang", "Korea Selatan", "China", "India", "Arab Saudi", "Uni Emirat Arab", "Qatar", "Australia", "Selandia Baru", "Amerika Serikat", "Kanada", "Inggris", "Jerman", "Belanda", "Perancis", "Italia", "Spanyol", "Rusia", "Ukraina", "Mesir", "Afrika Selatan", "Lainnya"];
  const formSections = [
    { title: "Data utama", description: "Informasi kontak dan alamat tempat tinggal.", fields: [["name", "Nama Lengkap", "Nama lengkap", "text", true, null, "sm:col-span-2"], ["gender", "Jenis Kelamin", "Pilih jenis kelamin", "gender", true, ["Laki-laki", "Perempuan"]], ["phone", "No. WhatsApp", "81234567890", "phone", true], ["email", "Email", "nama@email.com", "email", true], ["country", "Negara", "Cari negara...", "country", true, countryOptions], ["address", "Alamat Lengkap", "Jalan, nomor rumah, RT/RW", "text", true, null, "sm:col-span-2"], ["province", "Provinsi", "Pilih provinsi", "select", true], ["city", "Kota/Kabupaten", "Pilih kota/kabupaten", "select", true], ["district", "Kecamatan", "Pilih kecamatan", "select", true], ["village", "Kelurahan/Desa", "Masukkan kelurahan/desa", "text", false], ["rt", "RT (opsional)", "Contoh: 001", "text", false], ["rw", "RW (opsional)", "Contoh: 002", "text", false], ["postalCode", "Kode Pos (opsional)", "Contoh: 40123", "text", false]] },
    { title: "Latar belakang pendidikan", description: "Bantu kami memahami rencana studi user.", fields: [["school", "Nama Sekolah/Universitas", "Nama sekolah atau universitas", "text", true, null, "sm:col-span-2"], ["schoolCity", "Kota Sekolah/Universitas", "Contoh: Bandung", "text", true], ["educationStatus", "Status Pendidikan", "Pilih status pendidikan", "select", true, ["Siswa SMA/MA", "Lulusan SMA/MA", "Mahasiswa", "Lulusan S1", "Lainnya"]], ["intake", "Target Intake", "Pilih target intake", "select", true, ["Fall 2026", "Spring 2027", "Fall 2027", "Belum menentukan"]], ["level", "Jenjang", "Pilih jenjang", "select", true, ["D2", "S1", "S2", "S3", "Program bahasa"]], ["source", "Tau TurkiUp dari mana?", "Pilih sumber", "select", false, ["Instagram", "TikTok", "Website", "Teman", "YouTube", "Pencarian Google", "Lainnya"]]] },
  ];

  return (
    <main className="mx-auto max-w-[1440px] px-5 py-8 lg:px-8 lg:py-10" data-testid="admin-users-page">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div />
        <button onClick={() => setShowAddUser(true)} className="inline-flex items-center justify-center gap-2 rounded-full bg-navy px-5 py-3 text-[11px] font-bold text-lime" data-testid="admin-add-user"><UserPlus size={15} /> Tambah user</button>
      </div>
      {showAddUser && <div className="fixed inset-0 z-50 grid place-items-center bg-navy/60 p-4" role="dialog" aria-modal="true" aria-label="Tambah user"><form onSubmit={createUser} onWheel={(event) => event.stopPropagation()} onTouchMove={(event) => event.stopPropagation()} data-lenis-prevent className="max-h-[90vh] w-full max-w-4xl touch-pan-y overflow-y-auto overscroll-contain rounded-[28px] bg-white p-5 shadow-2xl scrollbar-none sm:p-8"><div className="flex items-start justify-between gap-4"><div><p className="text-[9px] font-bold uppercase tracking-[0.16em] text-orange">Data pendaftar</p><h2 className="mt-1 font-display text-2xl font-bold">{editingUserId ? "Edit user" : "Tambah user baru"}</h2></div><button type="button" onClick={() => setShowAddUser(false)} className="grid h-9 w-9 place-items-center rounded-full border border-line text-lg" aria-label="Tutup form">×</button></div>{formSections.map((section, index) => <section key={section.title} className={index ? "mt-10 border-t border-line pt-8" : ""}><h2 className="font-display text-2xl font-bold">{section.title}</h2><p className="mt-1 text-sm text-slate2">{section.description}</p><div className="mt-6 grid gap-5 sm:grid-cols-2">{section.fields.map(([name, label, placeholder, type, required, options, span]) => <label key={name} className={`block text-sm font-bold text-navy ${span || ""} ${name === "source" && newUser.source === "Lainnya" ? "sm:col-span-2" : ""}`}><span>{label}</span>{type === "gender" ? <div ref={genderRef} className="relative mt-2"><button type="button" onClick={() => setGenderOpen((open) => !open)} className="mt-0 flex min-h-[50px] w-full items-center justify-between gap-3 rounded-xl border border-line bg-white px-4 py-3 text-left text-sm font-normal text-navy outline-none transition-colors focus:border-navy focus:ring-2 focus:ring-lime"><span className={newUser[name] ? "text-navy" : "text-slate2"}>{newUser[name] || placeholder}</span><ChevronDown size={16} className="text-slate2" /></button>{genderOpen && <div className="absolute left-0 right-0 top-full z-20 mt-1 rounded-xl border border-line bg-white py-1 shadow-xl">{options.map((option) => <button type="button" key={option} onMouseDown={() => { setNewUser((current) => ({ ...current, [name]: option })); setGenderOpen(false); }} className="block w-full px-4 py-2 text-left text-sm font-normal text-navy hover:bg-paper">{option}</button>)}</div>}</div> : type === "phone" ? <div className="mt-2 flex gap-2"><div ref={phoneCodeRef} className="relative w-[112px] shrink-0"><button type="button" onClick={() => setPhoneCodeOpen((open) => !open)} className="flex h-[46px] w-full items-center justify-between rounded-xl border border-line bg-white px-3 text-sm font-normal text-navy outline-none transition-colors focus:border-navy focus:ring-2 focus:ring-lime"><span>{phoneCode}</span><ChevronDown size={15} className="text-slate2" /></button>{phoneCodeOpen && <div className="absolute left-0 top-full z-20 mt-1 w-56 rounded-xl border border-line bg-white p-2 shadow-xl"><div className="relative"><Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate2" /><input value={phoneCodeSearch} onChange={(event) => setPhoneCodeSearch(event.target.value)} onMouseDown={(event) => event.stopPropagation()} autoFocus placeholder="Cari negara..." className="w-full rounded-lg border border-line bg-paper px-3 py-2 pl-9 text-xs font-normal text-navy outline-none focus:border-navy" aria-label="Cari kode negara" /></div><div className="mt-1 max-h-40 overflow-y-auto">{[["+62", "Indonesia"], ["+90", "Turki"], ["+60", "Malaysia"], ["+65", "Singapura"], ["+673", "Brunei"], ["+66", "Thailand"], ["+63", "Filipina"], ["+84", "Vietnam"], ["+81", "Jepang"], ["+82", "Korea Selatan"], ["+86", "China"], ["+91", "India"], ["+966", "Arab Saudi"], ["+971", "Uni Emirat Arab"], ["+974", "Qatar"], ["+61", "Australia"], ["+64", "Selandia Baru"], ["+1", "Amerika Serikat / Kanada"], ["+44", "Inggris"], ["+49", "Jerman"], ["+31", "Belanda"], ["+33", "Perancis"], ["+39", "Italia"], ["+34", "Spanyol"], ["+7", "Rusia"]].filter(([code, label]) => `${code} ${label}`.toLowerCase().includes(phoneCodeSearch.toLowerCase())).map(([code, label]) => <button type="button" key={code} onMouseDown={() => { setPhoneCode(code); setPhoneCodeSearch(""); setPhoneCodeOpen(false); }} className="flex w-full items-center justify-between px-3 py-2 text-left text-sm font-normal text-navy hover:bg-paper"><span>{code}</span><span className="ml-3 truncate text-slate2">{label}</span></button>)}</div></div>}</div><input name={name} value={newUser[name]} onChange={(event) => updateNewUser({ target: { name, value: event.target.value.replace(/\D/g, "") } })} inputMode="numeric" pattern="[0-9]*" type="tel" required={required} className="mt-0 min-w-0 w-full rounded-xl border border-line bg-white px-4 py-3 text-sm font-normal text-navy outline-none focus:border-navy focus:ring-2 focus:ring-lime" placeholder={placeholder} /></div> : type === "country" ? <div className="relative mt-2"><Search size={16} className="pointer-events-none absolute left-4 top-1/2 z-10 -translate-y-1/2 text-slate2" /><input name={name} value={newUser[name]} onChange={updateNewUser} onFocus={() => setCountryOpen(true)} onBlur={() => setTimeout(() => setCountryOpen(false), 150)} required={required} autoComplete="off" role="combobox" aria-label="Pilih negara" className="mt-0 w-full rounded-xl border border-line bg-white px-4 py-3 pl-11 pr-12 text-sm font-normal text-navy outline-none focus:border-navy focus:ring-2 focus:ring-lime" placeholder={placeholder} />{countryOpen && <div className="absolute left-0 right-0 top-full z-20 mt-1 max-h-48 overflow-y-auto rounded-xl border border-line bg-white py-1 shadow-xl">{options.filter((option) => option.toLowerCase().includes(newUser[name].toLowerCase())).map((option) => <button type="button" key={option} onMouseDown={() => { setNewUser((current) => ({ ...current, [name]: option })); setCountryOpen(false); }} className="block w-full px-4 py-2 text-left text-sm font-normal text-navy hover:bg-paper">{option}</button>)}</div>}</div> : type === "select" ? (name === "province" || name === "city" || name === "district" ? (newUser.country === "Indonesia" ? <AdminRegionField label={label} name={name} value={newUser[name]} options={regions[name === "province" ? "provinces" : name === "city" ? "cities" : "districts"]} onChange={updateRegionField} disabled={name === "city" ? !newUser.province : name === "district" ? !newUser.city : false} loading={regionLoading === (name === "province" ? "provinces" : name === "city" ? "cities" : "districts")} /> : <AdminManualRegionField name={name} value={newUser[name]} onChange={updateNewUser} placeholder={`${label} dari ${newUser.country || "negara"}`} required={required} />) : <span className={name === "source" && newUser.source === "Lainnya" ? "grid gap-5 sm:grid-cols-2" : "block"}><AdminSelectField name={name} value={newUser[name]} options={options || []} placeholder={placeholder} onChange={updateNewUser} required={required} />{name === "source" && newUser.source === "Lainnya" && <input name="otherSource" value={newUser.otherSource} onChange={updateNewUser} required placeholder="Tuliskan sumber lainnya" className="mt-2 w-full rounded-xl border border-line bg-white px-4 py-3 text-sm font-normal text-navy outline-none focus:border-navy focus:ring-2 focus:ring-lime sm:mt-0" />}</span>) : <><input name={name} value={newUser[name]} onChange={updateNewUser} onBlur={name === "email" ? validateEmail : undefined} type={type} required={required} pattern={type === "email" ? "^[^\\s@]+@[^\\s@]+\\.[^\\s@]{2,}$" : undefined} title={type === "email" ? "Masukkan alamat email yang valid, contoh: nama@email.com" : undefined} className={`mt-2 w-full rounded-xl border bg-white px-4 py-3 text-sm font-normal text-navy outline-none focus:ring-2 focus:ring-lime ${name === "email" && emailError ? "border-orange focus:border-orange" : "border-line focus:border-navy"}`} placeholder={placeholder} />{name === "email" && emailError && <p className="mt-1 text-xs font-normal text-orange">{emailError}</p>}</> }</label>)}</div></section>)}<div className="mt-6 flex justify-end gap-2"><button type="button" onClick={() => setShowAddUser(false)} className="rounded-full border border-line px-4 py-2.5 text-[10px] font-bold">Batal</button><button type="submit" disabled={isSavingUser} className="rounded-full bg-navy px-5 py-2.5 text-[10px] font-bold text-lime disabled:cursor-not-allowed disabled:opacity-60">{isSavingUser ? "Menyimpan..." : "Simpan user"}</button></div></form></div>}
      <section className="mt-6 rounded-[24px] border border-line bg-white p-5 sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between"><div><p className="text-[9px] font-bold uppercase tracking-[0.16em] text-orange">Database pengguna</p><h2 className="mt-1 font-display text-[19px] font-bold">Daftar user</h2></div><div className="flex flex-col gap-2 sm:flex-row"><label className="flex items-center gap-2 rounded-full border border-line bg-[#F8F8F3] px-4 py-2.5 sm:w-72"><Search size={15} className="text-slate2" /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Cari nama, email, atau ID..." className="min-w-0 flex-1 bg-transparent text-[10px] outline-none placeholder:text-slate2" aria-label="Cari user" data-testid="user-search" /></label></div></div>
        {usersError && <p className="mt-4 rounded-xl bg-orange/10 px-4 py-3 text-[11px] text-orange">{usersError}</p>}
        <div className="mt-5 overflow-x-auto">{usersLoading ? <p className="py-10 text-center text-[11px] text-slate2">Memuat data user...</p> : <><table className="w-full min-w-[860px] text-left"><thead><tr className="border-b border-line text-[9px] uppercase tracking-[0.12em] text-slate2"><th className="pb-3 font-bold">Pengguna</th><th className="pb-3 font-bold">Email</th><th className="pb-3 font-bold">No. WA</th><th className="pb-3 font-bold">Kota</th><th className="pb-3 font-bold">Bergabung</th><th className="pb-3 text-right font-bold">Aksi</th></tr></thead><tbody className="divide-y divide-line">{filteredUsers.map((user) => <tr key={user.id} className="text-[10px]"><td className="py-4"><div className="flex items-center gap-3"><span className="grid h-9 w-9 place-items-center rounded-full bg-navy font-bold text-[9px] text-lime">{user.name.split(' ').map((word) => word[0]).slice(0, 2).join('')}</span><div><p className="font-bold text-[11px]">{user.name}</p><p className="mt-0.5 text-[9px] text-slate2">{user.id}</p></div></div></td><td className="py-4 text-slate2">{user.email}</td><td className="py-4 font-bold text-slate2">{`${user.phoneCode || "+62"}${user.phone}`}</td><td className="py-4 text-slate2">{user.city}</td><td className="py-4 text-slate2">{user.joined}</td><td className="py-4 text-right"><div className="flex justify-end gap-1"><button type="button" onClick={() => setSelectedUser(user)} className="inline-flex items-center justify-center rounded-full border border-line p-2 text-navy transition-colors hover:border-navy hover:bg-paper" aria-label={`Lihat profil ${user.name}`}><Users size={13} /></button><button type="button" onClick={() => { setResetResult(null); setResetUser(user); }} className="inline-flex items-center justify-center rounded-full border border-line p-2 text-navy transition-colors hover:border-navy hover:bg-paper" aria-label={`Reset password ${user.name}`}><ShieldCheck size={13} /></button></div></td></tr>)}</tbody></table>{filteredUsers.length === 0 && <p className="py-10 text-center text-[11px] text-slate2">User tidak ditemukan.</p>}</>}</div>
      </section>
      {resetUser && <div className="fixed inset-0 z-[60] grid place-items-center bg-navy/60 p-4" role="dialog" aria-modal="true" aria-labelledby="reset-user-title"><div className="w-full max-w-md rounded-[28px] border border-line bg-white p-6 text-navy shadow-2xl sm:p-8"><div className="flex items-start justify-between gap-4"><div><span className="grid h-11 w-11 place-items-center rounded-2xl bg-orange/10 text-orange"><ShieldCheck size={21} /></span><p className="mt-5 text-[9px] font-bold uppercase tracking-[0.16em] text-orange">Keamanan akun</p><h2 id="reset-user-title" className="mt-1 font-display text-2xl font-bold">Reset password user?</h2></div><button type="button" onClick={() => setResetUser(null)} className="grid h-9 w-9 place-items-center rounded-full border border-line text-lg" aria-label="Tutup dialog reset password"><X size={17} /></button></div><p className="mt-4 text-sm leading-relaxed text-slate2">Password <strong className="text-navy">{resetUser.name}</strong> akan dikembalikan ke password sementara default.</p><div className="mt-4 rounded-2xl bg-paper px-4 py-3 text-xs text-slate2"><span className="font-bold text-navy">Email:</span> {resetUser.email}<br /><span className="font-bold text-navy">Password default:</span> <span className="font-bold text-navy">TurkiUp2026</span></div><div className="mt-7 flex justify-end gap-2"><button type="button" onClick={() => setResetUser(null)} className="rounded-full border border-line px-4 py-2.5 text-[10px] font-bold" disabled={resetLoading}>Batal</button><button type="button" onClick={resetUserPassword} disabled={resetLoading} className="inline-flex items-center gap-2 rounded-full bg-navy px-5 py-2.5 text-[10px] font-bold text-lime disabled:cursor-not-allowed disabled:opacity-60"><ShieldCheck size={14} />{resetLoading ? "Memproses..." : "Ya, reset password"}</button></div></div></div>}
      {resetResult && <div className="fixed inset-0 z-[70] grid place-items-center bg-navy/60 p-4" role="dialog" aria-modal="true" aria-labelledby="reset-success-title"><div className="w-full max-w-md rounded-[28px] border border-line bg-white p-6 text-navy shadow-2xl sm:p-8"><span className="grid h-11 w-11 place-items-center rounded-2xl bg-lime text-navy"><CheckCircle2 size={22} /></span><p className="mt-5 text-[9px] font-bold uppercase tracking-[0.16em] text-orange">Password diperbarui</p><h2 id="reset-success-title" className="mt-1 font-display text-2xl font-bold">Reset berhasil</h2><p className="mt-3 text-sm text-slate2">Gunakan password sementara berikut untuk login user:</p><div className="mt-4 rounded-2xl border border-line bg-paper px-4 py-3 text-sm"><p><span className="font-bold">Email:</span> {resetResult.email}</p><p className="mt-1"><span className="font-bold">Password:</span> <span className="font-bold text-navy">{resetResult.password}</span></p></div><button type="button" onClick={() => { setResetResult(null); setResetUser(null); }} className="mt-7 w-full rounded-full bg-navy px-5 py-3 text-[10px] font-bold text-lime">Selesai</button></div></div>}
      {selectedUser && <div className="fixed inset-0 z-50 grid place-items-center bg-navy/60 p-4" role="dialog" aria-modal="true" aria-label={`Profil ${selectedUser.name}`}><div data-lenis-prevent onWheel={(event) => event.stopPropagation()} onTouchMove={(event) => event.stopPropagation()} className="max-h-[90vh] w-full max-w-4xl touch-pan-y overflow-y-auto overscroll-contain rounded-[28px] border border-line bg-white p-5 shadow-[0_20px_60px_-35px_rgba(11,13,26,0.5)] scrollbar-none sm:p-8"><div className="flex items-start justify-between gap-4"><div><p className="text-[9px] font-bold uppercase tracking-[0.16em] text-orange">Profil user</p><h2 className="mt-1 font-display text-2xl font-bold">{selectedUser.name}</h2></div><div className="flex items-center gap-2"><button type="button" onClick={() => { setEditingUserId(selectedUser.databaseId); setNewUser((current) => ({ ...current, ...selectedUser })); setSelectedUser(null); setShowAddUser(true); }} className="rounded-full bg-navy px-4 py-2 text-[10px] font-bold text-lime">Edit</button><button type="button" onClick={() => setSelectedUser(null)} className="grid h-9 w-9 place-items-center rounded-full border border-line text-lg" aria-label="Tutup profil"><X size={17} /></button></div></div><section className="mt-6"><div className="mt-6 grid gap-5 sm:grid-cols-2">{[["Nama Lengkap", selectedUser.name, "sm:col-span-2"], ["Jenis Kelamin", selectedUser.gender], ["No. WhatsApp", `${selectedUser.phoneCode || "+62"}${selectedUser.phone}`], ["Email", selectedUser.email], ["Negara", selectedUser.country], ["Alamat Lengkap", selectedUser.address, "sm:col-span-2"], ["Provinsi", selectedUser.province], ["Kota/Kabupaten", selectedUser.city], ["Kecamatan", selectedUser.district], ["Kelurahan/Desa", selectedUser.village], ["RT", selectedUser.rt], ["RW", selectedUser.rw], ["Kode Pos", selectedUser.postalCode]].map(([label, value, span]) => <div key={label} className={`rounded-xl border border-line bg-white px-4 py-3 ${span || ""}`}><p className="text-[9px] font-bold uppercase tracking-[0.12em] text-slate2">{label}</p><p className="mt-1 text-sm font-bold text-navy">{value || "-"}</p></div>)}</div></section><section className="mt-10 border-t border-line pt-8"><div className="mt-6 grid gap-5 sm:grid-cols-2">{[["Nama Sekolah/Universitas", selectedUser.school, "sm:col-span-2"], ["Kota Sekolah/Universitas", selectedUser.schoolCity], ["Status Pendidikan", selectedUser.educationStatus], ["Target Intake", selectedUser.intake], ["Jenjang", selectedUser.level], ["Tau TurkiUp dari mana?", selectedUser.source], ["Sumber lainnya", selectedUser.otherSource]].map(([label, value, span]) => <div key={label} className={`rounded-xl border border-line bg-white px-4 py-3 ${span || ""}`}><p className="text-[9px] font-bold uppercase tracking-[0.12em] text-slate2">{label}</p><p className="mt-1 text-sm font-bold text-navy">{value || "-"}</p></div>)}</div></section></div></div>}
    </main>
  );
}


export default UsersPage;

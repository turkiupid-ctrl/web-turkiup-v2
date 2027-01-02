import { useEffect, useRef, useState } from "react";
import { ArrowLeft, Check, ChevronDown, Search, UserPlus } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "./supabaseClient";
import { useSeo } from "./seo";

const INITIAL_FORM = {
  name: "",
  gender: "",
  phone: "",
  email: "",
  address: "",
  country: "Indonesia",
  province: "",
  city: "",
  district: "",
  village: "",
  rt: "",
  rw: "",
  postalCode: "",
  school: "",
  schoolCity: "",
  educationStatus: "",
  intake: "",
  level: "",
  source: "",
  sourceOther: "",
  personalData: false,
  whatsappReminder: false,
  marketing: false,
};

const inputClass =
  "mt-2 w-full rounded-xl border border-line bg-white px-4 py-3 font-body text-sm text-navy outline-none transition-colors focus:border-navy focus:ring-2 focus:ring-lime";
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const titleCaseFields = new Set([
  "name",
  "address",
  "province",
  "city",
  "district",
  "village",
  "school",
  "schoolCity",
  "sourceOther",
]);

function toTitleCase(value) {
  return value.toLocaleLowerCase("id-ID").replace(/(^|[\s'-])([^\s'-])/g, (_, separator, character) =>
    `${separator}${character.toLocaleUpperCase("id-ID")}`,
  );
}

const requiredFields = [
  "name",
  "gender",
  "phone",
  "email",
  "country",
  "address",
  "province",
  "city",
  "district",
  "village",
  "school",
  "schoolCity",
  "educationStatus",
  "intake",
  "level",
  "source",
];

const COUNTRIES = [
  "Afghanistan",
  "Albania",
  "Aljazair",
  "Andorra",
  "Angola",
  "Antigua dan Barbuda",
  "Arab Saudi",
  "Argentina",
  "Armenia",
  "Australia",
  "Austria",
  "Azerbaijan",
  "Bahama",
  "Bahrain",
  "Bangladesh",
  "Barbados",
  "Belanda",
  "Belarus",
  "Belgia",
  "Belize",
  "Benin",
  "Bhutan",
  "Bolivia",
  "Bosnia dan Herzegovina",
  "Botswana",
  "Brasil",
  "Brunei",
  "Bulgaria",
  "Burkina Faso",
  "Burundi",
  "Ceko",
  "Chad",
  "Chile",
  "China",
  "Denmark",
  "Djibouti",
  "Dominika",
  "Ekuador",
  "El Salvador",
  "Eritrea",
  "Estonia",
  "Eswatini",
  "Etiopia",
  "Fiji",
  "Filipina",
  "Finlandia",
  "Gabon",
  "Gambia",
  "Georgia",
  "Ghana",
  "Grenada",
  "Guatemala",
  "Guinea",
  "Guinea-Bissau",
  "Guyana",
  "Haiti",
  "Honduras",
  "Hongaria",
  "India",
  "Indonesia",
  "Inggris",
  "Irak",
  "Iran",
  "Irlandia",
  "Islandia",
  "Israel",
  "Italia",
  "Jamaika",
  "Jepang",
  "Jerman",
  "Kamboja",
  "Kamerun",
  "Kanada",
  "Kazakhstan",
  "Kenya",
  "Kirgizstan",
  "Kiribati",
  "Kolombia",
  "Komoro",
  "Kongo",
  "Korea Selatan",
  "Korea Utara",
  "Kosta Rika",
  "Kroasia",
  "Kuba",
  "Kuwait",
  "Laos",
  "Latvia",
  "Lebanon",
  "Lesotho",
  "Liberia",
  "Libya",
  "Liechtenstein",
  "Lituania",
  "Luksemburg",
  "Madagaskar",
  "Maladewa",
  "Malawi",
  "Malaysia",
  "Mali",
  "Malta",
  "Maroko",
  "Mauritania",
  "Mauritius",
  "Meksiko",
  "Mesir",
  "Mikronesia",
  "Moldova",
  "Monako",
  "Mongolia",
  "Montenegro",
  "Mozambik",
  "Myanmar",
  "Namibia",
  "Nauru",
  "Nepal",
  "Nikaragua",
  "Niger",
  "Nigeria",
  "Norwegia",
  "Oman",
  "Pakistan",
  "Palau",
  "Panama",
  "Pantai Gading",
  "Papua Nugini",
  "Paraguay",
  "Perancis",
  "Peru",
  "Polandia",
  "Portugal",
  "Qatar",
  "Republik Afrika Tengah",
  "Republik Dominika",
  "Rumania",
  "Rusia",
  "Rwanda",
  "Saint Kitts dan Nevis",
  "Saint Lucia",
  "Saint Vincent dan Grenadines",
  "Samoa",
  "San Marino",
  "Sao Tome dan Principe",
  "Selandia Baru",
  "Senegal",
  "Serbia",
  "Seychelles",
  "Sierra Leone",
  "Singapura",
  "Siprus",
  "Slovakia",
  "Slovenia",
  "Somalia",
  "Spanyol",
  "Sri Lanka",
  "Sudan",
  "Sudan Selatan",
  "Suriah",
  "Swedia",
  "Swiss",
  "Tajikistan",
  "Tanzania",
  "Thailand",
  "Timor-Leste",
  "Togo",
  "Tonga",
  "Trinidad dan Tobago",
  "Tunisia",
  "Turki",
  "Turkmenistan",
  "Tuvalu",
  "Uganda",
  "Ukraina",
  "Uni Emirat Arab",
  "Uruguay",
  "Uzbekistan",
  "Vanuatu",
  "Vatikan",
  "Venezuela",
  "Vietnam",
  "Yaman",
  "Yordania",
  "Yunani",
  "Zambia",
  "Zimbabwe",
];

const COUNTRY_CODES = {
  Indonesia: "id",
  Turki: "tr",
  Malaysia: "my",
  Singapura: "sg",
  Jepang: "jp",
  Australia: "au",
  Amerika: "us",
  Inggris: "gb",
  China: "cn",
  India: "in",
  Afghanistan: "af",
  Albania: "al",
  Aljazair: "dz",
  Andorra: "ad",
  Angola: "ao",
  Argentina: "ar",
  Armenia: "am",
  Austria: "at",
  Bahrain: "bh",
  Bangladesh: "bd",
  Belgia: "be",
  Brasil: "br",
  Bulgaria: "bg",
  Kanada: "ca",
  Ceko: "cz",
  Chile: "cl",
  Denmark: "dk",
  Ekuador: "ec",
  Finlandia: "fi",
  Perancis: "fr",
  Filipina: "ph",
  Georgia: "ge",
  Jerman: "de",
  Ghana: "gh",
  Yunani: "gr",
  Hongaria: "hu",
  Irak: "iq",
  Iran: "ir",
  Irlandia: "ie",
  Islandia: "is",
  Israel: "il",
  Italia: "it",
  Kamboja: "kh",
  Kazakhstan: "kz",
  Kenya: "ke",
  Kolombia: "co",
  Kroasia: "hr",
  Kuwait: "kw",
  Laos: "la",
  Latvia: "lv",
  Lebanon: "lb",
  Libya: "ly",
  Lituania: "lt",
  Luksemburg: "lu",
  Madagaskar: "mg",
  Maladewa: "mv",
  Malawi: "mw",
  Malta: "mt",
  Maroko: "ma",
  Meksiko: "mx",
  Mesir: "eg",
  Moldova: "md",
  Monako: "mc",
  Mongolia: "mn",
  Montenegro: "me",
  Myanmar: "mm",
  Namibia: "na",
  Nepal: "np",
  Belanda: "nl",
  "Selandia Baru": "nz",
  Nigeria: "ng",
  Norwegia: "no",
  Oman: "om",
  Pakistan: "pk",
  Panama: "pa",
  Peru: "pe",
  Polandia: "pl",
  Portugal: "pt",
  Qatar: "qa",
  Rumania: "ro",
  Rusia: "ru",
  Rwanda: "rw",
  Serbia: "rs",
  Seychelles: "sc",
  "Sierra Leone": "sl",
  Slovakia: "sk",
  Slovenia: "si",
  Somalia: "so",
  Spanyol: "es",
  "Sri Lanka": "lk",
  Sudan: "sd",
  Swedia: "se",
  Swiss: "ch",
  Thailand: "th",
  Ukraina: "ua",
  Uruguay: "uy",
  Uzbekistan: "uz",
  Venezuela: "ve",
  Vietnam: "vn",
  Yaman: "ye",
  Yordania: "jo",
  Zambia: "zm",
  Zimbabwe: "zw",
};

const getFlag = (country) => COUNTRY_CODES[country] || "";
const PHONE_COUNTRIES = [
  ["Indonesia", "62"],
  ["Turki", "90"],
  ["Malaysia", "60"],
  ["Singapura", "65"],
  ["Jepang", "81"],
  ["Australia", "61"],
  ["Amerika Serikat", "1"],
  ["Inggris", "44"],
  ["China", "86"],
  ["India", "91"],
  ["Arab Saudi", "966"],
  ["Jerman", "49"],
  ["Perancis", "33"],
  ["Belanda", "31"],
  ["Italia", "39"],
  ["Spanyol", "34"],
  ["Kanada", "1"],
  ["Korea Selatan", "82"],
  ["Thailand", "66"],
  ["Filipina", "63"],
  ["Vietnam", "84"],
  ["Brunei", "673"],
  ["Selandia Baru", "64"],
  ["Pakistan", "92"],
  ["Bangladesh", "880"],
  ["Uni Emirat Arab", "971"],
  ["Qatar", "974"],
  ["Rusia", "7"],
  ["Brasil", "55"],
  ["Afrika Selatan", "27"],
];

function CountryIcon({ country }) {
  const code = getFlag(country);
  return code ? (
    <img
      src={`https://flagcdn.com/w40/${code}.png`}
      alt=""
      className="h-5 w-7 rounded object-cover"
    />
  ) : (
    <span aria-hidden="true">🌐</span>
  );
}

function Field({
  label,
  name,
  value,
  onChange,
  optional,
  required,
  type = "text",
  placeholder,
}) {
  const isEmail = name === "email";
  const emailInvalid = isEmail && value.length > 0 && !emailPattern.test(value);

  return (
    <label className="block">
      <span className="font-body text-sm font-bold text-navy">
        {label}{" "}
        {optional && (
          <em className="font-normal not-italic text-slate2">(opsional)</em>
        )}
      </span>
      <input
        name={name}
        value={value}
        onChange={onChange}
        type={type}
        placeholder={placeholder}
        required={required}
        pattern={isEmail ? emailPattern.source : undefined}
        aria-invalid={emailInvalid}
        className={`${inputClass} ${emailInvalid ? "border-orange focus:border-orange focus:ring-orange" : ""}`}
      />
      {emailInvalid && (
        <span className="mt-1 block text-xs text-orange">
          Masukkan email yang valid, contoh: nama@email.com
        </span>
      )}
    </label>
  );
}

function PhoneField({ value, onChange }) {
  const [code, setCode] = useState("62");
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const closeOnOutsideClick = (event) => {
      if (!containerRef.current?.contains(event.target)) {
        setOpen(false);
        setQuery("");
      }
    };
    document.addEventListener("mousedown", closeOnOutsideClick);
    return () => document.removeEventListener("mousedown", closeOnOutsideClick);
  }, [open]);
  const digits = value.replace(/\D/g, "");
  const matches = PHONE_COUNTRIES.filter(([country, dialCode]) =>
    `${country} ${dialCode}`.toLowerCase().includes(query.toLowerCase()),
  );

  return (
    <label className="block">
      <span className="font-body text-sm font-bold text-navy">
        No. WhatsApp
      </span>
      <div className="mt-2 flex gap-2">
        <div ref={containerRef} className="relative w-[112px] shrink-0">
          <button
            type="button"
            onClick={() => setOpen((current) => !current)}
            aria-haspopup="listbox"
            aria-expanded={open}
            className="flex h-[46px] w-full items-center justify-between rounded-xl border border-line bg-white px-3 font-body text-sm text-navy outline-none transition-colors focus:border-navy focus:ring-2 focus:ring-lime"
          >
            <span>{code}</span>
            <ChevronDown size={15} className="text-slate2" />
          </button>
          {open && (
            <div className="absolute left-0 top-full z-30 mt-1 w-64 rounded-xl border border-line bg-white p-1 shadow-lg">
              <div className="relative p-1">
                <Search
                  size={15}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate2"
                />
                <input
                  autoFocus
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Cari negara atau kode..."
                  className="w-full rounded-lg border border-line bg-white py-2 pl-9 pr-2 text-sm text-navy outline-none focus:border-navy"
                />
              </div>
              <div role="listbox" className="max-h-52 overflow-y-auto">
                {matches.map(([country, dialCode]) => (
                  <button
                    key={`${country}-${dialCode}`}
                    type="button"
                    role="option"
                    aria-selected={code === dialCode}
                    onClick={() => {
                      setCode(dialCode);
                      setOpen(false);
                      setQuery("");
                    }}
                    className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm text-navy hover:bg-mint"
                  >
                    <span>{country}</span>
                    <span className="text-slate2">{dialCode}</span>
                  </button>
                ))}
                {matches.length === 0 && (
                  <p className="px-3 py-3 text-sm text-slate2">
                    Negara tidak ditemukan.
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
        <input
          name="phone"
          value={digits}
          onChange={(event) =>
            onChange({
              target: {
                name: "phone",
                value: event.target.value.replace(/\D/g, ""),
              },
            })
          }
          type="tel"
          inputMode="numeric"
          pattern="[0-9]*"
          placeholder="81234567890"
          aria-label="Nomor HP"
          className={`${inputClass} !mt-0 min-w-0`}
        />
      </div>
    </label>
  );
}

function CountryField({ value, onChange }) {
  const [query, setQuery] = useState("");
  const matches = COUNTRIES.filter((country) =>
    country.toLowerCase().includes(query.toLowerCase()),
  );

  return (
    <label className="relative block">
      <span className="font-body text-sm font-bold text-navy">Negara</span>
      <div className="relative mt-2">
        <Search
          size={16}
          className="pointer-events-none absolute left-4 top-1/2 z-10 -translate-y-1/2 text-slate2"
        />
        <input
          value={value}
          onChange={(event) => {
            onChange({
              target: { name: "country", value: event.target.value },
            });
            setQuery(event.target.value);
          }}
          onFocus={() => setQuery(value)}
          placeholder="Cari negara..."
          className={`${inputClass} !mt-0 pl-11 pr-12`}
          role="combobox"
          aria-label="Pilih negara"
          autoComplete="off"
        />
        <span className="pointer-events-none absolute right-4 top-1/2 z-10 flex h-5 w-7 -translate-y-1/2 items-center justify-center">
          <CountryIcon country={value} />
        </span>
      </div>
      {query && (
        <div className="absolute inset-x-0 top-full z-20 mt-1 max-h-56 overflow-y-auto rounded-xl border border-line bg-white p-1 shadow-lg">
          {matches.map((country) => (
            <button
              type="button"
              key={country}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => {
                onChange({ target: { name: "country", value: country } });
                setQuery("");
              }}
              className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm hover:bg-mint"
            >
              <CountryIcon country={country} />
              {country}
            </button>
          ))}
          {matches.length === 0 && (
            <p className="px-3 py-3 text-sm text-slate2">
              Negara tidak ditemukan.
            </p>
          )}
        </div>
      )}
    </label>
  );
}

function SelectField({
  label,
  name,
  value,
  onChange,
  options,
  placeholder = "Pilih...",
  disabled = false,
  loading = false,
  onOpen,
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const containerRef = useRef(null);
  const selectedOption = options.find((option) =>
    typeof option === "string" ? option === value : option.value === value,
  );
  const selectedLabel = selectedOption
    ? typeof selectedOption === "string"
      ? selectedOption
      : selectedOption.label
    : value || placeholder;

  useEffect(() => {
    if (!open) return undefined;
    const closeOnOutsideClick = (event) => {
      if (!containerRef.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener("mousedown", closeOnOutsideClick);
    return () => document.removeEventListener("mousedown", closeOnOutsideClick);
  }, [open]);

  const choose = (option) => {
      if (option === "") {
        onChange({ target: { name, value: "" } });
        setOpen(false);
        setQuery("");
        return;
      }
    const optionValue = typeof option === "string" ? option : option.value;
    onChange({ target: { name, value: optionValue } });
    setOpen(false);
    setQuery("");
  };
  const filteredOptions = options.filter((option) => {
    const labelValue = typeof option === "string" ? option : option.label;
    return labelValue && labelValue.toLowerCase().includes(query.toLowerCase());
  });

  return (
    <label ref={containerRef} className="relative block">
      <span className="font-body text-sm font-bold text-navy">{label}</span>
      <span className="relative mt-2 block">
        <button
          type="button"
          aria-haspopup="listbox"
          aria-expanded={open}
          onClick={() => {
            if (!disabled) {
              onOpen?.();
                        setQuery("");
              setOpen((current) => !current);
            }
          }}
          disabled={disabled}
          className={`${inputClass} !mt-0 flex min-h-[50px] items-center justify-between gap-3 text-left pr-12 ${disabled ? "cursor-not-allowed opacity-60" : "cursor-pointer"}`}
        >
          <span className={value ? "text-navy" : "text-slate2"}>
            {loading ? "Memuat..." : selectedLabel}
          </span>
        </button>
        <span className="pointer-events-none absolute right-4 top-1/2 z-10 flex h-5 w-7 -translate-y-1/2 items-center justify-center text-slate2">
          <ChevronDown size={16} />
        </span>
        {open && !disabled && (
          <div
            role="listbox"
            className="absolute inset-x-0 top-full z-20 mt-1 max-h-56 overflow-y-auto rounded-xl border border-line bg-white p-1 shadow-lg"
          >
            <input
              autoFocus
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={`Cari ${label.toLowerCase()}...`}
              className="mb-1.5 w-full rounded-lg border border-line bg-[#F8F8F3] px-3 py-2.5 text-sm text-navy outline-none focus:border-navy focus:ring-2 focus:ring-lime"
              onClick={(event) => event.stopPropagation()}
            />
            {filteredOptions.map((option) => (
              <button
                key={typeof option === "string" ? option : option.value}
                type="button"
                role="option"
                aria-selected={value === (typeof option === "string" ? option : option.value)}
                onClick={() => choose(option)}
                className="flex w-full items-center rounded-lg px-3 py-2 text-left text-sm text-navy hover:bg-mint"
              >
                {typeof option === "string" ? option : option.label}
              </button>
            ))}
            {loading && <p className="px-3 py-2 text-sm text-slate2">Memuat data...</p>}
            {!loading && filteredOptions.length === 0 && <p className="px-3 py-2 text-sm text-slate2">Data tidak ditemukan.</p>}
          </div>
        )}
      </span>
    </label>
  );
}


function RegionField({ label, name, value, onChange, disabled, parentCode }) {
  const [query, setQuery] = useState(value || "");
  const [options, setOptions] = useState([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => setQuery(value || ""), [value]);
  useEffect(() => {
    if (!supabase || disabled || query.trim().length < 3 || (name !== "province" && !parentCode)) {
      setOptions([]);
      return undefined;
    }
    const timer = setTimeout(async () => {
      setLoading(true);
      let request = supabase.from("regions").select("code, name").eq("level", name === "province" ? "province" : name === "city" ? "city" : "district").ilike("name", `%${query.trim()}%`).order("name").limit(10);
      if (parentCode) request = request.eq("parent_code", parentCode);
      const { data } = await request;
      setOptions(data || []);
      setLoading(false);
    }, 300);
    return () => clearTimeout(timer);
  }, [query, name, parentCode, disabled]);

  return (
    <label className="relative block">
      <span className="font-body text-sm font-bold text-navy">{label}</span>
      <div className="relative mt-2">
        <input
          value={query}
          disabled={disabled}
          onChange={(event) => { setQuery(event.target.value); onChange({ target: { name, value: toTitleCase(event.target.value), code: "" } }); setOpen(true); }}
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 150)}
          placeholder={disabled ? "Pilih wilayah sebelumnya" : "Ketik minimal 3 karakter..."}
          autoComplete="off"
          className={`${inputClass} !mt-0 ${disabled ? "cursor-not-allowed opacity-60" : ""}`}
        />
        {open && !disabled && query.trim().length >= 3 && (loading || options.length > 0) && (
          <div className="absolute left-0 right-0 top-full z-20 mt-1 max-h-56 overflow-y-auto rounded-xl border border-line bg-white p-1 shadow-lg">
            {loading ? <p className="px-3 py-2 text-sm text-slate2">Mencari...</p> : options.map((option) => <button key={option.code} type="button" onMouseDown={() => { setQuery(option.name); onChange({ target: { name, value: option.name, code: option.code } }); setOpen(false); }} className="flex w-full items-center rounded-lg px-3 py-2 text-left text-sm text-navy hover:bg-mint">{option.name}</button>)}
          </div>
        )}
      </div>
    </label>
  );
}

export default function Register() {
  useSeo({
    title: "Daftar Akun TurkiUp | TurkiUp",
    description: "Buat akun gratis TurkiUp untuk menyimpan kampus favorit dan reminder jadwal pendaftaran.",
    noindex: true,
  });
  const [form, setForm] = useState(INITIAL_FORM);
  const [submitted, setSubmitted] = useState(false);
  const [registrationLoading, setRegistrationLoading] = useState(false);
  const [registrationError, setRegistrationError] = useState("");
  const [temporaryPassword, setTemporaryPassword] = useState("");
  const [whatsappCode, setWhatsappCode] = useState("");
  const [whatsappVerified, setWhatsappVerified] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [otpLoading, setOtpLoading] = useState(false);
  const navigate = useNavigate();
  const [regionCodes, setRegionCodes] = useState({ province: "", city: "", district: "" });
  const update = (event) => {
    const { name, value, type, checked } = event.target;
    const nextValue = type === "checkbox" ? checked : value;
    setForm((current) => ({
      ...current,
      [name]: type === "checkbox" ? checked : titleCaseFields.has(name) ? toTitleCase(nextValue) : nextValue,
    }));
  };

  useEffect(() => {
    setRegionCodes({ province: "", city: "", district: "" });
    setForm((current) => ({ ...current, province: "", city: "", district: "" }));
  }, [form.country]);

  const updateRegion = (event) => {
    const { name, value, code } = event.target;
    const resets = {
      province: { city: "", district: "", village: "" },
      city: { district: "", village: "" },
      district: { village: "" },
    };
    setForm((current) => ({ ...current, [name]: value, ...(resets[name] || {}) }));
    setRegionCodes((current) => ({ ...current, [name]: code || "", ...(name === "province" ? { city: "", district: "" } : name === "city" ? { district: "" } : {}) }));
  };

  const updateVillage = (event) => {
    const value = toTitleCase(event.target.value);
    setForm((current) => ({ ...current, village: value }));
  };

  const requestOtp = async () => {
    if (!supabase || form.phone.length < 7) return;
    setOtpLoading(true); setRegistrationError("");
    const { data, error } = await supabase.functions.invoke("request-whatsapp-otp", { body: { phone: `${form.phoneCode || "+62"}${form.phone}` } });
    if (error || data?.error) setRegistrationError(data?.error || error.message); else setOtpSent(true);
    setOtpLoading(false);
  };
  const verifyOtp = async () => {
    if (!supabase || !/^\d{4}$/.test(whatsappCode)) return;
    setOtpLoading(true); setRegistrationError("");
    const { data, error } = await supabase.functions.invoke("request-whatsapp-otp", { body: { action: "verify", phone: `${form.phoneCode || "+62"}${form.phone}`, code: whatsappCode } });
    if (error || data?.error) setRegistrationError(data?.error || error.message); else setWhatsappVerified(true);
    setOtpLoading(false);
  };

  const submit = async (event) => {
    event.preventDefault();
    setSubmitted(true);
    setRegistrationError("");
    if (!formReady || !whatsappVerified || !supabase) {
      if (!supabase) setRegistrationError("Layanan pendaftaran belum terhubung. Silakan hubungi admin TurkiUp.");
      else if (!whatsappVerified) setRegistrationError("Verifikasi nomor WhatsApp terlebih dahulu.");
      return;
    }
    setRegistrationLoading(true);
    const password = "TurkiUp2026";
    try {
      const { data: authData, error: authError } = await supabase.functions.invoke("register-user", { body: { ...form, phone: `${form.phoneCode || "+62"}${form.phone}`, postal_code: form.postalCode, school_city: form.schoolCity, education_status: form.educationStatus, other_source: form.sourceOther } });
      if (authError || authData?.error) throw new Error(authData?.error || authError?.message || "Pendaftaran gagal");
      setTemporaryPassword(authData.password || password);
      setSubmitted(false);
    } catch (error) {
      setRegistrationError(error.message);
    } finally {
      setRegistrationLoading(false);
    }
  };
  const locationFieldsReady =
    form.country === "Indonesia"
      ? Boolean(form.province && form.city && form.district)
      : Boolean(form.province && form.city && form.district);
  const missingFields = requiredFields.filter(
    (field) => !String(form[field] || "").trim(),
  );
  const hasValidEmail = emailPattern.test(form.email.trim());
  const formReady =
    missingFields.length === 0 &&
    locationFieldsReady &&
    form.phone.length >= 7 &&
    whatsappVerified &&
    form.personalData &&
    form.marketing &&
    hasValidEmail &&
    (form.source !== "Lainnya" || form.sourceOther.trim());
  const validationMessages = [
    ...missingFields.map((field) => ({
      name: field,
      message: `${{
        name: "Nama",
        gender: "Jenis Kelamin",
        phone: "No. WhatsApp",
        email: "Email",
        country: "Negara",
        address: "Alamat Lengkap",
        province: "Provinsi",
        city: "Kota/Kabupaten",
        district: "Kecamatan",
        village: "Kelurahan/Desa",
        school: "Nama Sekolah/Universitas",
        schoolCity: "Kota Sekolah/Universitas",
        educationStatus: "Status Pendidikan",
        intake: "Target Intake",
        level: "Jenjang",
        source: "Sumber informasi",
      }[field] || field} wajib diisi.`,
    })),
    ...(form.phone && form.phone.length < 7
      ? [{ name: "phone", message: "No. WhatsApp minimal 7 digit." }]
      : []),
    ...(form.email && !hasValidEmail
      ? [{ name: "email", message: "Format email belum valid." }]
      : []),
    ...(!form.personalData
      ? [{ name: "personalData", message: "Persetujuan data pribadi wajib dicentang." }]
      : []),
    ...(!form.marketing
      ? [{ name: "marketing", message: "Persetujuan informasi/promosi wajib dicentang." }]
      : []),
    ...(form.source === "Lainnya" && !form.sourceOther.trim()
      ? [{ name: "sourceOther", message: "Sumber lainnya wajib diisi." }]
      : []),
  ];

  return (
    <main className="min-h-screen bg-paper px-5 py-8 text-navy sm:px-8 lg:px-12">
      <div className="mx-auto max-w-[1100px]">
        <Link
          to="/"
          className="inline-flex items-center gap-2 font-body text-sm font-bold text-slate2 transition-colors hover:text-navy"
        >
          <ArrowLeft size={16} /> Kembali ke beranda
        </Link>
        <div className="mt-8 grid gap-8 lg:grid-cols-[0.7fr_1.3fr] lg:gap-14">
          <div className="lg:sticky lg:top-8 lg:self-start">
            <div className="inline-flex rounded-2xl bg-navy p-3 text-lime">
              <UserPlus size={22} />
            </div>
            <p className="mt-6 font-body text-xs font-bold uppercase tracking-[0.16em] text-orange">
              Buat akun TurkiUp
            </p>
            <h1 className="mt-3 font-display text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
              Mulai perjalanan kuliahmu.
            </h1>
            <p className="mt-5 max-w-md font-body text-base leading-relaxed text-slate2">
              Lengkapi data berikut agar kami dapat membantu menemukan kampus,
              jurusan, dan jadwal pendaftaran yang sesuai.
            </p>
            <div className="mt-8 space-y-3 font-body text-sm text-slate2">
              <p className="flex items-center gap-3">
                <span className="grid h-7 w-7 place-items-center rounded-full bg-lime text-navy">
                  <Check size={14} />
                </span>
                Data tersimpan dengan aman
              </p>
              <p className="flex items-center gap-3">
                <span className="grid h-7 w-7 place-items-center rounded-full bg-lime text-navy">
                  <Check size={14} />
                </span>
                Reminder pendaftaran yang relevan
              </p>
            </div>
          </div>
          <form
            onSubmit={submit}
            className="rounded-[28px] border border-line bg-white p-5 shadow-[0_20px_60px_-35px_rgba(11,13,26,0.5)] sm:p-8"
          >
            <section>
              <h2 className="font-display text-2xl font-bold">Tentang Kamu</h2>
              <p className="mt-1 text-sm text-slate2">
                Informasi kontak dan alamat tempat tinggal.
              </p>
              <div className="mt-6 grid gap-5 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <Field
                    label="Nama"
                    name="name"
                    value={form.name}
                    onChange={update}
                    placeholder="Nama lengkap"
                  />
                </div>
                <SelectField
                  label="Jenis Kelamin"
                  name="gender"
                  value={form.gender}
                  onChange={update}
                  options={["Laki-laki", "Perempuan"]}
                />
                <PhoneField value={form.phone} onChange={update} />
                <Field
                  label="Email"
                  name="email"
                  value={form.email}
                  onChange={update}
                  type="email"
                  placeholder="nama@email.com"
                />
                <CountryField value={form.country} onChange={update} />
                <div className="sm:col-span-2">
                  <Field
                    label="Alamat Lengkap"
                    name="address"
                    value={form.address}
                    onChange={update}
                    placeholder="Jalan, nomor rumah, RT/RW"
                  />
                </div>
                {form.country === "Indonesia" ? (
                  <>
                    <RegionField
                      label="Provinsi"
                      name="province"
                      value={form.province}
                      onChange={updateRegion}
                    />
                    <RegionField
                      label="Kota/Kabupaten"
                      name="city"
                      value={form.city}
                      onChange={updateRegion}
                      disabled={!regionCodes.province}
                      parentCode={regionCodes.province}
                    />
                    <RegionField
                      label="Kecamatan"
                      name="district"
                      value={form.district}
                      onChange={updateRegion}
                      disabled={!regionCodes.city}
                      parentCode={regionCodes.city}
                    />
                  </>
                ) : (
                  <>
                    <Field
                      label="Provinsi"
                      name="province"
                      value={form.province}
                      onChange={update}
                      placeholder="Masukkan provinsi"
                    />
                    <Field
                      label="Kota/Kabupaten"
                      name="city"
                      value={form.city}
                      onChange={update}
                      placeholder="Masukkan kota/kabupaten"
                    />
                    <Field
                      label="Kecamatan"
                      name="district"
                      value={form.district}
                      onChange={update}
                      placeholder="Masukkan kecamatan"
                    />
                  </>
                )}
                <Field
                  label="Kelurahan/Desa"
                  name="village"
                  value={form.village}
                  onChange={updateVillage}
                  placeholder="Masukkan kelurahan/desa"
                />
                <Field
                  label="RT"
                  name="rt"
                  value={form.rt}
                  onChange={update}
                  optional
                  placeholder="Contoh: 001"
                />
                <Field
                  label="RW"
                  name="rw"
                  value={form.rw}
                  onChange={update}
                  optional
                  placeholder="Contoh: 002"
                />
                <Field
                  label="Kode Pos"
                  name="postalCode"
                  value={form.postalCode}
                  onChange={update}
                  optional
                  placeholder="Contoh: 40123"
                />
              </div>
            </section>
            <section className="mt-10 border-t border-line pt-8">
              <h2 className="font-display text-2xl font-bold">
                Latar belakang pendidikan
              </h2>
              <p className="mt-1 text-sm text-slate2">
                Bantu kami memahami rencana studimu.
              </p>
              <div className="mt-6 grid gap-5 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <Field
                    label="Nama Sekolah/Universitas"
                    name="school"
                    value={form.school}
                    onChange={update}
                    placeholder="Nama sekolah atau universitas"
                  />
                </div>
                <Field
                  label="Kota Sekolah/Universitas"
                  name="schoolCity"
                  value={form.schoolCity}
                  onChange={update}
                  placeholder="Contoh: Bandung"
                />
                <SelectField
                  label="Status Pendidikan"
                  name="educationStatus"
                  value={form.educationStatus}
                  onChange={update}
                  options={[
                    "Siswa SMA/MA",
                    "Lulusan SMA/MA",
                    "Mahasiswa",
                    "Lulusan S1",
                    "Lainnya",
                  ]}
                />
                <SelectField
                  label="Target Intake"
                  name="intake"
                  value={form.intake}
                  onChange={update}
                  options={[
                    "Fall 2026",
                    "Spring 2027",
                    "Fall 2027",
                    "Belum menentukan",
                  ]}
                />
                <SelectField
                  label="Jenjang"
                  name="level"
                  value={form.level}
                  onChange={update}
                  options={["S1", "S2", "S3", "Program bahasa"]}
                />
              </div>
            </section>
            <section className="mt-10 border-t border-line pt-8">
              <h2 className="font-display text-2xl font-bold">Bantu Kami Berkembang</h2>
              <div className="mt-6 grid gap-5 sm:grid-cols-2">
                <SelectField
                  label="Tau TurkiUp dari mana?"
                  name="source"
                  value={form.source}
                  onChange={update}
                  options={[
                    "Instagram",
                    "TikTok",
                    "Website",
                    "Teman",
                    "YouTube",
                    "Pencarian Google",
                    "Lainnya",
                  ]}
                />
                {form.source === "Lainnya" && (
                  <Field
                    label="Sumber lainnya"
                    name="sourceOther"
                    value={form.sourceOther}
                    onChange={update}
                    required
                    placeholder="Tuliskan sumber lainnya"
                  />
                )}
              </div>
            </section>
            <section className="mt-10 border-t border-line pt-8">
              <h2 className="font-display text-2xl font-bold">Persetujuan</h2>
              <div className="mt-5 space-y-4">
                {[
                  [
                    "personalData",
                    "Saya menyetujui pemrosesan data pribadi saya untuk pembuatan dan pengelolaan akun TurkiUp.",
                  ],
                  [
                    "marketing",
                    "Saya bersedia menerima informasi, promo, berita, dan penawaran TurkiUp melalui WhatsApp/email.",
                  ],
                ].map(([name, text]) => (
                  <label
                    key={name}
                    className="flex cursor-pointer gap-3 text-sm leading-relaxed text-slate2"
                  >
                    <input
                      type="checkbox"
                      name={name}
                      checked={form[name]}
                      onChange={update}
                      className="mt-1 h-4 w-4 shrink-0 accent-navy"
                      required
                    />{" "}
                    <span>{text}</span>
                  </label>
                ))}
              </div>
            </section>
            <div className="mt-5 rounded-2xl border border-line bg-[#F8F8F3] p-4"><p className="text-sm font-bold">Verifikasi WhatsApp</p><p className="mt-1 text-xs text-slate2">Kami akan mengirim kode 4 angka ke nomor yang dimasukkan.</p><div className="mt-3 flex flex-col gap-2 sm:flex-row"><button type="button" onClick={requestOtp} disabled={otpLoading || form.phone.length < 7} className="rounded-full bg-navy px-4 py-2 text-xs font-bold text-lime disabled:opacity-50">{otpLoading ? "Mengirim..." : otpSent ? "Kirim ulang kode" : "Kirim kode WhatsApp"}</button><input inputMode="numeric" maxLength="4" value={whatsappCode} onChange={(event) => setWhatsappCode(event.target.value.replace(/\D/g, ""))} placeholder="4 digit kode" className="min-w-0 flex-1 rounded-full border border-line bg-white px-4 py-2 text-center text-sm tracking-[0.3em]" /><button type="button" onClick={verifyOtp} disabled={!otpSent || otpLoading || whatsappCode.length !== 4} className="rounded-full border border-navy px-4 py-2 text-xs font-bold text-navy disabled:opacity-50">Verifikasi</button></div>{whatsappVerified && <p className="mt-2 text-xs font-bold text-green-700">Nomor WhatsApp terverifikasi.</p>}</div>
            {!formReady && (
              <div className="mt-6 rounded-xl bg-orange/10 px-4 py-3 text-sm text-navy">
                <p className="font-bold">Lengkapi data berikut sebelum membuat akun:</p>
                <ul className="mt-2 list-disc space-y-1 pl-5">
                  {validationMessages.map((item) => (
                    <li key={item.name}>{item.message}</li>
                  ))}
                </ul>
              </div>
            )}
            <button
              type="submit"
              disabled={!formReady || registrationLoading}
              className="mt-8 w-full rounded-full bg-navy px-6 py-4 font-body text-sm font-bold text-lime transition-transform duration-300 hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {registrationLoading ? "Membuat akun..." : "Buat Akun TurkiUp"}
            </button>
            {registrationError && <p className="mt-4 rounded-xl bg-orange/10 p-4 text-center text-sm font-bold text-orange">{registrationError}</p>}
            {temporaryPassword && (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy/60 px-5 backdrop-blur-sm" role="dialog" aria-modal="true" aria-labelledby="registration-success-title">
                <div className="w-full max-w-md rounded-3xl bg-mint p-6 text-center text-navy shadow-2xl">
                  <p id="registration-success-title" className="text-lg font-bold">Akun berhasil dibuat.</p>
                  <p className="mt-2 text-sm">Silakan cek WhatsApp Anda untuk mendapatkan informasi akses akun TurkiUp.</p>
                  <button type="button" onClick={() => navigate("/login")} className="mt-5 rounded-full bg-navy px-5 py-3 text-xs font-bold text-lime">Masuk ke akun</button>
                </div>
              </div>
            )}
          </form>
        </div>
      </div>
    </main>
  );
}

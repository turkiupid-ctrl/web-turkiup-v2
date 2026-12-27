import { useEffect, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Copy,
  ExternalLink,
  Eye,
  FileText,
  ImagePlus,
  Pencil,
  Plus,
  Search,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { supabase } from "../../lib/supabaseClient";
import { NEWS, formatDate, readTime } from "../../data/news";
import { ArticleBody } from "../../components/news/ArticleBody";
import { AdminSelectField } from "../components/AdminFormFields";

const NEWS_CATEGORIES = ["Beasiswa", "Asrama", "Kampus", "Tips", "Pengumuman"];
const DEFAULT_IMAGES = [
  { label: "Ilustrasi YTB", path: "/images/news_ytb.webp" },
  { label: "Ilustrasi Asrama", path: "/images/news_asrama.webp" },
];

const BLOCK_META = {
  lead: { label: "Paragraf Pembuka", hint: "Teks pengantar besar di awal artikel. Gunakan **teks** untuk cetak tebal." },
  p: { label: "Paragraf", hint: "Paragraf isi standar. Gunakan **teks** untuk cetak tebal." },
  h2: { label: "Subjudul (H2)", hint: "Judul bagian di dalam artikel." },
  ol: { label: "Daftar Bernomor", hint: "Daftar langkah atau poin bernomor. Mendukung **teks** tebal." },
  ul: { label: "Daftar Berpoin", hint: "Daftar poin dengan tanda titik (bullet). Mendukung **teks** tebal." },
  links: { label: "Kartu Link (2 Kolom)", hint: "Grid kartu tautan eksternal dengan judul, deskripsi, dan URL." },
  stats: { label: "Statistik (3 Kolom)", hint: "Kotak angka sorotan (mis. 200.000 Pendaftar)." },
  note: { label: "Kotak Catatan", hint: "Kotak info beraksen oranye. Gunakan **Perhatian:** di awal bila perlu." },
  quote: { label: "Kutipan (Quote)", hint: "Kutipan besar bergaya tulisan tangan dengan garis lime." },
  image: { label: "Gambar", hint: "Sisipkan gambar di dalam isi berita dengan keterangan opsional." },
  video: { label: "Video / YouTube", hint: "Tempel link YouTube (watch, youtu.be, shorts) atau URL file video (.mp4)." },
  ad: { label: "Iklan / Banner", hint: "Upload gambar iklan dengan link tujuan (otomatis buka tab baru saat diklik)." },
};

const createEmptyBlock = (type) => {
  if (type === "ol" || type === "ul") return { type, items: [""] };
  if (type === "links") return { type, items: [{ title: "", desc: "", href: "" }] };
  if (type === "stats") {
    return {
      type,
      items: [
        { value: "", label: "" },
        { value: "", label: "" },
        { value: "", label: "" },
      ],
    };
  }
  if (type === "image") return { type, src: "", alt: "", caption: "" };
  if (type === "video") return { type, src: "", caption: "" };
  if (type === "ad") return { type, src: "", href: "", alt: "" };
  return { type, text: "" };
};

const slugify = (value) =>
  String(value || "")
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const todayISO = () => new Date().toISOString().slice(0, 10);

const parseQuickTextToBlocks = (rawText, firstAsLead = true) => {
  const lines = String(rawText || "").replace(/\r\n/g, "\n").split("\n");
  const blocks = [];
  let paragraphLines = [];
  let olItems = [];
  let ulItems = [];
  let linkItems = [];
  let usedLead = !firstAsLead;

  const flushParagraph = () => {
    const text = paragraphLines.join(" ").trim();
    paragraphLines = [];
    if (!text) return;
    if (!usedLead) {
      blocks.push({ type: "lead", text });
      usedLead = true;
    } else {
      blocks.push({ type: "p", text });
    }
  };

  const flushOl = () => {
    if (!olItems.length) return;
    blocks.push({ type: "ol", items: olItems });
    olItems = [];
  };

  const flushUl = () => {
    if (!ulItems.length) return;
    blocks.push({ type: "ul", items: ulItems });
    ulItems = [];
  };

  const flushLinks = () => {
    if (!linkItems.length) return;
    blocks.push({ type: "links", items: linkItems });
    linkItems = [];
  };

  lines.forEach((rawLine) => {
    const line = rawLine.trim();
    if (!line) {
      flushParagraph();
      flushOl();
      flushUl();
      flushLinks();
      return;
    }
    if (line.startsWith("## ")) {
      flushParagraph();
      flushOl();
      flushUl();
      flushLinks();
      blocks.push({ type: "h2", text: line.slice(3).trim() });
      return;
    }
    if (/^\d+\.\s+/.test(line)) {
      flushParagraph();
      flushUl();
      flushLinks();
      olItems.push(line.replace(/^\d+\.\s+/, "").trim());
      return;
    }
    if (/^[-*]\s+/.test(line)) {
      flushParagraph();
      flushOl();
      flushLinks();
      ulItems.push(line.replace(/^[-*]\s+/, "").trim());
      return;
    }
    if (line.startsWith("> ")) {
      flushParagraph();
      flushOl();
      flushUl();
      flushLinks();
      blocks.push({ type: "quote", text: line.slice(2).trim() });
      return;
    }
    if (line.startsWith("! ")) {
      flushParagraph();
      flushOl();
      flushUl();
      flushLinks();
      blocks.push({ type: "note", text: line.slice(2).trim() });
      return;
    }
    const imgMatch = line.match(/^\[gambar:\s*([^|\]]+)(?:\|\s*([^\]]*))?\]$/i);
    if (imgMatch) {
      flushParagraph();
      flushOl();
      flushUl();
      flushLinks();
      blocks.push({
        type: "image",
        src: imgMatch[1].trim(),
        alt: "",
        caption: (imgMatch[2] || "").trim(),
      });
      return;
    }
    const vidMatch = line.match(/^\[(?:video|youtube):\s*([^|\]]+)(?:\|\s*([^\]]*))?\]$/i);
    if (vidMatch) {
      flushParagraph();
      flushOl();
      flushUl();
      flushLinks();
      blocks.push({
        type: "video",
        src: vidMatch[1].trim(),
        caption: (vidMatch[2] || "").trim(),
      });
      return;
    }
    const statsMatch = line.match(/^\[statistik:\s*([^\]]+)\]$/i);
    if (statsMatch) {
      flushParagraph();
      flushOl();
      flushUl();
      flushLinks();
      const items = statsMatch[1]
        .split("|")
        .map((pair) => {
          const [value, label] = pair.split("=");
          return { value: (value || "").trim(), label: (label || "").trim() };
        })
        .filter((item) => item.value && item.label);
      if (items.length) blocks.push({ type: "stats", items });
      return;
    }
    const linkMatch = line.match(/^\[link:\s*([^|\]]+)\|\s*([^|\]]+)\|\s*([^\]]+)\]$/i);
    if (linkMatch) {
      flushParagraph();
      flushOl();
      flushUl();
      linkItems.push({
        title: linkMatch[1].trim(),
        desc: linkMatch[2].trim(),
        href: linkMatch[3].trim(),
      });
      return;
    }
    flushOl();
    flushUl();
    flushLinks();
    paragraphLines.push(line);
  });

  flushParagraph();
  flushOl();
  flushUl();
  flushLinks();
  return blocks;
};

const QUICK_TEMPLATES = [
  {
    label: "Template Beasiswa",
    blocks: () => [
      { type: "lead", text: "Ringkasan pembuka berita beasiswa..." },
      { type: "h2", text: "Informasi Utama" },
      { type: "p", text: "Paragraf penjelasan lengkap mengenai **program beasiswa** dan jadwalnya." },
      {
        type: "stats",
        items: [
          { value: "100%", label: "Beasiswa" },
          { value: "30+", label: "Universitas" },
          { value: "1 Tahun", label: "Kelas Bahasa" },
        ],
      },
      { type: "h2", text: "Cara Pendaftaran" },
      { type: "ol", items: ["Siapkan dokumen persyaratan.", "Daftar melalui portal resmi."] },
      {
        type: "links",
        items: [{ title: "Portal Resmi", desc: "Akses halaman pendaftaran", href: "https://" }],
      },
      { type: "quote", text: "Persiapan yang matang adalah kunci keberhasilan." },
    ],
  },
  {
    label: "Template Panduan / Info",
    blocks: () => [
      { type: "lead", text: "Pengantar singkat mengenai topik panduan ini..." },
      { type: "p", text: "Penjelasan detail untuk membantu calon mahasiswa mempersiapkan studi di Turki." },
      { type: "h2", text: "Daftar Tautan Penting" },
      {
        type: "links",
        items: [{ title: "Sumber Informasi", desc: "Keterangan singkat tautan", href: "https://" }],
      },
      { type: "note", text: "**Perhatian:** Pastikan selalu mengecek informasi terbaru di situs resmi." },
    ],
  },
];

const createInitialForm = () => ({
  title: "",
  slug: "",
  category: "Beasiswa",
  author: "Tim TurkiUp",
  date: todayISO(),
  img: "/images/news_ytb.webp",
  excerpt: "",
  status: "Terbit",
  body: [createEmptyBlock("lead"), createEmptyBlock("p")],
});

const sanitizeBody = (blocks) =>
  (blocks || [])
    .map((block) => {
      if (block.type === "ol" || block.type === "ul") {
        const items = (block.items || []).map((item) => item.trim()).filter(Boolean);
        return items.length ? { type: block.type, items } : null;
      }
      if (block.type === "links") {
        const items = (block.items || [])
          .map((item) => ({
            title: (item.title || "").trim(),
            desc: (item.desc || "").trim(),
            href: (item.href || "").trim(),
          }))
          .filter((item) => item.title && item.href);
        return items.length ? { type: "links", items } : null;
      }
      if (block.type === "stats") {
        const items = (block.items || [])
          .map((item) => ({
            value: (item.value || "").trim(),
            label: (item.label || "").trim(),
          }))
          .filter((item) => item.value && item.label);
        return items.length ? { type: "stats", items } : null;
      }
      if (block.type === "image") {
        const src = (block.src || "").trim();
        if (!src) return null;
        return {
          type: "image",
          src,
          alt: (block.alt || "").trim(),
          caption: (block.caption || "").trim(),
        };
      }
      if (block.type === "video") {
        const src = (block.src || "").trim();
        if (!src) return null;
        return {
          type: "video",
          src,
          caption: (block.caption || "").trim(),
        };
      }
      if (block.type === "ad") {
        const src = (block.src || "").trim();
        if (!src) return null;
        return {
          type: "ad",
          src,
          href: (block.href || "").trim(),
          alt: (block.alt || "").trim(),
        };
      }
      const text = (block.text || "").trim();
      return text ? { type: block.type, text } : null;
    })
    .filter(Boolean);

function ArticlePreviewModal({ article, onClose }) {
  if (!article) return null;
  return (
    <div
      className="fixed inset-0 z-[70] grid place-items-center bg-navy/60 p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Preview artikel berita"
    >
      <div
        data-lenis-prevent
        className="max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-3xl bg-paper text-navy shadow-2xl"
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-line bg-white/95 px-6 py-4 backdrop-blur">
          <div>
            <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-orange">
              Preview Tampilan Publik
            </p>
            <p className="font-display text-sm font-bold text-navy">
              /berita/{article.slug || "slug-artikel"}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="grid h-9 w-9 place-items-center rounded-full border border-line text-slate2 hover:border-navy hover:text-navy"
            aria-label="Tutup preview"
          >
            <X size={16} />
          </button>
        </div>
        <div className="px-5 py-10 sm:px-10">
          <header className="mx-auto max-w-[820px] text-center">
            <span className="inline-block rounded-full bg-lime px-3 py-1 font-body text-[11px] font-bold uppercase tracking-[0.12em] text-navy">
              {article.category || "Beasiswa"}
            </span>
            <h1 className="mt-5 font-display text-[30px] font-bold leading-[1.08] tracking-tight text-navy sm:text-5xl">
              {article.title || "Judul Artikel"}
            </h1>
            <p className="mt-5 flex flex-wrap items-center justify-center gap-3 font-body text-sm text-slate2">
              <span>{article.author || "Tim TurkiUp"}</span>
              <span className="h-1 w-1 rounded-full bg-orange" />
              <span>{article.date ? formatDate(article.date) : "-"}</span>
              <span className="h-1 w-1 rounded-full bg-orange" />
              <span>{readTime({ body: article.body || [] })} menit baca</span>
            </p>
          </header>
          {article.img && (
            <div className="relative mx-auto mt-8 aspect-[16/9] max-w-[920px] overflow-hidden rounded-[24px] bg-navy">
              <img
                src={article.img}
                alt={article.title}
                className="h-full w-full object-cover object-top"
              />
            </div>
          )}
          <div className="mx-auto mt-10 max-w-[720px]">
            <ArticleBody blocks={sanitizeBody(article.body)} />
          </div>
        </div>
      </div>
    </div>
  );
}

export default function NewsPage() {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(Boolean(supabase));
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("Semua");
  const [statusFilter, setStatusFilter] = useState("Semua");

  const [modalOpen, setModalOpen] = useState(false);
  const [modalTab, setModalTab] = useState("form");
  const [editingId, setEditingId] = useState(null);
  const [slugTouched, setSlugTouched] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(createInitialForm);
  const [previewArticle, setPreviewArticle] = useState(null);
  const [uploadingTarget, setUploadingTarget] = useState(null);
  const [quickWriteOpen, setQuickWriteOpen] = useState(false);
  const [quickText, setQuickText] = useState("");

  const uploadNewsImage = async (file, targetKey) => {
    if (!file) return "";
    if (!file.type.startsWith("image/")) {
      setError("File harus berupa gambar.");
      return "";
    }
    if (file.size > 1024 * 1024) {
      setError("Ukuran gambar maksimal 1 MB.");
      return "";
    }
    setUploadingTarget(targetKey);
    setError("");
    try {
      if (supabase && process.env.REACT_APP_R2_UPLOAD_URL) {
        const sessionResult = await supabase.auth.getSession();
        const token = sessionResult.data.session?.access_token;
        if (token) {
          const extension = file.name.includes(".")
            ? file.name.slice(file.name.lastIndexOf("."))
            : "";
          const uploadFileName = `news-${slugify(form.slug || form.title || "artikel")}-${Date.now()}${extension}`;
          const response = await fetch(process.env.REACT_APP_R2_UPLOAD_URL, {
            method: "PUT",
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": file.type,
              "X-File-Name": uploadFileName,
              "X-Upload-Folder": "news/images",
            },
            body: file,
          });
          const result = await response.json();
          if (!response.ok) throw new Error(result.error || "Gagal mengupload gambar ke R2");
          return result.publicUrl;
        }
      }
      return await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(typeof reader.result === "string" ? reader.result : "");
        reader.onerror = () => reject(new Error("Gagal membaca file gambar"));
        reader.readAsDataURL(file);
      });
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "Gagal memproses gambar.");
      return "";
    } finally {
      setUploadingTarget(null);
    }
  };

  const loadArticles = async () => {
    if (!supabase) {
      setLoading(false);
      return;
    }
    setLoading(true);
    const { data, error: queryError } = await supabase
      .from("news")
      .select("*")
      .order("date", { ascending: false })
      .order("created_at", { ascending: false });
    if (queryError) {
      setError(`Data berita belum dapat dimuat (${queryError.message}). Pastikan tabel public.news dari news.sql sudah dibuat di Supabase.`);
    } else {
      setError("");
      setArticles(data || []);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadArticles();
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setSlugTouched(false);
    setModalTab("form");
    setForm(createInitialForm());
    setModalOpen(true);
  };

  const openEdit = (article) => {
    setEditingId(article.id);
    setSlugTouched(true);
    setModalTab("form");
    setForm({
      title: article.title || "",
      slug: article.slug || "",
      category: article.category || "Beasiswa",
      author: article.author || "Tim TurkiUp",
      date: article.date ? String(article.date).slice(0, 10) : todayISO(),
      img: article.img || "/images/news_ytb.webp",
      excerpt: article.excerpt || "",
      status: article.status || "Terbit",
      body: Array.isArray(article.body) && article.body.length
        ? JSON.parse(JSON.stringify(article.body))
        : [createEmptyBlock("lead")],
    });
    setModalOpen(true);
  };

  const duplicateFromStatic = (article) => {
    setEditingId(null);
    setSlugTouched(false);
    setModalTab("form");
    setForm({
      title: `${article.title} (Salinan)`,
      slug: `${article.slug}-salinan`,
      category: article.category || "Beasiswa",
      author: article.author || "Tim TurkiUp",
      date: todayISO(),
      img: article.img || "/images/news_ytb.webp",
      excerpt: article.excerpt || "",
      status: "Draft",
      body: JSON.parse(JSON.stringify(article.body || [])),
    });
    setModalOpen(true);
  };

  const handleTitleChange = (value) => {
    setForm((prev) => ({
      ...prev,
      title: value,
      slug: slugTouched ? prev.slug : slugify(value),
    }));
  };

  const addBlock = (type) => {
    setForm((prev) => ({
      ...prev,
      body: [...prev.body, createEmptyBlock(type)],
    }));
  };

  const updateBlock = (index, updater) => {
    setForm((prev) => ({
      ...prev,
      body: prev.body.map((block, i) => (i === index ? updater(block) : block)),
    }));
  };

  const moveBlock = (index, direction) => {
    setForm((prev) => {
      const target = index + direction;
      if (target < 0 || target >= prev.body.length) return prev;
      const next = [...prev.body];
      const [item] = next.splice(index, 1);
      next.splice(target, 0, item);
      return { ...prev, body: next };
    });
  };

  const removeBlock = (index) => {
    setForm((prev) => ({
      ...prev,
      body: prev.body.filter((_, i) => i !== index),
    }));
  };

  const saveArticle = async (event) => {
    event.preventDefault();
    if (!form.title.trim()) return;
    if (!supabase) {
      setError("Supabase belum dikonfigurasi.");
      return;
    }
    const cleanSlug = slugify(form.slug || form.title);
    if (!cleanSlug) {
      setError("Slug artikel tidak boleh kosong.");
      return;
    }
    setSaving(true);
    setError("");
    const payload = {
      title: form.title.trim(),
      slug: cleanSlug,
      category: form.category.trim() || "Beasiswa",
      author: form.author.trim() || "Tim TurkiUp",
      date: form.date || todayISO(),
      img: form.img.trim() || "/images/news_ytb.webp",
      excerpt: form.excerpt.trim(),
      status: form.status,
      body: sanitizeBody(form.body),
      updated_at: new Date().toISOString(),
    };

    const result =
      editingId === null
        ? await supabase.from("news").insert(payload).select().single()
        : await supabase.from("news").update(payload).eq("id", editingId).select().single();

    setSaving(false);
    if (result.error) {
      setError(`Berita tidak dapat disimpan: ${result.error.message}`);
      return;
    }

    setArticles((items) =>
      editingId === null
        ? [result.data, ...items]
        : items.map((item) => (item.id === editingId ? result.data : item)),
    );
    setModalOpen(false);
  };

  const deleteArticle = async (article) => {
    if (!supabase) return;
    if (!window.confirm(`Hapus berita "${article.title}"?`)) return;
    const { error: deleteError } = await supabase.from("news").delete().eq("id", article.id);
    if (deleteError) {
      setError(`Berita tidak dapat dihapus: ${deleteError.message}`);
      return;
    }
    setArticles((items) => items.filter((item) => item.id !== article.id));
  };

  const filterCategories = [
    "Semua",
    ...Array.from(new Set([...NEWS_CATEGORIES, ...articles.map((a) => a.category).filter(Boolean)])),
  ];

  const filteredArticles = articles.filter((item) => {
    const matchesSearch = `${item.title} ${item.slug} ${item.category}`
      .toLowerCase()
      .includes(search.toLowerCase());
    const matchesCategory = categoryFilter === "Semua" || item.category === categoryFilter;
    const matchesStatus = statusFilter === "Semua" || item.status === statusFilter;
    return matchesSearch && matchesCategory && matchesStatus;
  });

  return (
    <main className="mx-auto max-w-[1440px] px-5 py-8 lg:px-8 lg:py-10" data-testid="admin-news-page">
      {error && (
        <div className="mb-5 rounded-2xl border-l-4 border-orange bg-orange/10 px-4 py-3 text-xs text-navy">
          {error}
        </div>
      )}

      <section className="rounded-[24px] bg-navy p-5 text-paper sm:p-6" data-testid="admin-news-banner">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-lime">
              Manajemen Berita
            </p>
            <h2 className="mt-1 font-display text-[21px] font-bold">
              Tulis & kelola artikel TurkiUp
            </h2>
            <p className="mt-1 text-[11px] text-zinc-300">
              Gunakan blok konten terstruktur agar tampilan artikel tetap konsisten seperti desain publik.
            </p>
          </div>
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-lime px-5 py-3 text-[11px] font-bold text-navy transition-transform hover:-translate-y-0.5"
            data-testid="news-open-modal"
          >
            <Plus size={15} /> Tulis berita
          </button>
        </div>
      </section>

      <section className="mt-6 rounded-[24px] border border-line bg-white p-5 sm:p-6" data-testid="admin-news-list">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-orange">
              Database Supabase
            </p>
            <h2 className="mt-1 font-display text-[17px] font-bold">
              Daftar berita admin ({filteredArticles.length})
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-2 rounded-xl border border-line bg-[#F8F8F3] px-3 py-2 text-xs">
              <Search size={14} className="text-slate2" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari judul atau slug..."
                className="w-44 bg-transparent text-xs outline-none"
                data-testid="news-search-input"
              />
            </div>
            <div className="flex flex-wrap gap-1.5">
              {["Semua", "Terbit", "Draft"].map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`rounded-full px-3 py-1.5 text-[10px] font-bold transition-colors ${
                    statusFilter === st
                      ? "bg-navy text-lime"
                      : "border border-line bg-white text-slate2 hover:border-navy hover:text-navy"
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-1.5">
          {filterCategories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`rounded-full px-3 py-1 text-[10px] font-bold transition-colors ${
                categoryFilter === cat
                  ? "bg-lime text-navy"
                  : "border border-line bg-[#F8F8F3] text-slate2 hover:border-navy hover:text-navy"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="mt-5 overflow-x-auto">
          {loading ? (
            <p className="py-8 text-center text-xs text-slate2">Memuat daftar berita...</p>
          ) : filteredArticles.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-line bg-[#F8F8F3] p-8 text-center">
              <FileText size={24} className="mx-auto text-slate2" />
              <p className="mt-2 text-xs font-bold text-navy">Belum ada berita dari halaman admin</p>
              <p className="mt-1 text-[11px] text-slate2">
                Klik "Tulis berita" untuk membuat artikel baru, atau salin struktur dari artikel bawaan kode di bawah.
              </p>
            </div>
          ) : (
            <table className="w-full min-w-[760px] text-left">
              <thead>
                <tr className="border-b border-line text-[8px] font-bold uppercase tracking-[0.14em] text-slate2">
                  <th className="pb-3">Artikel</th>
                  <th className="pb-3">Kategori</th>
                  <th className="pb-3">Tanggal & Baca</th>
                  <th className="pb-3">Status</th>
                  <th className="pb-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {filteredArticles.map((article) => (
                  <tr key={article.id}>
                    <td className="py-4 pr-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={article.img || "/images/news_ytb.webp"}
                          alt={article.title}
                          className="h-11 w-16 shrink-0 rounded-lg bg-navy object-cover"
                        />
                        <div className="min-w-0">
                          <p className="truncate text-[12px] font-bold text-navy">
                            {article.title}
                          </p>
                          <p className="truncate text-[10px] text-slate2">/berita/{article.slug}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-4">
                      <span className="rounded-full bg-paper px-2.5 py-1 text-[9px] font-bold text-navy">
                        {article.category}
                      </span>
                    </td>
                    <td className="py-4 text-[10px] text-slate2">
                      <p className="font-bold text-navy">
                        {article.date ? formatDate(article.date) : "-"}
                      </p>
                      <p>{readTime({ body: article.body || [] })} menit baca</p>
                    </td>
                    <td className="py-4">
                      <span
                        className={`rounded-full px-2.5 py-1 text-[9px] font-bold ${
                          article.status === "Terbit"
                            ? "bg-lime text-navy"
                            : "bg-slate-100 text-slate2"
                        }`}
                      >
                        {article.status}
                      </span>
                    </td>
                    <td className="py-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setPreviewArticle(article)}
                          className="inline-flex items-center gap-1 rounded-full border border-line px-2.5 py-1.5 text-[10px] font-bold text-slate2 hover:border-navy hover:text-navy"
                          title="Preview"
                        >
                          <Eye size={12} /> Preview
                        </button>
                        {article.status === "Terbit" && (
                          <a
                            href={`/berita/${article.slug}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 rounded-full border border-line px-2.5 py-1.5 text-[10px] font-bold text-slate2 hover:border-navy hover:text-navy"
                            title="Buka halaman publik"
                          >
                            <ExternalLink size={12} />
                          </a>
                        )}
                        <button
                          type="button"
                          onClick={() => openEdit(article)}
                          className="inline-flex items-center gap-1 rounded-full border border-line px-2.5 py-1.5 text-[10px] font-bold text-slate2 hover:border-navy hover:text-navy"
                          data-testid={`news-edit-${article.id}`}
                        >
                          <Pencil size={12} /> Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteArticle(article)}
                          className="inline-flex items-center gap-1 rounded-full border border-line px-2.5 py-1.5 text-[10px] font-bold text-orange hover:border-orange hover:bg-orange/10"
                          title="Hapus"
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </section>

      <section
        className="mt-6 rounded-[24px] border border-line bg-white p-5 sm:p-6"
        data-testid="admin-static-news-reference"
      >
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-orange">
              Bawaan Kode (data/news.js)
            </p>
            <h2 className="mt-1 font-display text-[17px] font-bold">
              Artikel statis untuk perbandingan ({NEWS.length})
            </h2>
            <p className="mt-0.5 text-[11px] text-slate2">
              Halaman ini tetap dipertahankan di kode agar Anda bisa membandingkan tampilannya dengan artikel yang dibuat lewat admin.
            </p>
          </div>
        </div>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {NEWS.map((item) => (
            <div
              key={item.slug}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-line bg-[#F8F8F3] p-4 sm:flex-row sm:items-center"
            >
              <div className="flex min-w-0 items-center gap-3">
                <img
                  src={item.img}
                  alt={item.title}
                  className="h-14 w-20 shrink-0 rounded-xl bg-navy object-cover"
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-lime px-2 py-0.5 text-[8px] font-bold uppercase text-navy">
                      {item.category}
                    </span>
                    <span className="rounded-full bg-navy/10 px-2 py-0.5 text-[8px] font-bold text-navy">
                      Dari Kode
                    </span>
                  </div>
                  <p className="mt-1 truncate text-xs font-bold text-navy">{item.title}</p>
                  <p className="truncate text-[10px] text-slate2">
                    {formatDate(item.date)} · {readTime(item)} menit baca
                  </p>
                </div>
              </div>
              <div className="flex shrink-0 flex-wrap gap-1.5">
                <a
                  href={`/berita/${item.slug}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-full border border-line bg-white px-3 py-1.5 text-[10px] font-bold text-navy hover:border-navy"
                >
                  <ExternalLink size={12} /> Lihat
                </a>
                <button
                  type="button"
                  onClick={() => duplicateFromStatic(item)}
                  className="inline-flex items-center gap-1 rounded-full bg-navy px-3 py-1.5 text-[10px] font-bold text-lime hover:opacity-90"
                >
                  <Copy size={12} /> Salin ke Admin
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {modalOpen && (
        <div
          className="fixed inset-0 z-[60] grid place-items-center bg-navy/60 p-4 sm:p-5"
          role="dialog"
          aria-modal="true"
          aria-labelledby="news-modal-title"
        >
          <div className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl bg-white text-navy shadow-2xl">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-6 py-4">
              <div>
                <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-orange">
                  {editingId === null ? "Berita baru" : "Edit berita"}
                </p>
                <h2 id="news-modal-title" className="mt-0.5 font-display text-xl font-bold sm:text-2xl">
                  {editingId === null ? "Buat artikel berita" : "Perbarui artikel berita"}
                </h2>
              </div>
              <div className="flex items-center gap-2">
                <div className="inline-flex rounded-full border border-line bg-[#F8F8F3] p-1">
                  <button
                    type="button"
                    onClick={() => setModalTab("form")}
                    className={`rounded-full px-3.5 py-1.5 text-[11px] font-bold transition-colors ${
                      modalTab === "form" ? "bg-navy text-lime" : "text-slate2 hover:text-navy"
                    }`}
                  >
                    Form & Blok
                  </button>
                  <button
                    type="button"
                    onClick={() => setModalTab("preview")}
                    className={`rounded-full px-3.5 py-1.5 text-[11px] font-bold transition-colors ${
                      modalTab === "preview" ? "bg-navy text-lime" : "text-slate2 hover:text-navy"
                    }`}
                  >
                    Preview Tampilan
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="grid h-9 w-9 place-items-center rounded-full border border-line text-slate2 hover:border-navy hover:text-navy"
                  aria-label="Tutup popup"
                >
                  <X size={16} />
                </button>
              </div>
            </div>

            {modalTab === "preview" && (
              <div
                data-lenis-prevent
                className="flex-1 overflow-y-auto bg-paper px-5 py-8 sm:px-10"
              >
                <header className="mx-auto max-w-[820px] text-center">
                  <span className="inline-block rounded-full bg-lime px-3 py-1 font-body text-[11px] font-bold uppercase tracking-[0.12em] text-navy">
                    {form.category || "Beasiswa"}
                  </span>
                  <h1 className="mt-5 font-display text-[30px] font-bold leading-[1.08] tracking-tight text-navy sm:text-5xl">
                    {form.title || "Judul Artikel Berita"}
                  </h1>
                  <p className="mt-5 flex flex-wrap items-center justify-center gap-3 font-body text-sm text-slate2">
                    <span>{form.author || "Tim TurkiUp"}</span>
                    <span className="h-1 w-1 rounded-full bg-orange" />
                    <span>{form.date ? formatDate(form.date) : "-"}</span>
                    <span className="h-1 w-1 rounded-full bg-orange" />
                    <span>{readTime({ body: form.body })} menit baca</span>
                  </p>
                </header>
                {form.img && (
                  <div className="relative mx-auto mt-8 aspect-[16/9] max-w-[880px] overflow-hidden rounded-[24px] bg-navy">
                    <img
                      src={form.img}
                      alt={form.title}
                      className="h-full w-full object-cover object-top"
                    />
                  </div>
                )}
                <div className="mx-auto mt-10 max-w-[720px]">
                  <ArticleBody blocks={sanitizeBody(form.body)} />
                </div>
              </div>
            )}
            <form
              id="news-editor-form"
              data-lenis-prevent
              onSubmit={saveArticle}
              className={`flex-1 space-y-6 overflow-y-auto p-6 ${modalTab === "preview" ? "hidden" : ""}`}
            >
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label className="mb-1.5 block text-xs font-bold text-navy">Judul Berita *</label>
                    <input
                      value={form.title}
                      onChange={(e) => handleTitleChange(e.target.value)}
                      required
                      placeholder="Contoh: Informasi Pendaftaran Beasiswa Türkiye Bursları 2027"
                      className="w-full rounded-xl border border-line bg-[#F8F8F3] px-4 py-3 text-sm outline-none focus:border-navy"
                      data-testid="news-title-input"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-navy">Slug URL *</label>
                    <input
                      value={form.slug}
                      onChange={(e) => {
                        setSlugTouched(true);
                        setForm((prev) => ({ ...prev, slug: e.target.value }));
                      }}
                      required
                      placeholder="informasi-pendaftaran-beasiswa-2027"
                      className="w-full rounded-xl border border-line bg-[#F8F8F3] px-4 py-3 text-sm outline-none focus:border-navy"
                      data-testid="news-slug-input"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-navy">Kategori</label>
                    <AdminSelectField
                      name="category"
                      value={form.category}
                      options={NEWS_CATEGORIES}
                      placeholder="Pilih kategori"
                      onChange={(e) => setForm((prev) => ({ ...prev, category: e.target.value }))}
                      required
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-navy">Penulis</label>
                    <input
                      value={form.author}
                      onChange={(e) => setForm((prev) => ({ ...prev, author: e.target.value }))}
                      placeholder="Tim TurkiUp"
                      className="w-full rounded-xl border border-line bg-[#F8F8F3] px-4 py-3 text-sm outline-none focus:border-navy"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-navy">Tanggal Terbit</label>
                    <input
                      type="date"
                      value={form.date}
                      onChange={(e) => setForm((prev) => ({ ...prev, date: e.target.value }))}
                      required
                      className="w-full rounded-xl border border-line bg-[#F8F8F3] px-4 py-3 text-sm outline-none focus:border-navy"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="mb-1.5 block text-xs font-bold text-navy">Gambar Cover (URL, Path, atau Upload)</label>
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                      <input
                        value={form.img}
                        onChange={(e) => setForm((prev) => ({ ...prev, img: e.target.value }))}
                        placeholder="/images/news_ytb.webp atau https://..."
                        className="w-full rounded-xl border border-line bg-[#F8F8F3] px-4 py-3 text-sm outline-none focus:border-navy"
                      />
                      <div className="flex shrink-0 flex-wrap gap-1.5">
                        <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-navy px-3 py-2.5 text-[10px] font-bold text-lime hover:opacity-90">
                          <ImagePlus size={13} />
                          {uploadingTarget === "cover" ? "Mengunggah..." : "Upload"}
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={async (e) => {
                              const file = e.target.files?.[0];
                              e.target.value = "";
                              const url = await uploadNewsImage(file, "cover");
                              if (url) setForm((prev) => ({ ...prev, img: url }));
                            }}
                          />
                        </label>
                        {DEFAULT_IMAGES.map((imgOpt) => (
                          <button
                            key={imgOpt.path}
                            type="button"
                            onClick={() => setForm((prev) => ({ ...prev, img: imgOpt.path }))}
                            className="rounded-xl border border-line bg-[#F8F8F3] px-3 py-2.5 text-[10px] font-bold text-navy hover:border-navy"
                          >
                            {imgOpt.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="sm:col-span-2">
                    <label className="mb-1.5 block text-xs font-bold text-navy">Ringkasan (Excerpt)</label>
                    <textarea
                      value={form.excerpt}
                      onChange={(e) => setForm((prev) => ({ ...prev, excerpt: e.target.value }))}
                      placeholder="Ringkasan singkat yang tampil di kartu daftar berita..."
                      className="min-h-20 w-full resize-y rounded-xl border border-line bg-[#F8F8F3] px-4 py-3 text-sm outline-none focus:border-navy"
                    />
                  </div>

                  <div className="sm:col-span-2 flex items-center justify-between rounded-xl border border-line bg-[#F8F8F3] px-4 py-3">
                    <div>
                      <span className="block text-sm font-bold">Status Publikasi</span>
                      <span className={`text-[10px] font-bold ${form.status === "Terbit" ? "text-emerald-600" : "text-slate2"}`}>
                        {form.status === "Terbit" ? "Terbit (Tampil di halaman publik)" : "Draft (Hanya terlihat di admin)"}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setForm((prev) => ({
                          ...prev,
                          status: prev.status === "Terbit" ? "Draft" : "Terbit",
                        }))
                      }
                      className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full p-1 transition-colors ${
                        form.status === "Terbit" ? "bg-lime" : "bg-slate-300"
                      }`}
                      aria-label={`Status ${form.status}`}
                      aria-pressed={form.status === "Terbit"}
                    >
                      <span
                        className={`block h-5 w-5 rounded-full bg-navy shadow-sm transition-transform ${
                          form.status === "Terbit" ? "translate-x-5" : "translate-x-0"
                        }`}
                      />
                    </button>
                  </div>
                </div>

                <div className="border-t border-line pt-5">
                  <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-orange">
                        Block Builder
                      </p>
                      <h3 className="font-display text-base font-bold text-navy">
                        Isi Artikel ({form.body.length} blok)
                      </h3>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setQuickWriteOpen((prev) => !prev)}
                        className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[11px] font-bold transition-colors ${
                          quickWriteOpen
                            ? "bg-navy text-lime"
                            : "border border-line bg-[#F8F8F3] text-navy hover:border-navy"
                        }`}
                      >
                        <Sparkles size={12} /> Tulis Cepat (Sekaligus)
                      </button>
                      {QUICK_TEMPLATES.map((tpl) => (
                        <button
                          key={tpl.label}
                          type="button"
                          onClick={() =>
                            setForm((prev) => ({ ...prev, body: tpl.blocks() }))
                          }
                          className="rounded-full border border-line bg-white px-3 py-1.5 text-[10px] font-bold text-slate2 hover:border-navy hover:text-navy"
                        >
                          {tpl.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {quickWriteOpen && (
                    <div className="mb-5 rounded-2xl border border-navy/20 bg-[#F7FEE7] p-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-xs font-bold text-navy">
                          Tulis atau tempel seluruh teks berita di sini, lalu ubah jadi blok otomatis:
                        </p>
                        <span className="text-[10px] text-slate2">
                          <code className="rounded bg-white px-1.5 py-0.5 font-bold">## Subjudul</code> ·{" "}
                          <code className="rounded bg-white px-1.5 py-0.5 font-bold">1. Bernomor</code> ·{" "}
                          <code className="rounded bg-white px-1.5 py-0.5 font-bold">- Berpoin</code> ·{" "}
                          <code className="rounded bg-white px-1.5 py-0.5 font-bold">&gt; Kutipan</code> ·{" "}
                          <code className="rounded bg-white px-1.5 py-0.5 font-bold">! Catatan</code>
                        </span>
                      </div>
                      <textarea
                        value={quickText}
                        onChange={(e) => setQuickText(e.target.value)}
                        placeholder={`Paragraf pembuka artikel...\n\n## Subjudul Pertama\nParagraf isi dengan **kata penting**.\n\n1. Langkah pertama\n2. Langkah kedua\n\n! Perhatian: Info penting di sini.\n\n> Kutipan inspiratif.`}
                        className="mt-3 min-h-44 w-full resize-y rounded-xl border border-line bg-white p-3.5 text-sm outline-none focus:border-navy"
                      />
                      <div className="mt-3 flex flex-wrap justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            const parsed = parseQuickTextToBlocks(quickText, false);
                            if (!parsed.length) return;
                            setForm((prev) => ({ ...prev, body: [...prev.body, ...parsed] }));
                            setQuickText("");
                            setQuickWriteOpen(false);
                          }}
                          className="rounded-full border border-line bg-white px-3.5 py-1.5 text-[11px] font-bold text-navy hover:border-navy"
                        >
                          Tambahkan ke Bawah Blok
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const parsed = parseQuickTextToBlocks(quickText, true);
                            if (!parsed.length) return;
                            setForm((prev) => ({ ...prev, body: parsed }));
                            setQuickText("");
                            setQuickWriteOpen(false);
                          }}
                          className="rounded-full bg-navy px-4 py-1.5 text-[11px] font-bold text-lime"
                        >
                          Ubah Jadi Blok (Ganti Isi)
                        </button>
                      </div>
                    </div>
                  )}

                  <div className="space-y-4">
                    {form.body.map((block, index) => {
                      const meta = BLOCK_META[block.type] || { label: block.type, hint: "" };
                      return (
                        <div
                          key={`${block.type}-${index}`}
                          className="rounded-2xl border border-line bg-[#F8F8F3] p-4"
                        >
                          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                            <div>
                              <span className="rounded-full bg-navy px-2.5 py-1 text-[9px] font-bold text-lime">
                                #{index + 1} · {meta.label}
                              </span>
                              {meta.hint && (
                                <span className="ml-2 text-[10px] text-slate2">{meta.hint}</span>
                              )}
                            </div>
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => moveBlock(index, -1)}
                                disabled={index === 0}
                                className="grid h-7 w-7 place-items-center rounded-lg border border-line bg-white text-slate2 hover:text-navy disabled:opacity-40"
                                title="Naikkan blok"
                              >
                                <ArrowUp size={13} />
                              </button>
                              <button
                                type="button"
                                onClick={() => moveBlock(index, 1)}
                                disabled={index === form.body.length - 1}
                                className="grid h-7 w-7 place-items-center rounded-lg border border-line bg-white text-slate2 hover:text-navy disabled:opacity-40"
                                title="Turunkan blok"
                              >
                                <ArrowDown size={13} />
                              </button>
                              <button
                                type="button"
                                onClick={() => removeBlock(index)}
                                className="grid h-7 w-7 place-items-center rounded-lg border border-line bg-white text-orange hover:bg-orange/10"
                                title="Hapus blok"
                              >
                                <Trash2 size={13} />
                              </button>
                            </div>
                          </div>

                          {(block.type === "lead" ||
                            block.type === "p" ||
                            block.type === "note" ||
                            block.type === "quote") && (
                            <textarea
                              value={block.text || ""}
                              onChange={(e) =>
                                updateBlock(index, (b) => ({ ...b, text: e.target.value }))
                              }
                              placeholder={`Isi ${meta.label.toLowerCase()}...`}
                              className="min-h-20 w-full resize-y rounded-xl border border-line bg-white px-3.5 py-2.5 text-sm outline-none focus:border-navy"
                            />
                          )}

                          {block.type === "h2" && (
                            <input
                              value={block.text || ""}
                              onChange={(e) =>
                                updateBlock(index, (b) => ({ ...b, text: e.target.value }))
                              }
                              placeholder="Tulis subjudul bagian..."
                              className="w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-sm font-bold outline-none focus:border-navy"
                            />
                          )}

                          {(block.type === "ol" || block.type === "ul") && (
                            <div className="space-y-2">
                              {(block.items || []).map((item, itemIdx) => (
                                <div key={itemIdx} className="flex items-center gap-2">
                                  {block.type === "ol" ? (
                                    <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-navy text-xs font-bold text-lime">
                                      {itemIdx + 1}
                                    </span>
                                  ) : (
                                    <span className="grid h-7 w-7 shrink-0 place-items-center">
                                      <span className="h-2.5 w-2.5 rounded-full bg-orange" />
                                    </span>
                                  )}
                                  <input
                                    value={item}
                                    onChange={(e) =>
                                      updateBlock(index, (b) => ({
                                        ...b,
                                        items: b.items.map((v, vi) =>
                                          vi === itemIdx ? e.target.value : v,
                                        ),
                                      }))
                                    }
                                    placeholder={`Poin ${itemIdx + 1}...`}
                                    className="w-full rounded-xl border border-line bg-white px-3.5 py-2 text-sm outline-none focus:border-navy"
                                  />
                                  <button
                                    type="button"
                                    onClick={() =>
                                      updateBlock(index, (b) => ({
                                        ...b,
                                        items: b.items.filter((_, vi) => vi !== itemIdx),
                                      }))
                                    }
                                    className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-line bg-white text-orange"
                                    title="Hapus poin"
                                  >
                                    <Trash2 size={13} />
                                  </button>
                                </div>
                              ))}
                              <button
                                type="button"
                                onClick={() =>
                                  updateBlock(index, (b) => ({
                                    ...b,
                                    items: [...(b.items || []), ""],
                                  }))
                                }
                                className="inline-flex items-center gap-1 rounded-full border border-line bg-white px-3 py-1.5 text-[11px] font-bold text-navy hover:border-navy"
                              >
                                <Plus size={12} /> Tambah poin
                              </button>
                            </div>
                          )}

                          {block.type === "links" && (
                            <div className="space-y-3">
                              {(block.items || []).map((item, itemIdx) => (
                                <div
                                  key={itemIdx}
                                  className="grid gap-2 rounded-xl border border-line bg-white p-3 sm:grid-cols-[1fr_1fr_auto]"
                                >
                                  <input
                                    value={item.title || ""}
                                    onChange={(e) =>
                                      updateBlock(index, (b) => ({
                                        ...b,
                                        items: b.items.map((v, vi) =>
                                          vi === itemIdx ? { ...v, title: e.target.value } : v,
                                        ),
                                      }))
                                    }
                                    placeholder="Judul kartu link"
                                    className="rounded-lg border border-line bg-[#F8F8F3] px-3 py-2 text-xs outline-none focus:border-navy"
                                  />
                                  <input
                                    value={item.href || ""}
                                    onChange={(e) =>
                                      updateBlock(index, (b) => ({
                                        ...b,
                                        items: b.items.map((v, vi) =>
                                          vi === itemIdx ? { ...v, href: e.target.value } : v,
                                        ),
                                      }))
                                    }
                                    placeholder="https://..."
                                    className="rounded-lg border border-line bg-[#F8F8F3] px-3 py-2 text-xs outline-none focus:border-navy"
                                  />
                                  <button
                                    type="button"
                                    onClick={() =>
                                      updateBlock(index, (b) => ({
                                        ...b,
                                        items: b.items.filter((_, vi) => vi !== itemIdx),
                                      }))
                                    }
                                    className="grid h-8 w-8 place-items-center rounded-lg border border-line text-orange"
                                    title="Hapus link"
                                  >
                                    <Trash2 size={13} />
                                  </button>
                                  <input
                                    value={item.desc || ""}
                                    onChange={(e) =>
                                      updateBlock(index, (b) => ({
                                        ...b,
                                        items: b.items.map((v, vi) =>
                                          vi === itemIdx ? { ...v, desc: e.target.value } : v,
                                        ),
                                      }))
                                    }
                                    placeholder="Deskripsi singkat link..."
                                    className="rounded-lg border border-line bg-[#F8F8F3] px-3 py-2 text-xs outline-none focus:border-navy sm:col-span-2"
                                  />
                                </div>
                              ))}
                              <button
                                type="button"
                                onClick={() =>
                                  updateBlock(index, (b) => ({
                                    ...b,
                                    items: [...(b.items || []), { title: "", desc: "", href: "" }],
                                  }))
                                }
                                className="inline-flex items-center gap-1 rounded-full border border-line bg-white px-3 py-1.5 text-[11px] font-bold text-navy hover:border-navy"
                              >
                                <Plus size={12} /> Tambah kartu link
                              </button>
                            </div>
                          )}

                          {block.type === "stats" && (
                            <div className="space-y-2">
                              <div className="grid gap-2 sm:grid-cols-3">
                                {(block.items || []).map((item, itemIdx) => (
                                  <div
                                    key={itemIdx}
                                    className="space-y-1.5 rounded-xl border border-line bg-white p-3"
                                  >
                                    <input
                                      value={item.value || ""}
                                      onChange={(e) =>
                                        updateBlock(index, (b) => ({
                                          ...b,
                                          items: b.items.map((v, vi) =>
                                            vi === itemIdx ? { ...v, value: e.target.value } : v,
                                          ),
                                        }))
                                      }
                                      placeholder="Angka (mis. 200.000)"
                                      className="w-full rounded-lg border border-line bg-[#F8F8F3] px-3 py-2 text-xs font-bold outline-none focus:border-navy"
                                    />
                                    <input
                                      value={item.label || ""}
                                      onChange={(e) =>
                                        updateBlock(index, (b) => ({
                                          ...b,
                                          items: b.items.map((v, vi) =>
                                            vi === itemIdx ? { ...v, label: e.target.value } : v,
                                          ),
                                        }))
                                      }
                                      placeholder="Label (mis. Pendaftar)"
                                      className="w-full rounded-lg border border-line bg-[#F8F8F3] px-3 py-2 text-xs outline-none focus:border-navy"
                                    />
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          {block.type === "image" && (
                            <div className="space-y-3">
                              <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                                <input
                                  value={block.src || ""}
                                  onChange={(e) =>
                                    updateBlock(index, (b) => ({ ...b, src: e.target.value }))
                                  }
                                  placeholder="URL atau path gambar (mis. https://... atau /images/...)"
                                  className="w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-sm outline-none focus:border-navy"
                                />
                                <label className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-navy px-3.5 py-2.5 text-[11px] font-bold text-lime hover:opacity-90">
                                  <ImagePlus size={14} />
                                  {uploadingTarget === `block-${index}` ? "Mengunggah..." : "Upload Gambar"}
                                  <input
                                    type="file"
                                    accept="image/*"
                                    className="hidden"
                                    onChange={async (e) => {
                                      const file = e.target.files?.[0];
                                      e.target.value = "";
                                      const url = await uploadNewsImage(file, `block-${index}`);
                                      if (url) updateBlock(index, (b) => ({ ...b, src: url }));
                                    }}
                                  />
                                </label>
                              </div>
                              {block.src && (
                                <div className="overflow-hidden rounded-xl border border-line bg-white p-2">
                                  <img
                                    src={block.src}
                                    alt={block.alt || block.caption || "Preview gambar"}
                                    className="max-h-56 w-full rounded-lg object-contain bg-paper"
                                  />
                                </div>
                              )}
                              <div className="grid gap-2 sm:grid-cols-2">
                                <input
                                  value={block.caption || ""}
                                  onChange={(e) =>
                                    updateBlock(index, (b) => ({ ...b, caption: e.target.value }))
                                  }
                                  placeholder="Keterangan / caption di bawah gambar (opsional)"
                                  className="w-full rounded-xl border border-line bg-white px-3.5 py-2 text-xs outline-none focus:border-navy"
                                />
                                <input
                                  value={block.alt || ""}
                                  onChange={(e) =>
                                    updateBlock(index, (b) => ({ ...b, alt: e.target.value }))
                                  }
                                  placeholder="Alt text gambar (opsional, untuk SEO)"
                                  className="w-full rounded-xl border border-line bg-white px-3.5 py-2 text-xs outline-none focus:border-navy"
                                />
                              </div>
                            </div>
                          )}

                          {block.type === "video" && (
                            <div className="space-y-3">
                              <input
                                value={block.src || ""}
                                onChange={(e) =>
                                  updateBlock(index, (b) => ({ ...b, src: e.target.value }))
                                }
                                placeholder="https://www.youtube.com/watch?v=... atau https://youtu.be/... atau URL .mp4"
                                className="w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-sm outline-none focus:border-navy"
                              />
                              <input
                                value={block.caption || ""}
                                onChange={(e) =>
                                  updateBlock(index, (b) => ({ ...b, caption: e.target.value }))
                                }
                                placeholder="Keterangan / caption di bawah video (opsional)"
                                className="w-full rounded-xl border border-line bg-white px-3.5 py-2 text-xs outline-none focus:border-navy"
                              />
                            </div>
                          )}

                          {block.type === "ad" && (
                            <div className="space-y-3">
                              <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                                <input
                                  value={block.src || ""}
                                  onChange={(e) =>
                                    updateBlock(index, (b) => ({ ...b, src: e.target.value }))
                                  }
                                  placeholder="URL gambar iklan atau upload gambar..."
                                  className="w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-sm outline-none focus:border-navy"
                                />
                                <label className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-navy px-3.5 py-2.5 text-[11px] font-bold text-lime hover:opacity-90">
                                  <ImagePlus size={14} />
                                  {uploadingTarget === `ad-${index}` ? "Mengunggah..." : "Upload Iklan"}
                                  <input
                                    type="file"
                                    accept="image/*"
                                    className="hidden"
                                    onChange={async (e) => {
                                      const file = e.target.files?.[0];
                                      e.target.value = "";
                                      const url = await uploadNewsImage(file, `ad-${index}`);
                                      if (url) updateBlock(index, (b) => ({ ...b, src: url }));
                                    }}
                                  />
                                </label>
                              </div>
                              {block.src && (
                                <div className="overflow-hidden rounded-xl border border-line bg-white p-2">
                                  <img
                                    src={block.src}
                                    alt={block.alt || "Preview iklan"}
                                    className="max-h-56 w-full rounded-lg bg-paper object-contain"
                                  />
                                </div>
                              )}
                              <div className="grid gap-2 sm:grid-cols-2">
                                <input
                                  value={block.href || ""}
                                  onChange={(e) =>
                                    updateBlock(index, (b) => ({ ...b, href: e.target.value }))
                                  }
                                  placeholder="Link tujuan saat iklan diklik (https://...)"
                                  className="w-full rounded-xl border border-line bg-white px-3.5 py-2 text-xs outline-none focus:border-navy"
                                />
                                <input
                                  value={block.alt || ""}
                                  onChange={(e) =>
                                    updateBlock(index, (b) => ({ ...b, alt: e.target.value }))
                                  }
                                  placeholder="Nama / Alt text iklan (opsional)"
                                  className="w-full rounded-xl border border-line bg-white px-3.5 py-2 text-xs outline-none focus:border-navy"
                                />
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  <div className="mt-4 rounded-2xl border border-dashed border-line bg-white p-4">
                    <p className="mb-2.5 text-[10px] font-bold uppercase tracking-[0.14em] text-slate2">
                      Tambah blok konten:
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {Object.entries(BLOCK_META).map(([type, meta]) => (
                        <button
                          key={type}
                          type="button"
                          onClick={() => addBlock(type)}
                          className="inline-flex items-center gap-1.5 rounded-full border border-line bg-[#F8F8F3] px-3.5 py-2 text-[11px] font-bold text-navy transition-colors hover:border-navy hover:bg-lime"
                          data-testid={`add-block-${type}`}
                        >
                          <Plus size={12} /> {meta.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </form>

            <div className="flex items-center justify-end gap-2 border-t border-line bg-white px-6 py-4">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-full border border-line px-4 py-2 text-xs font-bold text-slate2"
              >
                Batal
              </button>
              <button
                type="submit"
                form="news-editor-form"
                disabled={saving}
                className="rounded-full bg-navy px-5 py-2 text-xs font-bold text-lime disabled:opacity-60"
                data-testid="news-save-btn"
              >
                {saving ? "Menyimpan..." : "Simpan berita"}
              </button>
            </div>
          </div>
        </div>
      )}

      <ArticlePreviewModal
        article={previewArticle}
        onClose={() => setPreviewArticle(null)}
      />
    </main>
  );
}

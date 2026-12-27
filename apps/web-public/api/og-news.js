const STATIC_NEWS = {
  "informasi-asrama-mahasiswa-di-turki": {
    title: "Informasi Asrama Mahasiswa di Turki",
    excerpt:
      "Informasi mengenai pilihan asrama mahasiswa di Turki yang menyediakan dukungan akomodasi selama 9 bulan setiap tahun, lengkap dengan daftar asrama dan tautan resmi.",
    img: "/images/news_asrama.webp",
  },
  "hasil-trkiye-burslar-ytb-2026-resmi-diumumkan": {
    title: "Hasil Türkiye Bursları (YTB) 2026 Resmi Diumumkan",
    excerpt:
      "Hasil seleksi Türkiye Bursları (YTB) 2026 telah diumumkan untuk seluruh peserta. Tahun ini sekitar 200.000 pendaftar dari 174 negara bersaing untuk sekitar 5.000 kuota.",
    img: "/images/news_ytb.webp",
  },
};

const escapeHtml = (value = "") =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const toAbsoluteImageUrl = (img, origin) => {
  const value = String(img || "").trim();
  if (!value || value.startsWith("data:")) {
    return `${origin}/images/news_ytb.webp`;
  }
  if (/^https?:\/\//i.test(value)) return value;
  return `${origin}${value.startsWith("/") ? value : `/${value}`}`;
};

async function fetchNewsFromSupabase(slug) {
  const supabaseUrl = process.env.REACT_APP_SUPABASE_URL || process.env.SUPABASE_URL;
  const supabaseKey =
    process.env.REACT_APP_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY;
  if (!supabaseUrl || !supabaseKey || !slug) return null;

  try {
    const endpoint = `${supabaseUrl.replace(/\/$/, "")}/rest/v1/news?slug=eq.${encodeURIComponent(
      slug,
    )}&status=eq.Terbit&select=slug,title,excerpt,img&limit=1`;
    const response = await fetch(endpoint, {
      headers: {
        apikey: supabaseKey,
        Authorization: `Bearer ${supabaseKey}`,
      },
    });
    if (!response.ok) return null;
    const rows = await response.json();
    return Array.isArray(rows) && rows.length > 0 ? rows[0] : null;
  } catch (_err) {
    return null;
  }
}

module.exports = async (req, res) => {
  const slug = Array.isArray(req.query?.slug) ? req.query.slug[0] : req.query?.slug || "";
  const proto = req.headers["x-forwarded-proto"] || "https";
  const host = req.headers["x-forwarded-host"] || req.headers.host || "www.turkiup.my.id";
  const origin = `${proto}://${host}`;
  const pageUrl = `${origin}/berita/${encodeURIComponent(slug)}`;

  const article = (await fetchNewsFromSupabase(slug)) || STATIC_NEWS[slug] || null;

  const title = article?.title
    ? `${article.title} | TurkiUp`
    : "Berita & Informasi | TurkiUp";
  const description =
    article?.excerpt ||
    "Informasi dan pengumuman terbaru seputar kuliah di Turki: beasiswa, pendaftaran, asrama, dan tips untuk mahasiswa Indonesia.";
  const imageUrl = toAbsoluteImageUrl(article?.img, origin);

  const html = `<!doctype html>
<html lang="id">
  <head>
    <meta charset="utf-8" />
    <title>${escapeHtml(title)}</title>
    <meta name="description" content="${escapeHtml(description)}" />
    <meta property="og:type" content="article" />
    <meta property="og:site_name" content="TurkiUp" />
    <meta property="og:title" content="${escapeHtml(title)}" />
    <meta property="og:description" content="${escapeHtml(description)}" />
    <meta property="og:image" content="${escapeHtml(imageUrl)}" />
    <meta property="og:url" content="${escapeHtml(pageUrl)}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${escapeHtml(title)}" />
    <meta name="twitter:description" content="${escapeHtml(description)}" />
    <meta name="twitter:image" content="${escapeHtml(imageUrl)}" />
    <link rel="canonical" href="${escapeHtml(pageUrl)}" />
  </head>
  <body>
    <h1>${escapeHtml(title)}</h1>
    <p>${escapeHtml(description)}</p>
  </body>
</html>`;

  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.setHeader("Cache-Control", "public, s-maxage=300, stale-while-revalidate=600");
  res.status(200).send(html);
};

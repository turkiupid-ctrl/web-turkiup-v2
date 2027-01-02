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

async function fetchUniversityFromSupabase(slug) {
  const supabaseUrl = process.env.REACT_APP_SUPABASE_URL || process.env.SUPABASE_URL;
  const supabaseKey =
    process.env.REACT_APP_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY;
  if (!supabaseUrl || !supabaseKey || !slug) return null;

  try {
    const endpoint = `${supabaseUrl.replace(/\/$/, "")}/rest/v1/universities?slug=eq.${encodeURIComponent(
      slug,
    )}&status=eq.Aktif&select=slug,title,name,city,type,description,image_url,logo_url&limit=1`;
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
  const host = req.headers["x-forwarded-host"] || req.headers.host || "www.turkiup.id";
  const origin = `${proto}://${host}`;
  const pageUrl = `${origin}/universitas/${encodeURIComponent(slug)}`;

  const university = await fetchUniversityFromSupabase(slug);
  const uniName = university?.title || university?.name || "";
  const metaLabel = [university?.city, university?.type].filter(Boolean).join(" · ");

  const title = uniName
    ? `${uniName} — Profil, Jurusan & Biaya Kuliah | TurkiUp`
    : "Daftar Universitas di Turki | TurkiUp";

  const rawDescription = university?.description
    ? `${metaLabel ? `${metaLabel}. ` : ""}${university.description}`
    : "Pelajari profil kampus, daftar jurusan, estimasi biaya kuliah, biaya hidup, dan jadwal pendaftaran universitas di Türkiye.";
  const description =
    rawDescription.length > 220
      ? `${rawDescription.slice(0, 217).trim()}...`
      : rawDescription;

  const imageUrl = toAbsoluteImageUrl(
    university?.image_url || university?.logo_url,
    origin,
  );

  const html = `<!doctype html>
<html lang="id">
  <head>
    <meta charset="utf-8" />
    <title>${escapeHtml(title)}</title>
    <meta name="description" content="${escapeHtml(description)}" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="TurkiUp" />
    <meta property="og:locale" content="id_ID" />
    <meta property="og:title" content="${escapeHtml(title)}" />
    <meta property="og:description" content="${escapeHtml(description)}" />
    <meta property="og:image" content="${escapeHtml(imageUrl)}" />
    <meta property="og:url" content="${escapeHtml(pageUrl)}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${escapeHtml(title)}" />
    <meta name="twitter:description" content="${escapeHtml(description)}" />
    <meta name="twitter:image" content="${escapeHtml(imageUrl)}" />
  </head>
  <body>
    <p>${escapeHtml(title)}</p>
  </body>
</html>`;

  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.setHeader("Cache-Control", "public, s-maxage=300, stale-while-revalidate=600");
  res.status(200).send(html);
};

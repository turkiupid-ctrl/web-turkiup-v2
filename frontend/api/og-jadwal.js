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

const formatDateId = (value) => {
  if (!value) return "Segera diumumkan";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
};

async function fetchScheduleFromSupabase(slugOrId) {
  const supabaseUrl = process.env.REACT_APP_SUPABASE_URL || process.env.SUPABASE_URL;
  const supabaseKey =
    process.env.REACT_APP_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY;
  if (!supabaseUrl || !supabaseKey || !slugOrId) return null;

  try {
    const base = supabaseUrl.replace(/\/$/, "");
    const headers = {
      apikey: supabaseKey,
      Authorization: `Bearer ${supabaseKey}`,
    };

    const byUniSlug = `${base}/rest/v1/schedules?select=id,start_date,end_date,announcement_date,universities!inner(title,name,city,type,slug,logo_url,image_url)&universities.slug=eq.${encodeURIComponent(
      slugOrId,
    )}&limit=1`;
    const resSlug = await fetch(byUniSlug, { headers });
    if (resSlug.ok) {
      const rows = await resSlug.json();
      if (Array.isArray(rows) && rows.length > 0) return rows[0];
    }

    const byId = `${base}/rest/v1/schedules?id=eq.${encodeURIComponent(
      slugOrId,
    )}&select=id,start_date,end_date,announcement_date,universities(title,name,city,type,slug,logo_url,image_url)&limit=1`;
    const resId = await fetch(byId, { headers });
    if (resId.ok) {
      const rows = await resId.json();
      if (Array.isArray(rows) && rows.length > 0) return rows[0];
    }

    return null;
  } catch (_err) {
    return null;
  }
}

module.exports = async (req, res) => {
  const kamp = Array.isArray(req.query?.kampus) ? req.query.kampus[0] : req.query?.kampus || "";
  const proto = req.headers["x-forwarded-proto"] || "https";
  const host = req.headers["x-forwarded-host"] || req.headers.host || "www.turkiup.id";
  const origin = `${proto}://${host}`;
  const pageUrl = kamp
    ? `${origin}/jadwal?kampus=${encodeURIComponent(kamp)}`
    : `${origin}/jadwal`;

  const row = await fetchScheduleFromSupabase(kamp);
  const university = row?.universities || {};
  const uniName = university.title || university.name || "";
  const cityType = [university.city, university.type].filter(Boolean).join(" · ");

  const title = uniName
    ? `Jadwal Pendaftaran ${uniName} | TurkiUp`
    : "Jadwal Pendaftaran Universitas di Turki | TurkiUp";

  const description = uniName
    ? `Pendaftaran ${uniName}${cityType ? ` (${cityType})` : ""}: Buka ${formatDateId(
        row.start_date,
      )} – Tutup ${formatDateId(row.end_date)}. Pantau detail jadwal & dokumen di TurkiUp.`
    : "Pantau kalender jadwal pendaftaran kampus di Turki, tanggal buka, deadline pendaftaran, pengumuman hasil, dan dokumen yang dibutuhkan.";

  const imageUrl = toAbsoluteImageUrl(
    university.logo_url || university.image_url,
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

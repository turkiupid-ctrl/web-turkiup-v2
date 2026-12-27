const STATIC_ROUTES = [
  { path: "/", changefreq: "weekly", priority: "1.0" },
  { path: "/universitas", changefreq: "weekly", priority: "0.9" },
  { path: "/jurusan", changefreq: "weekly", priority: "0.8" },
  { path: "/jadwal", changefreq: "daily", priority: "0.9" },
  { path: "/berita", changefreq: "daily", priority: "0.9" },
  { path: "/layanan", changefreq: "monthly", priority: "0.8" },
  { path: "/tes-minat-bakat", changefreq: "monthly", priority: "0.8" },
  { path: "/tes-minat-bakat/pilih-tes", changefreq: "monthly", priority: "0.6" },
];

const STATIC_NEWS_SLUGS = [
  { slug: "informasi-asrama-mahasiswa-di-turki", date: "2026-09-20" },
  { slug: "hasil-trkiye-burslar-ytb-2026-resmi-diumumkan", date: "" },
];

const escapeXml = (value = "") =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");

async function fetchSupabaseRows(table, select, filter) {
  const supabaseUrl = process.env.REACT_APP_SUPABASE_URL || process.env.SUPABASE_URL;
  const supabaseKey =
    process.env.REACT_APP_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY;
  if (!supabaseUrl || !supabaseKey) return [];

  try {
    const endpoint = `${supabaseUrl.replace(/\/$/, "")}/rest/v1/${table}?${filter}&select=${select}`;
    const response = await fetch(endpoint, {
      headers: {
        apikey: supabaseKey,
        Authorization: `Bearer ${supabaseKey}`,
      },
    });
    if (!response.ok) return [];
    const data = await response.json();
    return Array.isArray(data) ? data : [];
  } catch (_err) {
    return [];
  }
}

module.exports = async (req, res) => {
  const baseUrl = "https://www.turkiup.my.id";

  const [newsRows, universityRows] = await Promise.all([
    fetchSupabaseRows("news", "slug,date,updated_at", "status=eq.Terbit"),
    fetchSupabaseRows("universities", "slug,updated_at", "status=eq.Aktif"),
  ]);

  const urlMap = new Map();

  for (const route of STATIC_ROUTES) {
    urlMap.set(route.path, {
      loc: `${baseUrl}${route.path}`,
      changefreq: route.changefreq,
      priority: route.priority,
    });
  }

  for (const item of STATIC_NEWS_SLUGS) {
    const path = `/berita/${encodeURIComponent(item.slug)}`;
    urlMap.set(path, {
      loc: `${baseUrl}${path}`,
      lastmod: item.date || undefined,
      changefreq: "monthly",
      priority: "0.7",
    });
  }

  for (const row of newsRows) {
    if (!row?.slug) continue;
    const path = `/berita/${encodeURIComponent(row.slug)}`;
    const lastmod = String(row.updated_at || row.date || "").slice(0, 10) || undefined;
    urlMap.set(path, {
      loc: `${baseUrl}${path}`,
      lastmod,
      changefreq: "monthly",
      priority: "0.7",
    });
  }

  for (const uni of universityRows) {
    if (!uni?.slug) continue;
    const path = `/universitas/${encodeURIComponent(uni.slug)}`;
    const lastmod = String(uni.updated_at || "").slice(0, 10) || undefined;
    urlMap.set(path, {
      loc: `${baseUrl}${path}`,
      lastmod,
      changefreq: "weekly",
      priority: "0.8",
    });
  }

  const urlsXml = Array.from(urlMap.values())
    .map((entry) => {
      const lastmodTag = entry.lastmod ? `<lastmod>${escapeXml(entry.lastmod)}</lastmod>` : "";
      return `  <url><loc>${escapeXml(entry.loc)}</loc>${lastmodTag}<changefreq>${entry.changefreq}</changefreq><priority>${entry.priority}</priority></url>`;
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urlsXml}
</urlset>`;

  res.setHeader("Content-Type", "application/xml; charset=utf-8");
  res.setHeader("Cache-Control", "public, s-maxage=3600, stale-while-revalidate=86400");
  res.status(200).send(xml);
};

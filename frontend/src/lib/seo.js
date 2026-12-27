import { useEffect } from "react";
import { SITE } from "../data/content";

export const SITE_URL = SITE.replace(/\/$/, "");
export const SITE_NAME = "TurkiUp";
export const DEFAULT_TITLE = "TurkiUp | Teman Kuliah Turki";
export const DEFAULT_DESCRIPTION =
  "Platform informasi kuliah di Turki untuk calon mahasiswa Indonesia. Temukan universitas, jurusan, beasiswa Türkiye Bursları, estimasi biaya hidup, dan jadwal pendaftaran.";
export const DEFAULT_OG_IMAGE = `${SITE_URL}/images/news_ytb.webp`;

export function toAbsoluteUrl(pathOrUrl = "/") {
  const value = String(pathOrUrl || "").trim();
  if (!value) return SITE_URL;
  if (/^https?:\/\//i.test(value)) return value;
  return `${SITE_URL}${value.startsWith("/") ? value : `/${value}`}`;
}

function upsertMeta(attr, key, content) {
  if (typeof document === "undefined") return;
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!content) {
    if (el) el.remove();
    return;
  }
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

function upsertLink(rel, href) {
  if (typeof document === "undefined") return;
  let el = document.head.querySelector(`link[rel="${rel}"]`);
  if (!href) {
    if (el) el.remove();
    return;
  }
  if (!el) {
    el = document.createElement("link");
    el.setAttribute("rel", rel);
    document.head.appendChild(el);
  }
  el.setAttribute("href", href);
}

function setJsonLd(structuredData) {
  if (typeof document === "undefined") return;
  document.head
    .querySelectorAll('script[type="application/ld+json"][data-seo-ld="true"]')
    .forEach((node) => node.remove());

  if (!structuredData) return;
  const items = Array.isArray(structuredData) ? structuredData : [structuredData];
  items.filter(Boolean).forEach((item) => {
    const script = document.createElement("script");
    script.type = "application/ld+json";
    script.setAttribute("data-seo-ld", "true");
    script.textContent = JSON.stringify(item);
    document.head.appendChild(script);
  });
}

export function buildBreadcrumbSchema(items = []) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: toAbsoluteUrl(item.path || "/"),
    })),
  };
}

export function buildOrganizationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE_NAME,
    url: SITE_URL,
    logo: `${SITE_URL}/logo.svg`,
    email: "turkiup.id@gmail.com",
    description: DEFAULT_DESCRIPTION,
  };
}

export function buildWebsiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    alternateName: "TurkiUp | Teman Kuliah Turki",
    url: SITE_URL,
    inLanguage: "id",
  };
}

export function useSeo({
  title = DEFAULT_TITLE,
  description = DEFAULT_DESCRIPTION,
  canonicalPath,
  ogType = "website",
  ogImage = DEFAULT_OG_IMAGE,
  noindex = false,
  structuredData = null,
} = {}) {
  const serializedLd = structuredData ? JSON.stringify(structuredData) : "";

  useEffect(() => {
    const resolvedTitle = title || DEFAULT_TITLE;
    const resolvedDescription = String(description || DEFAULT_DESCRIPTION)
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 160);
    const currentPath =
      canonicalPath !== undefined
        ? canonicalPath
        : typeof window !== "undefined"
          ? window.location.pathname
          : "/";
    const canonicalUrl = toAbsoluteUrl(currentPath);
    const imageUrl = toAbsoluteUrl(ogImage || DEFAULT_OG_IMAGE);
    const robots = noindex ? "noindex, nofollow" : "index, follow";

    document.title = resolvedTitle;
    upsertMeta("name", "description", resolvedDescription);
    upsertMeta("name", "robots", robots);
    upsertLink("canonical", noindex ? "" : canonicalUrl);

    upsertMeta("property", "og:type", ogType);
    upsertMeta("property", "og:site_name", SITE_NAME);
    upsertMeta("property", "og:locale", "id_ID");
    upsertMeta("property", "og:title", resolvedTitle);
    upsertMeta("property", "og:description", resolvedDescription);
    upsertMeta("property", "og:url", canonicalUrl);
    upsertMeta("property", "og:image", imageUrl);

    upsertMeta("name", "twitter:card", "summary_large_image");
    upsertMeta("name", "twitter:title", resolvedTitle);
    upsertMeta("name", "twitter:description", resolvedDescription);
    upsertMeta("name", "twitter:image", imageUrl);

    setJsonLd(serializedLd ? JSON.parse(serializedLd) : null);

    return () => {
      setJsonLd(null);
    };
  }, [title, description, canonicalPath, ogType, ogImage, noindex, serializedLd]);
}

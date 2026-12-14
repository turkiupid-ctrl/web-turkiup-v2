import { supabase } from "./supabaseClient";

export const UNIVERSITY_TABLE = "universities";

export const slugifyUniversity = (title) => title.toLowerCase().replace(/–/g, "-").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

export const rowToUniversity = (row) => ({
  title: row.title || row.name,
  type: `${row.city || ""} · ${row.type || "Negeri"}`,
  img: row.img || row.image_url,
  logo: row.logo || row.logo_url,
  founded: String(row.founded || ""),
  href: `/universitas/${row.slug || slugifyUniversity(row.title || row.name)}`,
  ...row,
});

export const universityToRow = (university) => ({
  slug: university.slug || slugifyUniversity(university.title || university.name),
  title: university.title || university.name,
  name: university.title || university.name,
  city: university.city || university.type?.split(" · ")[0] || "",
  ...(university.city_id ? { city_id: university.city_id } : {}),
  type: university.type?.includes(" · ") ? university.type.split(" · ").pop() : university.type || "Negeri",
  image_url: university.img || university.image_url || "",
  logo_url: university.logo || university.logo_url || "",
  founded: university.founded || "",
  website: university.website || "",
  instagram: university.instagram || "",
  youtube: university.youtube || "",
  description: university.description || "",
  turkey_ranking: university.turkeyRanking || university.turkey_ranking || "Belum tersedia",
  turkey_source: university.turkeySource || university.turkey_source || "Sumber belum tersedia",
  world_ranking: university.worldRanking || university.world_ranking || "Belum tersedia",
  world_source: university.worldSource || university.world_source || "Sumber belum tersedia",
  facts: university.facts || [],
  programs: university.programs || [],
  living_costs: university.livingCosts || university.living_costs || [],
  intakes: university.intakes || [],
  status: university.status || "Aktif",
});

export const fetchUniversities = async () => {
  if (!supabase) return { data: null, error: null };
  const result = await supabase.from(UNIVERSITY_TABLE).select("*").eq("status", "Aktif").order("title");
  return { data: result.data?.map(rowToUniversity) || [], error: result.error };
};

export const fetchUniversityBySlug = async (slug) => {
  if (!supabase) return { data: null, error: null };
  const result = await supabase.from(UNIVERSITY_TABLE).select("*").eq("slug", slug).eq("status", "Aktif").maybeSingle();
  return { data: result.data ? rowToUniversity(result.data) : null, error: result.error };
};

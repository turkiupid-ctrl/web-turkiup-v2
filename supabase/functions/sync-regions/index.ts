import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const apiBase = "https://api-services.sumopod.com";
const apiKey = Deno.env.get("REGIONAL_API_KEY") || "";
const supabase = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
);

const PAGE_SIZE = 100;
const PROVINCE_BATCH_SIZE = 3;
const CITY_BATCH_SIZE = 20;
const REQUEST_DELAY_MS = 75;
const MAX_RETRIES = 3;
const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function fetchRegions(path: string, level: string, parentCode: string | null = null) {
  let lastError = "";
  for (let attempt = 1; attempt <= MAX_RETRIES; attempt += 1) {
    try {
      const response = await fetch(`${apiBase}${path}`, { headers: { "x-api-key": apiKey } });
      if (response.ok) {
        const payload = await response.json();
        const items = Array.isArray(payload) ? payload : payload?.data;
        return (Array.isArray(items) ? items : [])
          .filter((item) => item.kode && item.nama)
          .map((item) => ({ code: item.kode, name: item.nama, level, parent_code: parentCode, synced_at: new Date().toISOString() }));
      }
      lastError = `Regional API error (${response.status}) for ${path}`;
      if (response.status >= 400 && response.status < 500 && response.status !== 429) break;
    } catch (error) {
      lastError = error instanceof Error ? error.message : String(error);
    }
    await sleep(500 * attempt);
  }
  throw new Error(lastError || `Unable to fetch ${path}`);
}

async function upsertRows(rows: Array<Record<string, unknown>>) {
  if (!rows.length) return;
  const { error } = await supabase.from("regions").upsert(rows, { onConflict: "code" });
  if (error) throw new Error(`Database upsert failed: ${error.message}`);
}

async function saveState(values: Record<string, unknown>) {
  const { error } = await supabase.from("region_sync_state").upsert({ id: true, ...values, updated_at: new Date().toISOString() });
  if (error) throw new Error(`Unable to save sync state: ${error.message}`);
}

Deno.serve(async () => {
  try {
    if (!apiKey) return Response.json({ error: "REGIONAL_API_KEY is not configured" }, { status: 500 });
    const { data: state, error: stateError } = await supabase.from("region_sync_state").select("last_synced_at, phase, province_index, city_index").eq("id", true).maybeSingle();
    if (stateError) throw new Error(`Unable to read sync state: ${stateError.message}`);
    const current = state || { last_synced_at: null, phase: "idle", province_index: 0, city_index: 0 };
    if (current.phase === "idle" && current.last_synced_at && Date.now() - new Date(current.last_synced_at).getTime() < 90 * 24 * 60 * 60 * 1000) return Response.json({ skipped: true, last_synced_at: current.last_synced_at });

    const provinces = await fetchRegions(`/api/v1/wilayah/provinsi?per_page=${PAGE_SIZE}`, "province");
    await upsertRows(provinces);
    let provinceIndex = Number(current.province_index || 0);
    let cityIndex = Number(current.city_index || 0);
    const startProvince = Math.min(provinceIndex, provinces.length);
    const endProvince = Math.min(startProvince + PROVINCE_BATCH_SIZE, provinces.length);
    let processedCities = 0;
    let processedDistricts = 0;

    for (let p = startProvince; p < endProvince; p += 1) {
      const province = provinces[p];
      const cities = await fetchRegions(`/api/v1/wilayah/provinsi/${province.code}/kota?per_page=${PAGE_SIZE}`, "city", province.code);
      await upsertRows(cities);
      const startCity = p === startProvince ? Math.min(cityIndex, cities.length) : 0;
      const endCity = Math.min(startCity + CITY_BATCH_SIZE, cities.length);
      for (let c = startCity; c < endCity; c += 1) {
        const districts = await fetchRegions(`/api/v1/wilayah/kota/${cities[c].code}/kecamatan?per_page=${PAGE_SIZE}`, "district", cities[c].code);
        await upsertRows(districts);
        processedDistricts += districts.length;
        cityIndex = c + 1;
        await saveState({ phase: "running", province_index: p, city_index: cityIndex });
        await sleep(REQUEST_DELAY_MS);
      }
      processedCities += endCity - startCity;
      if (endCity >= cities.length) {
        provinceIndex = p + 1;
        cityIndex = 0;
        await saveState({ phase: provinceIndex >= provinces.length ? "idle" : "running", province_index: provinceIndex, city_index: 0 });
      } else break;
      await sleep(REQUEST_DELAY_MS);
    }

    if (provinceIndex >= provinces.length) {
      const now = new Date().toISOString();
      await saveState({ phase: "idle", province_index: 0, city_index: 0, last_synced_at: now });
      return Response.json({ synced: true, complete: true, provinces: provinces.length, cities: processedCities, districts: processedDistricts, last_synced_at: now });
    }
    return Response.json({ synced: true, complete: false, next_province_index: provinceIndex, next_city_index: cityIndex, cities: processedCities, districts: processedDistricts });
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : String(error) }, { status: 500 });
  }
});

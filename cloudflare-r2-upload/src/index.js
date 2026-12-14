const corsHeaders = {
  "Access-Control-Allow-Origin": "https://turkiup.my.id",
  "Access-Control-Allow-Headers": "Authorization, Content-Type, X-File-Name, X-Upload-Folder",
  "Access-Control-Allow-Methods": "PUT, OPTIONS",
};

const allowedTypes = new Set(["image/jpeg", "image/png", "image/webp", "image/svg+xml"]);

export default {
  async fetch(request, env) {
    if (request.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
    if (request.method !== "PUT") return json({ error: "Method not allowed" }, 405);
    if (!request.headers.get("Authorization")) return json({ error: "Unauthorized" }, 401);

    const contentType = request.headers.get("Content-Type") || "";
    if (!allowedTypes.has(contentType)) return json({ error: "Format file tidak didukung" }, 400);
    const fileName = request.headers.get("X-File-Name") || "upload";
    const folder = request.headers.get("X-Upload-Folder") || "universities";
    const safeName = fileName.toLowerCase().replace(/[^a-z0-9.-]/g, "-");
    const key = `${folder}/${crypto.randomUUID()}-${safeName}`;
    await env.BUCKET.put(key, request.body, { httpMetadata: { contentType } });

    return json({ key, publicUrl: `${env.R2_PUBLIC_URL}/${key}` });
  },
};

function json(data, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });
}

const allowedOrigins = new Set([
  "https://turkiup.my.id",
  "https://www.turkiup.my.id",
  "http://localhost:3000",
]);

const getCorsHeaders = (request) => ({
  "Access-Control-Allow-Origin": allowedOrigins.has(request.headers.get("Origin")) ? request.headers.get("Origin") : "null",
  "Access-Control-Allow-Headers": "Authorization, Content-Type, X-File-Name, X-Upload-Folder",
  "Access-Control-Allow-Methods": "PUT, OPTIONS",
});

const allowedTypes = new Set(["image/jpeg", "image/png", "image/webp", "image/svg+xml"]);

export default {
  async fetch(request, env) {
    if (request.method === "OPTIONS") return new Response("ok", { headers: getCorsHeaders(request) });
    if (request.method !== "PUT") return json({ error: "Method not allowed" }, 405, request);
    if (!request.headers.get("Authorization")) return json({ error: "Unauthorized" }, 401, request);

    const contentType = request.headers.get("Content-Type") || "";
    const contentLength = Number(request.headers.get("Content-Length") || 0);
    if (contentLength > 1024 * 1024) return json({ error: "Ukuran gambar maksimal 1 MB" }, 413, request);
    if (!allowedTypes.has(contentType)) return json({ error: "Format file tidak didukung" }, 400, request);
    const fileName = request.headers.get("X-File-Name") || "upload";
    const folder = request.headers.get("X-Upload-Folder") || "universities";
    const safeName = fileName.toLowerCase().replace(/[^a-z0-9.-]/g, "-");
    const key = `${folder}/${crypto.randomUUID()}-${safeName}`;
    await env.BUCKET.put(key, request.body, { httpMetadata: { contentType } });

    return json({ key, publicUrl: `${env.R2_PUBLIC_URL}/${key}` }, 200, request);
  },
};

function json(data, status = 200, request) {
  return new Response(JSON.stringify(data), { status, headers: { ...getCorsHeaders(request), "Content-Type": "application/json" } });
}

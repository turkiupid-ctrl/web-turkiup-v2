const allowedOrigins = new Set([
  "https://turkiup.my.id",
  "https://www.turkiup.my.id",
  "https://turkiup.id",
  "https://www.turkiup.id",
  "https://panel.turkiup.id",
  "https://wa.turkiup.id",
  "http://localhost:3000",
  "http://localhost:3001",
]);

const getCorsHeaders = (request) => ({
  "Access-Control-Allow-Origin": allowedOrigins.has(request.headers.get("Origin")) ? request.headers.get("Origin") : "null",
  "Access-Control-Allow-Headers": "Authorization, Content-Type, X-File-Name, X-Upload-Folder",
  "Access-Control-Allow-Methods": "PUT, OPTIONS",
});

const allowedImageTypes = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/svg+xml",
]);

const allowedCrmTypes = new Set([
  ...allowedImageTypes,
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "text/plain",
  "audio/mpeg",
  "audio/mp3",
  "audio/mp4",
  "audio/ogg",
  "audio/wav",
  "audio/webm",
  "audio/aac",
  "video/mp4",
  "video/webm",
  "video/quicktime",
]);

export default {
  async fetch(request, env) {
    if (request.method === "OPTIONS") return new Response("ok", { headers: getCorsHeaders(request) });
    if (request.method !== "PUT") return json({ error: "Method not allowed" }, 405, request);
    if (!request.headers.get("Authorization")) return json({ error: "Unauthorized" }, 401, request);

    const rawContentType = request.headers.get("Content-Type") || "";
    const contentType = rawContentType.split(";")[0].trim().toLowerCase();
    const contentLength = Number(request.headers.get("Content-Length") || 0);
    const folder = request.headers.get("X-Upload-Folder") || "universities";
    const isWaCrm = folder.startsWith("wa-crm");

    const maxBytes = isWaCrm ? 10 * 1024 * 1024 : 1024 * 1024;
    if (contentLength > maxBytes) {
      return json(
        { error: isWaCrm ? "Ukuran file maksimal 10 MB" : "Ukuran gambar maksimal 1 MB" },
        413,
        request,
      );
    }

    const allowedSet = isWaCrm ? allowedCrmTypes : allowedImageTypes;
    if (!allowedSet.has(contentType)) {
      return json({ error: "Format file tidak didukung" }, 400, request);
    }

    const fileName = request.headers.get("X-File-Name") || "upload";
    const safeName = fileName.toLowerCase().replace(/[^a-z0-9.-]/g, "-");
    const key = `${folder}/${crypto.randomUUID()}-${safeName}`;
    await env.BUCKET.put(key, request.body, {
      httpMetadata: { contentType: rawContentType || contentType },
    });

    return json({ key, publicUrl: `${env.R2_PUBLIC_URL}/${key}` }, 200, request);
  },
};

function json(data, status = 200, request) {
  return new Response(JSON.stringify(data), { status, headers: { ...getCorsHeaders(request), "Content-Type": "application/json" } });
}

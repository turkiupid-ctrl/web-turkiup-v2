module.exports = async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");

  if (req.method === "OPTIONS") {
    return res.status(204).end();
  }

  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const {
      analyzeRiasecProfile,
    } = require("../src/tes-minat-bakat/api/analyzeHandler");

    let body = req.body;
    if (typeof body === "string") {
      body = JSON.parse(body || "{}");
    }

    const result = await analyzeRiasecProfile(body || {});
    return res.status(200).json(result);
  } catch (err) {
    console.error("[/api/analyze] Error:", err);
    return res.status(500).json({
      error:
        err instanceof Error
          ? err.message
          : "Terjadi kesalahan saat menganalisis hasil tes.",
    });
  }
};

const { google } = require("@ai-sdk/google");
const { generateText, Output } = require("ai");
const { z } = require("zod");

const requestSchema = z.object({
  pairs: z
    .array(
      z.object({
        slot: z.number(),
        campusName: z.string(),
        city: z.string(),
        type: z.string(),
        turkeyRank: z.string(),
        worldRank: z.string(),
        livingCostMonthly: z.number(),
        majorName: z.string(),
        faculty: z.string(),
        language: z.string(),
        tuition: z.string(),
      }),
    )
    .min(1, "Pilih minimal 1 pasangan kampus dan jurusan untuk dianalisa.")
    .max(3),
  questionnaire: z.object({
    priority: z.string().trim().min(1).max(120),
    cityPref: z.string().trim().min(1).max(120),
    careerGoal: z.string().trim().min(1).max(120),
  }),
});

const comparisonAnalysisSchema = z.object({
  headline: z
    .string()
    .describe(
      "Ringkasan rekomendasi utama dalam 1 kalimat singkat bahasa Indonesia (misalnya menyebut pasangan jurusan & kampus yang paling sesuai, atau arahan jika siswa masih bingung).",
    ),
  reasons: z
    .array(z.string())
    .min(3)
    .max(4)
    .describe(
      "3-4 poin analisis mendalam dalam bahasa Indonesia yang menjelaskan kecocokan biaya kuliah, biaya hidup, karakter kota, ranking, dan prospek karir sesuai jawaban siswa. Jika siswa menjawab masih bingung atau ragu, berikan panduan yang menenangkan dan konkret berdasarkan data perbandingan.",
    ),
});

async function analyzeComparisonChoices(body) {
  const apiKey = process.env.GOOGLE_GENERATIVE_AI_API_KEY;
  if (!apiKey || apiKey.includes("your-google-generative-ai-api-key")) {
    throw new Error(
      "GOOGLE_GENERATIVE_AI_API_KEY belum diisi dengan API key Gemini yang valid di frontend/src/tes-minat-bakat/.env.local",
    );
  }

  const parsed = requestSchema.safeParse(body);
  if (!parsed.success) {
    throw new Error("Data perbandingan atau kuesioner tidak valid.");
  }

  const { pairs, questionnaire } = parsed.data;
  const modelCandidates = [
    "gemini-3.5-flash-lite",
    "gemini-3.5-flash",
    "gemini-flash-latest",
    "gemini-2.5-flash-lite",
  ];

  let lastError;
  for (const modelId of modelCandidates) {
    try {
      const result = await generateText({
        model: google(modelId),
        maxRetries: 1,
        output: Output.object({
          schema: comparisonAnalysisSchema,
        }),
        system: `Kamu adalah Konselor Pendidikan TurkiUp yang membantu calon mahasiswa Indonesia memilih kampus dan jurusan terbaik di Türkiye.
Tugasmu:
1. Bandingkan pasangan kampus & jurusan yang dipilih siswa (termasuk biaya kuliah/tahun, biaya hidup bulanan, kota, bahasa pengantar, dan ranking).
2. Hubungkan secara cerdas dengan 3 jawaban kuesioner siswa (Prioritas Utama, Preferensi Lingkungan Kota, Fokus Karir).
3. Jika siswa menulis masih bingung, belum yakin, atau jawaban singkat/umum, jangan mengulang kata "masih bingung" secara kaku — berikan arahan yang membantu, membandingkan opsi paling aman secara biaya atau paling kuat secara prospek.
4. Gunakan bahasa Indonesia yang hangat, jelas, jujur, dan langsung ke inti.`,
        prompt: `Pilihan Kampus & Jurusan Siswa:
${JSON.stringify(pairs, null, 2)}

Jawaban Kuesioner Siswa:
- Prioritas Utama: ${questionnaire.priority}
- Preferensi Lingkungan Kota: ${questionnaire.cityPref}
- Fokus Karir: ${questionnaire.careerGoal}

Berikan 1 headline rekomendasi dan 3-4 poin analisis yang personal dan konkret.`,
      });

      return result.output;
    } catch (err) {
      lastError = err;
    }
  }

  throw lastError || new Error("Gagal mendapatkan analisa dari layanan AI.");
}

module.exports = { analyzeComparisonChoices };

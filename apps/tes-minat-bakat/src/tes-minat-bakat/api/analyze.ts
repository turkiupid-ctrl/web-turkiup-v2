import { google } from '@ai-sdk/google';
import { createClient } from '@supabase/supabase-js';
import { generateText, Output, stepCountIs, tool } from 'ai';
import { z } from 'zod';

const requestSchema = z.object({
  scores: z.object({
    R: z.number().min(0).max(100),
    I: z.number().min(0).max(100),
    A: z.number().min(0).max(100),
    S: z.number().min(0).max(100),
    E: z.number().min(0).max(100),
    C: z.number().min(0).max(100),
  }),
  hollandCode: z.string().min(1),
  reflections: z.object({
    favorites: z.string().trim().min(1, 'Mata pelajaran favorit wajib diisi.'),
    avoided: z.string().trim().min(1, 'Hal yang paling dihindari wajib diisi.'),
    workEnvironment: z.string().trim().min(1, 'Gambaran lingkungan kerja wajib diisi.'),
  }),
});

const analysisSchema = z.object({
  hollandCode: z.string().describe('Kode Holland 3 huruf tertinggi, misalnya "I-A-S"'),
  personalitySummary: z
    .string()
    .describe(
      'Analisis mendalam tentang gaya belajar, kekuatan utama, dan karakter siswa dalam bahasa Indonesia yang hangat dan suportif'
    ),
  topMajors: z
    .array(
      z.object({
        majorName: z.string().describe('Nama jurusan kuliah'),
        category: z.string().describe('Rumpun/kategori jurusan, misalnya Teknologi & Rekayasa'),
        matchPercentage: z.number().min(0).max(100).describe('Persentase kecocokan 0-100'),
        whyItFits: z
          .string()
          .describe(
            'Alasan personal mengapa jurusan ini cocok dengan skor RIASEC dan jawaban refleksi siswa'
          ),
        realityCheck: z
          .string()
          .describe(
            'Peringatan Realita Kuliah: mata kuliah tersulit, beban tugas, atau tantangan nyata di jurusan ini'
          ),
        careerPaths: z
          .array(z.string())
          .min(2)
          .max(5)
          .describe('Daftar prospek karier setelah lulus'),
      })
    )
    .length(3)
    .describe('Tepat 3 rekomendasi jurusan terbaik'),
  alternativeMajors: z
    .array(
      z.object({
        majorName: z.string().describe('Nama jurusan alternatif'),
        category: z.string().describe('Rumpun/kategori jurusan'),
        matchPercentage: z
          .number()
          .min(0)
          .max(100)
          .describe('Persentase kecocokan 0-100'),
        shortReason: z
          .string()
          .describe(
            'Ringkasan 1-2 kalimat mengapa jurusan ini layak dipertimbangkan sebagai alternatif'
          ),
      })
    )
    .length(3)
    .describe(
      'Tepat 3 jurusan alternatif lainnya yang masih relevan dan berbeda dari 3 jurusan utama maupun jurusan yang dihindari'
    ),
  avoidedMajors: z
    .array(
      z.object({
        majorName: z.string().describe('Nama jurusan yang sebaiknya dihindari'),
        reasonToAvoid: z
          .string()
          .describe(
            'Alasan spesifik berdasarkan Red Flag Filter dan hal yang dibenci/dihindari siswa'
          ),
      })
    )
    .min(1)
    .max(2)
    .describe('1 sampai 2 jurusan yang sebaiknya dihindari'),
  actionPlan: z
    .array(z.string())
    .length(3)
    .describe('3 langkah konkret yang bisa dilakukan siswa sebelum memilih jurusan'),
});

function getSupabaseAdminClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceRoleKey) {
    throw new Error(
      'Konfigurasi Supabase belum lengkap. Pastikan NEXT_PUBLIC_SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY sudah diisi.'
    );
  }

  return createClient(supabaseUrl, serviceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

export async function analyzeRiasecProfile(body: unknown) {
  if (!process.env.GOOGLE_GENERATIVE_AI_API_KEY) {
    throw new Error('GOOGLE_GENERATIVE_AI_API_KEY belum dikonfigurasi di server.');
  }

  const parsed = requestSchema.safeParse(body);
  if (!parsed.success) {
    throw new Error('Data masukan tidak valid.');
  }

  const { scores, hollandCode, reflections } = parsed.data;
  const topCodes = hollandCode
    .split('-')
    .map((code) => code.trim().toUpperCase())
    .filter(Boolean);

  const getMajorsByRiasec = tool({
    description:
      'Mengambil daftar jurusan kuliah dari database Supabase berdasarkan kode RIASEC tertinggi siswa untuk mencocokkan minat, mata kuliah kunci, red flags, dan prospek karier.',
    inputSchema: z.object({
      riasecCodes: z
        .array(z.enum(['R', 'I', 'A', 'S', 'E', 'C']))
        .min(1)
        .max(3)
        .describe('Kode huruf RIASEC tertinggi milik siswa, misalnya ["I", "A", "S"]'),
    }),
    execute: async ({ riasecCodes }) => {
      const supabase = getSupabaseAdminClient();
      const orFilter = riasecCodes.map((code) => `riasec_code.ilike.%${code}%`).join(',');

      const { data, error } = await supabase
        .from('tmb_majors')
        .select('name, category, riasec_code, key_subjects, ideal_for, red_flags, career_prospects')
        .or(orFilter)
        .limit(20);

      if (error) {
        throw new Error(`Gagal mengambil data jurusan dari Supabase: ${error.message}`);
      }

      if (!data || data.length === 0) {
        const { data: fallbackData, error: fallbackError } = await supabase
          .from('tmb_majors')
          .select('name, category, riasec_code, key_subjects, ideal_for, red_flags, career_prospects')
          .limit(15);

        if (fallbackError) {
          throw new Error(`Gagal mengambil data jurusan cadangan: ${fallbackError.message}`);
        }

        return {
          matchedBy: 'fallback_all',
          majors: fallbackData ?? [],
        };
      }

      return {
        matchedBy: riasecCodes.join('-'),
        majors: data,
      };
    },
  });

  const result = await generateText({
    model: google('gemini-3.5-flash-lite'),
    tools: {
      getMajorsByRiasec,
    },
    stopWhen: stepCountIs(3),
    output: Output.object({
      schema: analysisSchema,
    }),
    system: `Kamu adalah Konselor Pendidikan & Karier AI yang ahli dalam psikometri RIASEC (Holland Code) dan kurikulum perguruan tinggi di Indonesia.
Tugasmu:
1. SELALU panggil tool \`getMajorsByRiasec\` terlebih dahulu menggunakan 3 kode RIASEC tertinggi siswa untuk mengambil referensi jurusan dari database Supabase.
2. Analisis secara mendalam kombinasi skor RIASEC siswa dan 3 jawaban refleksi terbukanya.
3. Berikan tepat 3 rekomendasi jurusan terbaik (\`topMajors\`) yang paling selaras dengan profil siswa, lengkap dengan peringatan "Realita Kuliah" (\`realityCheck\`) yang jujur (mata kuliah terberat, praktikum, atau beban tugasnya).
4. Terapkan Red Flag Filter untuk memilih 1-2 jurusan pada \`avoidedMajors\` yang berpotensi membuat siswa stres atau salah jurusan berdasarkan hal yang paling ia hindari/benci.
5. Berikan 3 langkah aksi konkret (\`actionPlan\`) yang realistis bagi siswa SMA/calon mahasiswa.
Gunakan bahasa Indonesia yang empatik, jelas, jujur, dan mudah dipahami pelajar.`,
    prompt: `Berikut adalah hasil tes RIASEC dan refleksi terbuka siswa:

- Holland Code (3 Tertinggi): ${hollandCode}
- Skor Dimensi RIASEC (0-100%):
  * Realistic (R): ${scores.R}%
  * Investigative (I): ${scores.I}%
  * Artistic (A): ${scores.A}%
  * Social (S): ${scores.S}%
  * Enterprising (E): ${scores.E}%
  * Conventional (C): ${scores.C}%

- Refleksi Terbuka Siswa:
  1. Mata pelajaran favorit & aktivitas waktu luang: ${reflections.favorites}
  2. Aktivitas, pelajaran, atau jenis tugas yang paling dihindari/dibenci: ${reflections.avoided}
  3. Gambaran lingkungan kerja yang diinginkan 5 tahun setelah lulus: ${reflections.workEnvironment}

Silakan panggil tool \`getMajorsByRiasec\` dengan kode ${JSON.stringify(topCodes)} terlebih dahulu, lalu hasilkan analisis terstruktur sesuai schema.`,
  });

  return result.output;
}

# Modul Tes Minat Bakat & Rekomendasi Jurusan AI Agent

Folder ini menampung modul aplikasi **Tes Minat Bakat & Rekomendasi Jurusan Kuliah Berbasis AI Agent** di dalam `frontend/src/tes-minat-bakat/`, mengikuti pola modular yang sama dengan `frontend/src/admin/`.

## Struktur

- `pages/TesMinatLandingPage.jsx` — Landing page (`/tes-minat-bakat`)
- `pages/TesMinatQuizPage.jsx` — Kuesioner interaktif 30 soal RIASEC (6 halaman) + 3 pertanyaan refleksi (`/tes-minat-bakat/test`)
- `pages/TesMinatResultPage.jsx` — Halaman hasil analisis, Holland Code, grafik 6 dimensi, 3 jurusan terbaik + Realita Kuliah, Red Flag Filter, dan cetak PDF (`/tes-minat-bakat/result`)
- `data/questions.js` — Konstanta 30 soal RIASEC, skala Likert, dan metadata dimensi RIASEC
- `api/analyze.ts` — Handler backend AI Agent (`ai` + `@ai-sdk/google` `gemini-3.5-flash-lite` + `@supabase/supabase-js` tool `getMajorsByRiasec`)
- `supabase/schema.sql` — Skema tabel `majors` dan contoh data awal Supabase
- `.env.example` — Daftar environment variables (`NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `GOOGLE_GENERATIVE_AI_API_KEY`, `REACT_APP_ANALYZE_API_URL`)

## Integrasi Auth / Login Page

Karena berada di dalam `frontend/src` dan terhubung melalui `src/App.js`, modul ini dapat langsung dibungkus dengan guard/login page yang sama ketika sistem autentikasi siswa & admin diterapkan.

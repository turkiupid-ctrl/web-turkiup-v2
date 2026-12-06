# PRD – Clone Landing Page "The Social Media Manager Insider"

## Original problem statement

"Buatkan clone landingpage dari gambar dengan sama percis tampilannya dan tetap responsif untuk tampilan mobile"
User choices: AI-generated images resembling the design; static only (buttons visual); custom palette – off-white #F6F6F0 (60%), navy #0B0D1A (30%), lime #CDF500 (CTA), orange #FF6B35 (badges/labels/icons), slate #64748B (secondary text), #E2E8F0 (lines/cards), pale lime #F7FEE7 (alternating sections).

## Architecture

- React (CRA) static landing page, Tailwind, framer-motion, lenis smooth scroll. No backend usage.
- Components: /app/frontend/src/components/landing/\* ; content in /app/frontend/src/data/content.js ; images in /app/frontend/public/images ; favicon.svg

## User personas

- Aspiring freelance social media managers browsing the course offer.

## Implemented (2026-12-02)

- Navbar (glass, mobile drawer), hero with masked line reveal, 3D mouse tilt + scroll parallax, floating cards, animated income chart
- Trusted-by slow marquee, 6-pillar learn grid, portfolio carousel (scroll-snap on mobile), 3 pricing packages, client logos, testimonial up/down carousel, instructor banner with parallax, navy footer with rotating badge
- Fully responsive (verified 1440px & 390px)

## Rebrand ke TurkiUp (2026-12-03)

- User request: "Saya ingin mengubah isi konten sesuai infomasi barnd saya dengan tetap mempertahankan desain sekarang" – Brand TurkiUp, tagline "Teman Kuliah Turki", https://www.turkiup.my.id/, target masyarakat Indonesia
- Semua konten berbahasa Indonesia, data diambil dari brief + website turkiup.my.id (layanan & harga, kontak, testimoni, kampus pilihan, link register/universitas/checkout/WhatsApp)
- Foto hero & banner baru (AI, mahasiswi Indonesia berhijab); foto kampus disalin dari website TurkiUp ke /public/images/uni\_\*.webp
- Data in /app/frontend/src/data/content.js

## Peta Kampus (2026-12-06)

- Section #peta (TurkeyMap.jsx, MapPin.jsx, CityPanel.jsx) after Berita Terbaru: SVG 81 provinsi (data/turkeyMap.js, generated from cihadturhan/tr-geojson, `project(lat,lng)` Mercator), 1 pin per kampus at real lat/lng (OpenStreetMap, verifiable via Google Maps link), pilih kota = zoom ke kota, "Seluruh Turki" reset, hover kampus di list → logo muncul di pin.

## Halaman Berita (2026-12-06)

- Routes: /berita (list, filter Semua/Beasiswa/Asrama, featured card) & /berita/:slug (artikel: reading progress, share WA/Telegram/FB/salin link, body blocks, CTA WhatsApp, Baca juga). Data: /app/frontend/src/data/news.js (2 artikel dari turkiup.my.id). Navbar + footer link "Berita".

## Jadwal Pendaftaran (2026-12-03)

- Section #jadwal (Schedule.jsx) after Universitas: 6 kampus, status otomatis dari tanggal open/close di SCHEDULE (content.js), filter Semua/Sedang Buka/Segera Dibuka, empty state + reminder WhatsApp. Tanggal masih null (website TurkiUp belum punya data jadwal).

## Backlog

- P1: Real enroll/checkout link, promo video modal
- P2: FAQ section (nav link currently points to footer), real brand SVG logos

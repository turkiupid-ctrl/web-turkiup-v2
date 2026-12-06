# Panduan Pengembangan Website TurkiUp

Panduan ini menjelaskan struktur kode, fitur di setiap bagian, dan cara mengubah atau menambah konten.
Untuk aturan tampilan (warna, huruf, tombol, kartu, animasi), baca **[PANDUAN-DESAIN.md](./PANDUAN-DESAIN.md)**.

---

## 1. Teknologi

| Bagian       | Teknologi                                                  |
| ------------ | ---------------------------------------------------------- |
| Tampilan     | React 19 (Create React App + CRACO)                        |
| Styling      | Tailwind CSS (warna & font kustom di `tailwind.config.js`) |
| Animasi      | framer-motion (reveal, hover, transisi)                    |
| Scroll halus | lenis                                                      |
| Ikon         | lucide-react (jangan pakai emoji sebagai ikon)             |
| Routing      | react-router-dom (`/`, `/berita`, `/berita/:slug`)         |
| Backend      | Tidak dipakai. Semua konten statis di folder `src/data/`   |

Instal paket baru **selalu dengan `yarn add nama-paket`** (jangan npm).

---

## 2. Struktur Folder

```
frontend/
├── public/
│   ├── index.html              # judul tab, meta deskripsi, font Google, favicon
│   ├── favicon.svg             # ikon tab (logo TurkiUp)
│   └── images/                 # semua gambar (webp)
│       ├── hero_student.webp   # foto hero (latar transparan)
│       ├── student.webp        # foto banner "Halo, kami TurkiUp!"
│       ├── uni_*.webp          # foto kampus
│       ├── logo_*.webp         # logo kampus (untuk pin peta)
│       ├── news_*.webp         # foto artikel berita
│       └── av_*.webp           # foto kecil di hero
└── src/
    ├── App.js                  # routing + urutan bagian di Beranda + lenis
    ├── App.css                 # animasi marquee, efek grain, warna seleksi teks
    ├── data/
    │   ├── content.js          # SEMUA teks & data Beranda (menu, kampus, layanan, testimoni, kontak)
    │   ├── news.js             # artikel berita
    │   └── turkeyMap.js        # bentuk 81 provinsi + fungsi project(lat, lng)
    ├── pages/
    │   ├── NewsList.jsx        # halaman /berita
    │   └── NewsDetail.jsx      # halaman /berita/:slug
    └── components/
        ├── landing/            # bagian-bagian Beranda + komponen bersama
        └── news/               # NewsCard & ArticleBody
```

**Aturan utama:** teks dan data diubah di `src/data/`, bukan di dalam komponen.

---

## 3. Urutan Bagian di Beranda

Urutan diatur di `src/App.js` (komponen `Home`). Untuk memindah bagian, pindahkan barisnya.

| #   | Bagian                       | File                                             | id (untuk menu) | Latar                   |
| --- | ---------------------------- | ------------------------------------------------ | --------------- | ----------------------- |
| 1   | Navbar                       | `Navbar.jsx`                                     | –               | paper transparan + blur |
| 2   | Hero                         | `Hero.jsx` + `HeroVisual.jsx`                    | `#home`         | `bg-paper`              |
| 3   | Deretan kampus berjalan      | `Trusted.jsx`                                    | –               | `bg-mint`               |
| 4   | Keunggulan TurkiUp           | `Learn.jsx`                                      | `#learn`        | `bg-paper`              |
| 5   | Universitas pilihan          | `Work.jsx`                                       | `#work`         | `bg-[#EFEFE6]`          |
| 6   | Jadwal pendaftaran           | `Schedule.jsx`                                   | `#jadwal`       | `bg-paper`              |
| 7   | Layanan & harga              | `Pricing.jsx`                                    | `#packages`     | `bg-mint`               |
| 8   | Deretan keunggulan (ikon)    | `Clients.jsx`                                    | –               | `bg-paper`              |
| 9   | Testimoni                    | `Testimonials.jsx`                               | `#testimonials` | `bg-[#EFEFE6]`          |
| 10  | Berita terbaru               | `LatestNews.jsx`                                 | `#berita`       | `bg-paper`              |
| 11  | Peta kampus                  | `TurkeyMap.jsx` + `MapPin.jsx` + `CityPanel.jsx` | `#peta`         | `bg-paper`              |
| 12  | Banner "Halo, kami TurkiUp!" | `Instructor.jsx`                                 | `#about`        | kartu navy              |
| 13  | Footer                       | `Footer.jsx`                                     | `#footer`       | `bg-navy`               |

Latar diselang-seling (paper → mint/abu hangat → paper) agar setiap bagian terlihat terpisah tanpa garis keras.

---

## 4. Fitur & Cara Mengubah Setiap Bagian

### 4.1 Navbar — `Navbar.jsx`

- **Fitur:** menempel di atas, efek blur, garis oranye di bawah menu aktif, menu HP (tombol ☰), tombol CTA "Daftar Gratis".
- **Ubah menu:** `NAV` di `content.js`.
  - `href: "#id"` untuk lompat ke bagian di Beranda (otomatis berfungsi juga dari halaman lain).
  - `href: "/halaman"` untuk pindah halaman.
- **Komponen yang bisa dipakai ulang:** `CtaButton` (tombol lime utama) dan `NavItem` (link pintar hash/halaman).

### 4.2 Hero — `Hero.jsx`, `HeroVisual.jsx`

- **Fitur:** judul muncul baris per baris (masked reveal), foto dengan efek parallax saat scroll, efek 3D mengikuti mouse, 3 kartu melayang, grafik garis beranimasi, konfeti melayang.
- **Ubah judul:** array `LINES` di `Hero.jsx` (satu item = satu baris).
- **Ubah kartu melayang:** isi `<Float>` di `HeroVisual.jsx`.
- **Ganti foto:** `public/images/hero_student.webp`. Foto harus berlatar **transparan** dan terpotong dari kepala sampai pinggang.

### 4.3 Deretan Kampus Berjalan — `Trusted.jsx`

- **Fitur:** marquee pelan (60 detik per putaran), berhenti saat disentuh mouse, tepi memudar.
- **Ubah nama kampus:** array `UNIS`. Kecepatan diatur di `App.css` (`.animate-marquee`).

### 4.4 Keunggulan — `Learn.jsx`

- **Fitur:** 6 kolom ikon, ikon berputar dan berubah lime saat disentuh mouse.
- **Ubah isi:** `LEARN` di `content.js`. `icon` adalah nama ikon dari lucide-react (cek di https://lucide.dev/icons).
- Komponen `Squiggle` (garis bergelombang di bawah judul) juga ada di file ini.

### 4.5 Universitas Pilihan — `Work.jsx`

- **Fitur:** carousel geser ke samping (snap), tombol panah kiri/kanan di sisi kartu, titik penanda posisi, foto membesar saat disentuh mouse.
- **Tambah kampus:** tambahkan objek di `WORKS` (`title`, `type`, `img`, `href`). Desktop menampilkan 3 kartu, HP 1 kartu.

### 4.6 Jadwal Pendaftaran — `Schedule.jsx`

- **Fitur:** status dihitung otomatis dari tanggal hari ini, filter Semua / Sedang Buka / Segera Dibuka, hitung mundur hari, ajakan reminder WhatsApp jika kategori kosong.
- **Isi tanggal:** `SCHEDULE` di `content.js`, format `"YYYY-MM-DD"`:
  ```js
  { uni: "Ankara University", city: "Ankara · Negeri", initials: "AU",
    open: "2027-01-10", close: "2027-02-28", href: "..." }
  ```
  | Kondisi                      | Label                  |
  | ---------------------------- | ---------------------- |
  | `open`/`close` = `null`      | Jadwal Menyusul        |
  | Hari ini sebelum `open`      | Segera Dibuka (oranye) |
  | Di antara `open` dan `close` | Sedang Buka (lime)     |
  | Setelah `close`              | Ditutup                |

### 4.7 Layanan & Harga — `Pricing.jsx`

- **Fitur:** 3 kartu, kartu tengah `popular: true` diberi bingkai navy + label "Paling Populer", kartu naik saat disentuh mouse.
- **Ubah:** `PACKAGES` di `content.js` (`id`, `name`, `price`, `note`, `icon`, `cta`, `href`, `features`). Gunakan tepat satu `popular: true`.

### 4.8 Deretan Keunggulan Ikon — `Clients.jsx`

- **Ubah:** `CLIENTS` di `content.js` (`icon` + `label`). Ideal 6 item (3 kolom di HP, 6 di desktop).

### 4.9 Testimoni — `Testimonials.jsx`

- **Fitur:** 2 kartu tampil, tombol ↑ ↓ berputar terus tanpa ujung, avatar berupa inisial.
- **Ubah:** `TESTIMONIALS` di `content.js` (`quote`, `name`, `role`, `initials`). **Hanya pakai testimoni asli.**

### 4.10 Berita Terbaru — `LatestNews.jsx`

- **Fitur:** otomatis menampilkan 3 artikel terbaru dari `news.js`. Jika artikel kurang dari 3, sisa tempat diisi kartu "Gabung Circle".

### 4.11 Peta Kampus — `TurkeyMap.jsx`, `MapPin.jsx`, `CityPanel.jsx`

- **Fitur:** 81 provinsi, nama provinsi muncul saat disentuh mouse, provinsi berkampus disorot, satu pin per kampus di koordinat asli, pilih kota = peta memperbesar, tombol "Seluruh Turki", logo muncul di pin saat kampus disorot, link Google Maps.
- **Tambah kampus:** tambahkan di `MAP_CAMPUSES` (`content.js`):
  ```js
  { key: "istanbul", uni: "Istanbul University", campus: "Beyazıt Kampüsü",
    lat: 41.0130, lng: 28.9640, city: "İstanbul",
    logo: "/images/logo_istanbul.webp", img: "/images/uni_istanbul.webp",
    href: "https://www.turkiup.my.id/universitas/..." }
  ```

  - `lat`/`lng`: di Google Maps klik kanan titik kampus, lalu klik angka koordinat untuk menyalinnya.
  - `city` harus **sama persis** dengan nama provinsi di peta (pakai huruf Turki, mis. `İstanbul`, `Eskişehir`) agar provinsinya ikut disorot.
  - Logo: PNG/WEBP persegi berlatar putih ±128 px.

### 4.12 Banner TurkiUp — `Instructor.jsx`

- **Fitur:** kartu navy, foto dengan parallax, 4 poin keunggulan, tombol WhatsApp.
- **Ubah poin:** `SARA_POINTS` di `content.js` (nama variabel lama, isinya poin TurkiUp).

### 4.13 Footer — `Footer.jsx`

- **Fitur:** kolom link, kontak (email, alamat, telepon), tombol sosial, lencana berputar "Teman kuliah Turki".
- **Ubah link:** `FOOTER_COLS` di `content.js`. Tambahkan `internal: true` untuk halaman di dalam website (mis. `/berita`).
- **Kontak & sosial:** langsung di `Footer.jsx` (`SOCIALS` dan bagian "Hubungi Kami").

---

## 5. Halaman Berita

### 5.1 Fitur

- `/berita`: judul dengan animasi, filter kategori, artikel terbaru tampil besar, sisanya kartu grid.
- `/berita/:slug`: label kategori, tanggal, waktu baca otomatis, foto dengan animasi buka, garis progres baca, tombol bagikan (WhatsApp, Telegram, Facebook, salin link), ajakan WhatsApp, "Baca juga".

### 5.2 Menambah Artikel — `src/data/news.js`

```js
{
  slug: "judul-artikel-pakai-strip",       // jadi URL: /berita/judul-artikel-pakai-strip
  title: "Judul Artikel",
  category: "Beasiswa",                    // harus ada di CATEGORIES
  date: "2026-12-01",
  img: "/images/news_nama.webp",
  excerpt: "Ringkasan 1–2 kalimat untuk kartu.",
  body: [ /* blok isi, lihat tabel */ ],
}
```

### 5.3 Jenis Blok Isi Artikel

Teks di semua blok mendukung **tebal** dengan `**kata**`.

| `type`  | Kegunaan                             | Contoh                                                              |
| ------- | ------------------------------------ | ------------------------------------------------------------------- |
| `lead`  | Paragraf pembuka (lebih besar)       | `{ type: "lead", text: "..." }`                                     |
| `p`     | Paragraf biasa                       | `{ type: "p", text: "..." }`                                        |
| `h2`    | Subjudul                             | `{ type: "h2", text: "..." }`                                       |
| `ol`    | Daftar bernomor                      | `{ type: "ol", items: ["...", "..."] }`                             |
| `links` | Kartu tautan                         | `{ type: "links", items: [{ title, desc, href }] }`                 |
| `note`  | Kotak perhatian (oranye)             | `{ type: "note", text: "**Perhatian:** ..." }`                      |
| `quote` | Kutipan besar (huruf tulisan tangan) | `{ type: "quote", text: "..." }`                                    |
| `stats` | Kotak angka navy                     | `{ type: "stats", items: [{ value: "5.000", label: "Penerima" }] }` |

Kategori baru: tambahkan ke `CATEGORIES` di `news.js`.

---

## 6. Menambah Bagian atau Halaman Baru

### 6.1 Bagian Baru di Beranda

1. Buat file `src/components/landing/NamaBagian.jsx` dengan template di **PANDUAN-DESAIN.md bagian 7**.
2. Simpan datanya di `content.js`.
3. Import dan letakkan di `Home` (`App.js`).
4. Jika perlu muncul di menu, tambahkan `{ label, href: "#id-bagian" }` ke `NAV`.

### 6.2 Halaman Baru

1. Buat `src/pages/NamaHalaman.jsx` (default export). Awali `<main>` dengan `pt-[110px]` agar tidak tertutup navbar, dan atur `document.title` di `useEffect`.
2. Tambahkan `<Route path="/nama" element={<NamaHalaman />} />` di `App.js`.
3. Pindah halaman pakai `<Link to="/nama">` dari react-router, bukan `<a href>`.

---

## 7. Checklist Sebelum Selesai

- [ ] Teks/data disimpan di `src/data/`, bukan di dalam komponen.
- [ ] Dicek di lebar **390 px (HP)** dan **1440 px (desktop)**, tidak ada geser horizontal.
- [ ] Setiap tombol, link, dan info penting punya `data-testid` unik (kebab-case).
- [ ] Gambar disimpan di `public/images/` (format webp), bukan link dari website lain.
- [ ] Link ke luar website memakai `target="_blank" rel="noopener noreferrer"`.
- [ ] Tidak ada data karangan (harga, angka, testimoni) yang belum dikonfirmasi.
- [ ] Mengikuti warna, tombol, dan animasi di **PANDUAN-DESAIN.md**.

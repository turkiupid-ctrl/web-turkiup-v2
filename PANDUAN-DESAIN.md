# Panduan Desain UI TurkiUp

Aturan tampilan agar setiap bagian baru konsisten dengan desain yang ada.
Semua warna & font sudah terdaftar di `frontend/tailwind.config.js`, jadi cukup pakai nama kelasnya.

---

## 1. Warna

| Peran               | Hex       | Kelas Tailwind              | Porsi   | Dipakai untuk                               |
| ------------------- | --------- | --------------------------- | ------- | ------------------------------------------- |
| Latar utama         | `#F6F6F0` | `bg-paper` / `text-paper`   | ±60%    | Hampir semua bagian                         |
| Navy                | `#0B0D1A` | `bg-navy` / `text-navy`     | ±30%    | Judul, teks utama, footer, kartu gelap      |
| Aksen utama         | `#CDF500` | `bg-lime` / `text-lime`     | ±10%    | Tombol CTA, sorotan kecil, status aktif     |
| Aksen sekunder      | `#FF6B35` | `bg-orange` / `text-orange` | sedikit | Label kecil (eyebrow), ikon, bintang, badge |
| Teks sekunder       | `#64748B` | `text-slate2`               | –       | Paragraf pendukung, keterangan              |
| Garis & kartu       | `#E2E8F0` | `border-line`               | –       | Border kartu, pemisah                       |
| Latar selang-seling | `#F7FEE7` | `bg-mint`                   | –       | Membedakan bagian                           |
| Abu hangat          | `#EFEFE6` | `bg-[#EFEFE6]`              | –       | Latar selang-seling kedua                   |
| Kartu               | `#FFFFFF` | `bg-white`                  | –       | Isi kartu                                   |

**Aturan warna**

- Lime **hanya** untuk aksi utama dan sorotan. Jangan untuk teks di atas latar terang (kontras rendah).
- Di atas latar navy, teks memakai `text-paper` (judul) atau `text-zinc-300` (paragraf). Jangan pakai `text-zinc-500` atau lebih gelap.
- Teks di atas lime selalu `text-navy`.
- Jangan menambah gradien ungu/biru atau warna di luar palet ini.

---

## 2. Tipografi

Font dimuat di `public/index.html`.

| Kelas          | Font    | Untuk                                                       |
| -------------- | ------- | ----------------------------------------------------------- |
| `font-display` | Outfit  | Judul, nama kartu, harga, angka                             |
| `font-body`    | DM Sans | Paragraf, tombol, label                                     |
| `font-script`  | Caveat  | Aksen tulisan tangan ("Tanpa ribet.", "Terbantu.", kutipan) |

**Skala ukuran**

| Elemen                   | Kelas                                                                                                         |
| ------------------------ | ------------------------------------------------------------------------------------------------------------- |
| H1 Hero                  | `font-display text-[44px] sm:text-6xl lg:text-[68px] font-bold leading-[1.02] tracking-tight`                 |
| H1 halaman lain          | `font-display text-[44px] sm:text-6xl font-bold leading-[1.02] tracking-tight`                                |
| H2 bagian                | `font-display text-[28px] sm:text-[30px] font-bold leading-tight text-navy`                                   |
| Aksen script di bawah H2 | `-mt-1 font-script text-[44px] font-bold leading-none text-navy`                                              |
| Judul kartu              | `font-display text-[15px] font-semibold text-navy` (kecil) / `text-xl font-bold` (besar)                      |
| Eyebrow                  | komponen `<Eyebrow>` (11–12 px, kapital, oranye, `tracking-[0.18em]`)                                         |
| Paragraf                 | `font-body text-sm leading-relaxed text-slate2` (bagian) / `text-base sm:text-[17px] leading-[1.8]` (artikel) |
| Keterangan kecil         | `font-body text-xs text-slate2` (minimal 11–12 px)                                                            |

Pola judul bagian: **Eyebrow → H2 → (script) → Squiggle → paragraf pendek**.

---

## 3. Tombol

Semua tombol berbentuk **pill** (`rounded-full`) dengan `font-body font-bold`.

### 3.1 Tombol Utama (CTA) — `CtaButton`

Lime, saat disentuh mouse warna navy menyapu dari kiri.

```jsx
import { CtaButton } from "./Navbar";
<CtaButton testid="hero-enroll-btn" href="https://...">
  Daftar Sekarang — Gratis
</CtaButton>;
```

Versi sederhana (tanpa efek sapu), misalnya di kartu navy:

```jsx
<a className="inline-flex rounded-full bg-lime px-6 py-3 font-body text-sm font-bold text-navy transition-transform duration-300 hover:-translate-y-0.5">
  Mulai Chat WhatsApp
</a>
```

### 3.2 Tombol Sekunder (Outline)

Putih dengan border, berubah navy + teks lime saat disentuh mouse, ikon panah bergeser.

```jsx
<a className="group inline-flex items-center gap-2 rounded-full border border-line bg-white px-5 py-2.5 font-body text-xs font-bold text-navy transition-colors duration-300 hover:bg-navy hover:text-lime">
  Lihat Semua{" "}
  <ChevronRight
    size={14}
    className="transition-transform duration-300 group-hover:translate-x-1"
  />
</a>
```

### 3.3 Tombol Filter / Tab

```jsx
const btn = (on) =>
  `rounded-full px-4 py-2 font-body text-xs font-bold transition-colors duration-300 ${
    on
      ? "bg-navy text-lime"
      : "border border-line bg-white text-navy hover:border-navy"
  }`;
```

### 3.4 Tombol Ikon Bulat (panah carousel, sosial)

```jsx
<button className="grid h-10 w-10 place-items-center rounded-full border border-line bg-white text-navy transition-colors duration-300 hover:bg-lime">
  <ArrowRight size={16} />
</button>
```

Di footer (latar navy): `border-white/25 text-paper hover:bg-lime hover:text-navy`, ukuran `h-8 w-8`.

### 3.5 Panah Kecil di Kartu

Bulatan lime berisi panah yang berputar saat kartu disentuh mouse:

```jsx
<span className="grid h-8 w-8 place-items-center rounded-full bg-lime text-navy transition-transform duration-300 group-hover:rotate-45">
  <ArrowUpRight size={14} />
</span>
```

---

## 4. Kartu, Badge & Elemen

| Elemen                       | Kelas                                                                                                   |
| ---------------------------- | ------------------------------------------------------------------------------------------------------- |
| Kartu standar                | `rounded-2xl border border-line bg-white p-4–6`                                                         |
| Kartu besar                  | `rounded-[24px]` atau `rounded-[28px]`                                                                  |
| Bayangan saat disentuh mouse | `hover:shadow-[0_20px_40px_-28px_rgba(11,13,26,0.45)]`                                                  |
| Kartu gelap                  | `rounded-[24px] bg-navy p-7` + teks `text-paper` / `text-zinc-300`                                      |
| Badge kategori               | `rounded-full bg-lime px-3 py-1 font-body text-[11px] font-bold uppercase tracking-[0.12em] text-navy`  |
| Badge oranye                 | `rounded-full bg-orange px-3 py-1 text-[11px] font-bold text-white`                                     |
| Avatar inisial               | `grid h-11 w-11 place-items-center rounded-full bg-navy font-display text-sm font-bold text-lime`       |
| Foto di kartu                | Bingkai tetap (`aspect-[16/10]` atau `aspect-[4/3]`) + `object-cover`, membesar `group-hover:scale-105` |
| Kotak perhatian              | `rounded-2xl border-l-4 border-orange bg-orange/10 p-5`                                                 |

Kelas `group` dipasang di pembungkus kartu agar efek hover anak elemen (`group-hover:`) berjalan.

---

## 5. Komponen Bersama

| Komponen               | Import dari           | Fungsi                                                  |
| ---------------------- | --------------------- | ------------------------------------------------------- |
| `Reveal`               | `./Reveal`            | Muncul halus saat di-scroll (`delay`, `y`, `className`) |
| `Eyebrow`              | `./Reveal`            | Label kecil oranye di atas judul                        |
| `Stars`                | `./Reveal`            | 5 bintang oranye                                        |
| `Confetti`             | `./Reveal`            | Hiasan melayang (`shape="leaf"`/`"dot"`, `color`)       |
| `EASE`                 | `./Reveal`            | Kurva animasi standar `[0.22, 1, 0.36, 1]`              |
| `Squiggle`             | `./Learn`             | Garis bergelombang di bawah judul (`color`)             |
| `CtaButton`, `NavItem` | `./Navbar`            | Tombol utama & link menu                                |
| `Logo`, `LogoMark`     | `./Logo`              | Logo TurkiUp                                            |
| `NewsCard`             | `../news/NewsCard`    | Kartu berita (`featured` untuk versi besar)             |
| `ArticleBody`          | `../news/ArticleBody` | Menampilkan blok isi artikel                            |

Di halaman `pages/`, path import diawali `../components/...`.

---

## 6. Animasi & Interaksi

- **Reveal saat scroll:** bungkus dengan `<Reveal>` (sudah memakai `whileInView`, `once: true`, `amount: 0.15`). Untuk daftar, beri jeda bertahap `delay={i * 0.08}`.
- **Judul baris per baris:** setiap baris dibungkus `<span className="block overflow-hidden">` lalu `motion.span` dari `y: "110%"` ke `0` (lihat `Hero.jsx`).
- **Transisi:** pakai properti spesifik (`transition-colors`, `transition-transform`, `transition-[fill]`) dengan `duration-300`. **Jangan** `transition-all`.
- **Hover standar:** tombol naik `hover:-translate-y-0.5`, kartu bayangan, foto membesar, panah berputar 45°.
- **Carousel/tab:** jangan pakai `AnimatePresence mode="wait"`, biarkan transisi keluar dan masuk tumpang tindih.
- **useEffect** selalu berbadan blok dan mengembalikan fungsi pembersih jika ada timer/listener:
  ```js
  useEffect(() => {
    const t = setTimeout(fn, 1600);
    return () => clearTimeout(t);
  }, []);
  ```
- **Daftar yang bisa di-scroll di dalam bagian:** tambahkan atribut `data-lenis-prevent` agar scroll halus halaman tidak mengganggu.
- Hiasan khusus (konfeti, efek 3D) hanya di bagian yang dihias, bukan di seluruh website.

---

## 7. Template Bagian Baru

Tata letak standar: **kolom judul kiri 230 px + konten kanan** di desktop, satu kolom di HP.

```jsx
import { Reveal, Eyebrow } from "./Reveal";
import { Squiggle } from "./Learn";
import { DATA_BARU } from "../../data/content";

export default function BagianBaru() {
  return (
    <section
      id="bagian-baru"
      className="bg-paper py-16 sm:py-20"
      data-testid="bagian-baru-section"
    >
      <div className="mx-auto grid max-w-[1200px] gap-10 px-5 lg:grid-cols-[230px_1fr] lg:px-8">
        <Reveal>
          <Eyebrow>Label Kecil</Eyebrow>
          <h2 className="mt-3 font-display text-[28px] font-bold leading-tight text-navy sm:text-[30px]">
            Judul
            <br />
            bagian
          </h2>
          <Squiggle className="mt-2 h-3 w-16" color="#FF6B35" />
          <p className="mt-5 max-w-[210px] font-body text-sm leading-relaxed text-slate2">
            Penjelasan singkat.
          </p>
        </Reveal>
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {DATA_BARU.map((item, i) => (
            <Reveal key={item.title} delay={i * 0.08} className="h-full">
              <div
                className="group h-full rounded-2xl border border-line bg-white p-6"
                data-testid={`bagian-baru-item-${i}`}
              >
                <h3 className="font-display text-[15px] font-semibold text-navy">
                  {item.title}
                </h3>
                <p className="mt-2 font-body text-[13px] leading-relaxed text-slate2">
                  {item.desc}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
```

Variasi judul di atas + konten di bawah: lihat `LatestNews.jsx` atau `TurkeyMap.jsx`.

---

## 8. Tata Letak & Responsif

| Aturan                | Nilai                                                                  |
| --------------------- | ---------------------------------------------------------------------- |
| Lebar maksimal konten | `mx-auto max-w-[1200px] px-5 lg:px-8`                                  |
| Jarak vertikal bagian | `py-16 sm:py-20` (bagian besar `py-20 sm:py-24`)                       |
| Jarak antar kartu     | `gap-5` atau `gap-6`                                                   |
| Titik pindah layout   | `md` (768 px) untuk grid 2 kolom, `lg` (1024 px) untuk layout dua sisi |
| Navbar                | tinggi 72 px, halaman baru mulai `pt-[110px]`                          |

- Selalu cek di **390 px**. Grid dan layout dua sisi menjadi satu kolom di HP.
- Jika menyembunyikan sesuatu di HP (`hidden lg:block`), sediakan versi HP-nya.
- Carousel horizontal di HP: `-mx-5 px-5 overflow-x-auto snap-x`, kartu `w-[78vw]`.
- Teks panjang di kartu: `line-clamp-2` / `truncate` + `min-w-0` pada pembungkus flex.

---

## 9. Ikon, Gambar & Penamaan

- **Ikon:** lucide-react, ukuran 14–18 (dalam tombol), 24–26 (ikon fitur), `strokeWidth` 1.6–1.8 untuk ikon besar.
- **Gambar:** simpan di `public/images/`, format webp, lebar ±1000 px (foto) / 128 px (logo). Selalu isi `alt` deskriptif.
- **data-testid:** wajib untuk tombol, link, input, dan info penting. Format kebab-case sesuai fungsi, mis. `schedule-filter-open`, `package-cta-gratis`.
- **Nama file komponen:** PascalCase (`BagianBaru.jsx`). Bagian/halaman memakai `export default`, komponen kecil memakai named export.

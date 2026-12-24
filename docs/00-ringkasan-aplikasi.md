# 00. Ringkasan Aplikasi — CV. Sevine Indonesia (Company Profile & Backoffice)

Gambaran lengkap aplikasi web **CV. Sevine Indonesia**: mulai dari tujuan sistem, tampilan antarmuka, halaman & fitur publik, seluruh modul panel admin, struktur data, hingga utilitas operasional yang berjalan saat ini.

---

## 1. Gambaran Umum & Arsitektur Singkat

Aplikasi ini adalah platform terpadu (**Laravel 13 + Inertia.js + React 18 TypeScript + Vite + Tailwind CSS**) yang menggabungkan:
1. **Website Company Profile & Etalase Publik:** Memperkenalkan profil perusahaan manufaktur tas, apparel, dan busana muslim **CV. Sevine Indonesia** (Ngawi & Malang), 5 lini brand (`SEVINE`, `klou`, `LALUNA`, `ASSAIF`, `NABIRA`), katalog produk, dokumentasi event, portal karir, dan saluran kemitraan B2B/Reseller.
2. **Panel Backoffice (Dashboard Admin):** Sistem manajemen konten internal agar tim operasional dapat mengelola katalog, kategori, brand, lowongan kerja, event, mitra kolaborasi, user admin, serta memantau statistik pengunjung secara langsung tanpa mengubah kode.

---

## 2. Tampilan & Pengalaman Antarmuka (UI/UX)

### A. Identitas Visual & Estetika
- **Gaya Desain:** *Doff Aesthetic* (warna matte/redam, garis batas tipis `1px`, minim bayangan berlebihan, ikon garis tipis `lucide-react` yang hemat dan fungsional).
- **Palet Warna Utama:**
  - **Publik & Konten (`doff.*`):** Doff Navy (`#1B2E4B`), Navy Dark (`#132238`), Warm Linen (`#F8FAFC`), Subtle (`#EEF2F6`), Slate (`#475569`), Terracotta (`#C27B66`), dan Gold (`#C5A880`).
  - **Tipografi Trio:** `Plus Jakarta Sans` (UI & paragraf), `Cormorant Garamond` (headline/quote editorial), dan `Space Grotesk` (kode SKU, nomor urut, metadata).
- **Interaksi & Responsivitas:** Smooth scroll **Lenis**, transisi halus **Motion** (`MotionConfig`), responsif penuh dari layar smartphone hingga desktop Full HD (`2xl`), serta tombol floating **Quick WhatsApp** dan **Back to Top**.

### B. 3 Jenis Tampilan Halaman
1. **Tampilan Publik (`ClassicProfile`, `ProductCatalog`, `ProductDetail`, `CareerDetail`):**
   - Header navigasi sticky (`MainNavbar`) dengan scroll-spy section aktif dan *off-canvas drawer* (`MobileNavigationDrawer`) di perangkat mobile, serta `MainFooter` di bagian bawah.
2. **Tampilan Login (`/login`):**
   - Tata letak *asymmetric split-screen* yang memadukan panel identitas brand Sevine (`AuthLoginBrandPanel`) dan kartu form autentikasi email + kata sandi (`AuthLoginFormCard`).
3. **Tampilan Dashboard Admin (`/admin/*`):**
   - Menggunakan pemisahan kontras 3 permukaan (*Three-Surface Contrast*): Sidebar navy gelap (`#071c3b` / header `#132238`), area kerja linen/abu lembut, dan kartu data putih matte (`.doff-card`).
   - **Collapsible Sidebar (`AdminSidebar`):** Lebar penuh (`w-64`) yang bisa diciutkan menjadi mode ikon (`w-16`) di desktop, dan berubah menjadi *drawer* mobile di layar kecil; dilengkapi menu akun di footer sidebar.
   - **Header Admin (`AdminHeader`):** Pencarian cepat kontekstual, indikator live visitor online, banner notifikasi flash (`AlertBanner`), serta menu akun (`AdminHeaderAccountMenu`) dan modal edit profil (`AdminProfileModal`).

---

## 3. Halaman & Fitur Publik

### A. Halaman Utama (`/`) — 13 Seksi Terintegrasi Database
| Urutan | Section ID | Komponen & Fungsi |
| :-: | :--- | :--- |
| 1 | `hero` | **Hero Banner** — Sambutan utama, positioning manufaktur, dan metrik pencapaian (`7+ Tahun`, `30.000+ Pcs/Bln`, `500.000+ Followers`). |
| 2 | `about` | **Profil, Nilai S-V-N & Visi-Misi** — Kisah perusahaan, nilai *Service Excellent, Vision Achievement, Never Give Up*, serta 1 visi & 6 misi strategis. |
| 3 | `brands` | **Showcase 5 Brand** — Kartu interaktif 5 merek naungan beserta modal detail profil, target pasar, dan tautan toko resmi. |
| 4 | `advantages` | **5 Keunggulan Pabrik** — Kapabilitas produksi *in-house*, tenaga ahli, ketepatan waktu, dan transparansi B2B. |
| 5 | `workflow` | **7 Tahap Alur Manufaktur** — Timeline proses kerja dari *Market Analysis* hingga *Delivery*. |
| 6 | `team` | **6 Divisi Organisasi** — Struktur departemen operasional dari Creative & Digital Marketing hingga HR. |
| 7 | `portfolio` | **Preview Katalog Produk** — Menampilkan hingga 8 produk aktif dari database beserta tombol menuju halaman katalog lengkap (`/catalog`). |
| 8 | `events` | **Dokumentasi Event Offline** — Galeri pameran & *booth* Sevine (dengan hover preview multi-foto & lightbox layar penuh). |
| 9 | `partners` | **Ekosistem 17+ Mitra Kolaborasi** — Pengelompokan mitra lintas sektor (*Beauty & Skincare, Hospitality & F&B, Retail & Company, Creative Community*). |
| 10 | `testimonials` | **Ulasan Pelanggan** — Slider testimoni bintang 5 Shopee lengkap dengan foto asli pembeli dan modal lightbox. |
| 11 | `faq` | **FAQ Accordion** — Pertanyaan umum seputar maklon, MOQ, sampling, reseller, dan kunjungan pabrik. |
| 12 | `contact` | **Lokasi Kantor & Form Kemitraan** — Info Pabrik Pusat Ngawi & Cabang Malang + formulir pengajuan kemitraan (`POST /inquiries`) yang tersimpan ke database dan terhubung ke WhatsApp PIC. |
| 13 | `careers` | **Portal Lowongan Kerja** — Daftar posisi aktif dari database yang mengarah ke halaman detail lowongan. |

### B. Halaman Publik Mandiri Lainnya
- **Katalog Produk (`/catalog`):** Etalase seluruh produk berstatus `Produksi Aktif` dengan pencarian teks, filter Brand, Kategori, dan Swatch Warna, paginasi, sinkronisasi filter ke URL, serta pelacakan klik CTA (`POST /telemetry/click`) menuju WhatsApp atau Shopee.
- **Detail Produk (`/catalog/{sku}`):** Galeri multi-foto + lightbox, pemilih varian warna HEX, harga (jika diset), kapasitas & spesifikasi teknis, tautan order Shopee/WhatsApp, serta rekomendasi produk terkait.
- **Detail Lowongan Karir (`/careers/{slug}`):** Informasi divisi, lokasi (`Ngawi`, `Malang`, `Remote`), tipe kerja (`Full-time`, `Part-time`, `Magang`), tanggung jawab & kualifikasi rich-text, daftar lowongan lain, dan tombol *"Lamar Posisi Ini"* yang membuka Google Form resmi sekaligus mencatat jumlah klik lamaran.

---

## 4. Modul Panel Backoffice Admin (`/admin/*`)

Seluruh menu admin dilindungi autentikasi sesi Laravel dan middleware `EnsureActiveAdminUser`:

| Grup | Modul & Rute | Fitur & Kemampuan Utama |
| :--- | :--- | :--- |
| **Overview** | **Ringkasan Utama** (`/admin`) | Kartu KPI total produk/kategori/lowongan/event/mitra, ringkasan status per brand, dan daftar item prioritas (`Review QC` & `Draft Sampling`). |
| **Overview** | **Statistik Kunjungan** (`/admin/monitoring`) | Jumlah pengunjung aktif real-time (`5 menit` terakhir), grafik tren kunjungan harian, metrik klik CTA (WhatsApp B2B, Shopee, Google Form Karir), feed `activity_logs` admin, dan status kesehatan sistem. |
| **Master Data** | **Katalog Produk** (`/admin/products`) | CRUD produk, multi-foto WebP, editor swatch warna HEX, harga opsional, status produksi, tabel 10 baris/halaman, filter brand/kategori/status, aksi massal (ubah status & hapus), **impor CSV** (maks. 200 SKU per batch), dan **ekspor Excel (`.xlsx`)**. |
| **Master Data** | **Kategori Produk** (`/admin/categories`) | CRUD kategori dinamis (nama, slug, deskripsi, urutan, status aktif) untuk pengelompokan produk di katalog publik. |
| **Master Data** | **5 Brand Ekosistem** (`/admin/brands`) | Pembaruan profil, tagline, deskripsi, target pasar, *highlight points*, logo, URL Shopee, dan status aktif 5 brand. |
| **Publikasi & Rekrutmen** | **Lowongan Kerja** (`/admin/careers`, `/admin/careers/create`) | CRUD lowongan dengan halaman pembuatan terpisah, editor rich-text **TipTap** (sanitasi HTML client & server), tautan Google Form, dan toggle cepat `Aktif` / `Ditutup`. |
| **Publikasi & Rekrutmen** | **Dokumentasi Event** (`/admin/events`) | CRUD kegiatan pameran offline dengan pengelolaan multi-foto galeri (*one-to-many*), penentuan cover, caption, urutan, dan status publikasi. |
| **Publikasi & Rekrutmen** | **Mitra Kolaborasi** (`/admin/collaborations`) | CRUD mitra B2B & komunitas (nama, sektor industri, ruang lingkup, unggah logo, status `Mitra Aktif`/`Nonaktif`). |
| **Pengaturan** | **Manajemen User & Profil** (`/admin/users`, `/admin/profile`) | CRUD akun admin & toggle aktif/nonaktif (dengan proteksi agar akun login atau admin aktif terakhir tidak terhapus/nonaktif), serta edit profil mandiri (ubah nama & kata sandi dengan verifikasi password saat ini). |

---

## 5. Basis Data, Utilitas Data & Pengujian

- **Basis Data Relasional (15 Tabel):**
  - *Autentikasi & Hak Akses:* `users`, `sessions`, `password_reset_tokens`, serta tabel Spatie Permission (`roles`, `permissions`, `model_has_roles`, `model_has_permissions`, `role_has_permissions`).
  - *Katalog:* `brands`, `product_categories`, `products`, `product_swatches`, `product_images`.
  - *Publikasi & Karir:* `careers`, `events`, `event_images`, `partners`, `partnership_inquiries`, `testimonials`, `faqs`.
  - *Monitoring & Audit:* `visitor_sessions`, `daily_visitor_metrics`, `activity_logs`.
- **Seeder & Sinkronisasi Katalog Shopee:**
  - `SevineRolePermissionSeeder`, `SevineContentSeeder`, dan `ShopeeCatalogSeeder` mengisi data master awal hingga katalog produk Shopee resmi.
  - Perintah CLI `php artisan catalog:sync-shopee-images` mengunduh foto produk dari manifest Shopee dan mengonversinya otomatis ke `.webp` lokal.
- **Pengujian Otomatis (PHPUnit):**
  - `AdminInertiaFlowTest` (alur login, 9 halaman admin, CRUD produk, update profil, telemetri), `AdminUserRbacTest` (CRUD user & keamanan akses), dan `PublicSyncTest` (sinkronisasi data publik, detail SKU/karir, dan klik CTA).

---

## 6. Navigasi Dokumentasi Lanjutan

- Panduan instalasi & struktur teknis kode: [02 — Arsitektur & Spesifikasi Teknis](02-arsitektur-teknis.md)
- Token warna, tipografi & aturan visual: [03 — Desain UI/UX & Design System](03-desain-ui-ux.md)
- Strategi & status SEO: [04 — Perencanaan SEO & Pertumbuhan](04-seo-marketing.md)
- Detail teknis & riwayat pengembangan Phase 2: [06 — Dokumentasi Keseluruhan Phase 2](06-dokumentasi-phase-2.md) & [07 — Ringkasan Update Terakhir Phase 2](07-ringkasan-update-phase-2.md)
- Panduan pengguna klien: `docs/User_Manual_Sevine_Indonesia.pdf`

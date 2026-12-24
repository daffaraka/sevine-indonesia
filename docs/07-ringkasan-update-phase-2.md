# 07. Ringkasan Update Terakhir Phase 2 — CV. Sevine Indonesia

Ringkasan padat keseluruhan pembaruan **Phase 2** hingga kondisi kode terbaru (sinkron dengan commit `c6e9028` / 3 Desember 2026) pada arsitektur **Laravel 13 + Inertia.js + React 18 TypeScript**.

---

## 1. Fondasi Sistem, Autentikasi & Manajemen Akses

- **Unified Monolith (Laravel 13 + Inertia.js):** Transisi penuh ke aplikasi server-driven Inertia dengan persistent layout `AdminInertiaShell` dan shared props global (`auth.user`, `flash`, `liveOnlineVisitors`, `adminShell.menuCounts`).
- **Autentikasi & Proteksi Akun Aktif:** Login/logout standar Laravel (`/login`, `/logout`), penyesuaian nama aplikasi di `config/app.php` & Blade (`app.blade.php`), serta middleware `EnsureActiveAdminUser` yang langsung memutus sesi bila akun dinonaktifkan.
- **Manajemen User & Profil Mandiri:**
  - Halaman **Manajemen User** (`/admin/users`) disederhanakan untuk CRUD akun admin, toggle status aktif/nonaktif, serta proteksi agar akun yang sedang login atau admin aktif terakhir tidak terhapus/nonaktif.
  - Halaman `Access` RBAC lama dihapus dari sidebar (`ADMIN_MENU_DEFINITIONS` kini memuat **9 menu aktif** di 4 grup: *Overview*, *Master Data*, *Publikasi & Rekrutmen*, dan *Pengaturan*), sambil tetap mempertahankan fondasi Spatie Permission di backend.
  - **Edit Profil Mandiri (`PUT /admin/profile`):** Dapat diakses dari menu akun header (`AdminHeaderAccountMenu`) dan footer sidebar (`AdminSidebarAccountMenu`) untuk mengubah nama dan kata sandi dengan verifikasi password lama.

---

## 2. Pembaruan Modul Backoffice & Utilitas Admin

| Modul | Pembaruan Utama Terakhir |
| :--- | :--- |
| **Ringkasan & Monitoring** (`/admin`, `/admin/monitoring`) | Strip KPI operasional, status 5 brand, kartu *action items*, grafik tren pengunjung harian, live visitor online (`5 menit` terakhir), feed `activity_logs`, serta kesehatan sistem. |
| **Katalog Produk** (`/admin/products`) | Penambahan kolom harga opsional (`price`), default tabel **10 baris per halaman**, filter kategori dengan pencarian, pemisahan komponen tabel & toolbar, bulk ubah status/hapus, impor CSV massal (maks. 200 baris), serta **ekspor Excel (`.xlsx`)** via `xlsx`. |
| **Kategori & 5 Brand** (`/admin/categories`, `/admin/brands`) | Pemisahan komponen tabel & toolbar kategori, serta pengelolaan profil 5 brand naungan (`SEVINE`, `klou`, `LALUNA`, `ASSAIF`, `NABIRA`). |
| **Lowongan Kerja** (`/admin/careers`, `/admin/careers/create`) | **Halaman buat lowker terpisah** (`/admin/careers/create`) dengan editor rich-text **TipTap** (termasuk sanitasi HTML), integrasi URL **Google Form**, dan toggle status `Aktif`/`Ditutup`. |
| **Event & Mitra** (`/admin/events`, `/admin/collaborations`) | Pemisahan tabel & toolbar modular, pengelolaan multi-foto galeri event (*one-to-many*), hover media preview, serta CRUD direktori mitra B2B aktif/nonaktif. |
| **UI Shell & UX Admin** | Sidebar collapsible (`w-64` ↔ `w-16` di desktop, drawer di mobile), komponen `AdminTooltip`, `AdminDraftStatusBar` (simpan draf modal sementara), dan penyelarasan kontras permukaan dashboard. |

---

## 3. Halaman Publik, Katalog Shopee & Telemetri

- **Sinkronisasi Penuh dengan Database:** Halaman beranda (`/`) dan katalog (`/catalog`) menerima data langsung dari 8 tabel DB via `PublicProfileController` (menggantikan ketergantungan data statis), didukung `PublicSyncMapper.ts` dan seeder terbaru (`SevineContentSeeder` + `ShopeeCatalogSeeder`).
- **Sinkronisasi Katalog & Foto Shopee:**
  - `ShopeeCatalogSeeder` didaftarkan di `DatabaseSeeder` untuk memuat produk resmi Sevine beserta harga dan variannya.
  - Command Artisan `php artisan catalog:sync-shopee-images` mengunduh gambar dari manifest Shopee dan mengonversinya otomatis ke format `.webp` lokal via PHP GD.
- **Halaman Detail Produk (`/catalog/{sku}`):** Menampilkan galeri lightbox, pemilih swatch warna, produk terkait, paginasi katalog, sinkronisasi filter ke URL (`useCatalogUrlSync`), dan penambahan otomatis `views_count`.
- **Portal & Halaman Detail Karir (`/careers/{slug}`):** Menampilkan kualifikasi & tanggung jawab lowongan aktif (404 jika nonaktif), lowongan lainnya, serta CTA ke Google Form resmi.
- **Telemetri & Pengalaman Pengunjung:**
  - Middleware `TrackPublicVisitorMiddleware` + endpoint `POST /telemetry/click` melacak klik **WhatsApp B2B**, **Shopee**, dan **Google Form Karir** (`apply_clicks_count` + `daily_visitor_metrics`), serta `POST /inquiries` untuk menyimpan pengajuan kemitraan.
  - Penambahan smooth scroll **Lenis**, konfigurasi animasi global **Motion** (`MotionConfig`), penyeragaman breakpoint responsif `xs` hingga `2xl`, dan pembaruan tombol `BackToTop`.

---

## 4. Pengujian & Kebersihan Repositori

- **3 Feature Tests PHPUnit:** `AdminInertiaFlowTest` (login, 9 halaman admin, CRUD produk, update profil, telemetri), `AdminUserRbacTest` (manajemen user & proteksi RBAC), dan `PublicSyncTest` (sinkronisasi 8 modul publik, detail produk/karir, serta pelacakan klik CTA).
- **Konfigurasi Build & Git:** Pembaruan `.gitignore` untuk mengabaikan arsip lokal (`public/build.zip`, dokumen legal/invoice `docs/legal/`) dan merapikan dokumentasi proyek di folder `docs/`.

---

> Untuk detail teknis lengkap (skema tabel, daftar rute, migrasi, dan stack), lihat [06 — Dokumentasi Keseluruhan Phase 2](06-dokumentasi-phase-2.md).

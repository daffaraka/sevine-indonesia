# 06. Dokumentasi Keseluruhan Phase 2 — Dashboard Admin, Sinkronisasi Publik & Sistem Informasi

**Proyek:** Pengembangan Dashboard Admin & Sistem Informasi CV. Sevine Indonesia (Phase 2)  
**Arsitektur:** Unified Monolith — Laravel 13 (PHP 8.3+) + Inertia.js + React 18 (TypeScript) + Vite 5 + Tailwind CSS 3.4  
**Referensi Kontrak & SOW:** Arsip lokal `docs/legal/` (MoU `002/MOU/SEVINE-DEV/XI/2026` & SOW Phase 2)  
**Panduan Pengguna:** `docs/User_Manual_Sevine_Indonesia.pdf`

---

## 1. Ringkasan Eksekutif & Cakupan Phase 2

Phase 2 mentransformasi website company profile statis (Phase 1) menjadi **Sistem Informasi & Backoffice Terpadu** agar tim operasional CV. Sevine Indonesia dapat mengelola seluruh konten website secara mandiri tanpa mengubah kode sumber, sekaligus menampilkan pembaruan secara langsung ke halaman publik.

### Pemetaan Deliverables SOW Phase 2 & Pengembangannya

| # | Modul SOW Phase 2 | Implementasi Aktual di Codebase | Status |
| :-: | :--- | :--- | :---: |
| **1** | **Desain UI/UX, Shell Dashboard & Hak Akses** | Shell Inertia modular (`AdminInertiaShell`, `AdminSidebar` collapsible `#071c3b` & drawer mobile, `AdminHeader`, menu profil akun), autentikasi sesi Laravel, middleware `EnsureActiveAdminUser`, Manajemen User Admin (`/admin/users`), dan fondasi Spatie Permission (10 modul permission). | Selesai |
| **2** | **Modul Produk, Kategori & Katalog Publik** | CRUD Produk lengkap (multi-foto WebP, swatch warna HEX, harga opsional, status produksi, bulk status/hapus, impor CSV hingga 200 baris, ekspor Excel `.xlsx`), CRUD Kategori & 5 Brand, sinkronisasi katalog Shopee + CLI WebP, halaman `/catalog` dengan filter URL & paginasi, serta halaman detail `/catalog/{sku}`. | Selesai |
| **3** | **Modul Lowongan Kerja & Portal Karir** | CRUD Lowongan Kerja, halaman form buat lowker terpisah (`/admin/careers/create`), editor rich-text **TipTap** (sanitasi HTML server-side), filter lokasi (`Ngawi`/`Malang`/`Remote`), toggle status aktif/ditutup, tautan **Google Form** resmi, halaman detail publik `/careers/{slug}`, dan pelacakan klik lamaran. | Selesai |
| **4** | **Modul Dokumentasi Event & Galeri Publik** | Relasi *one-to-many* (`events` → `event_images`), pengelolaan multi-foto galeri, hover media preview, modal lightbox penampil layar penuh, serta sinkronisasi langsung ke seksi portofolio publik. | Selesai |
| **5** | **Modul Kolaborasi & Direktori Mitra** | CRUD 17+ mitra kolaborasi lintas sektor industri (`Mitra Aktif`/`Nonaktif`), unggah logo rekanan, serta sinkronisasi otomatis ke carousel/marquee mitra di beranda publik. | Selesai |
| **+** | **Ekspansi Operasional & Pengalaman Pengguna** | **Statistik Kunjungan & Telemetri Internal** (`/admin/monitoring`), log aktivitas admin (`activity_logs`), formulir inquiry kemitraan (`POST /inquiries`), smooth scroll **Lenis**, animasi **React Motion**, serta rangkaian **PHPUnit Feature Tests**. | Selesai |

---

## 2. Arsitektur Sistem & Alur Kerja Phase 2

### A. Diagram Alur Sistem

```mermaid
flowchart LR
    Start(("○ Start")) --> Req["Request Pengunjung"]
    Req --> Pub{"Akses Publik"}
    Pub -->|Ya| Track["Middleware Telemetry"]
    Track --> PubCtrl["PublicProfileController"]
    PubCtrl --> InertiaPub["Halaman Publik Inertia"]
    Pub -->|Tidak| Auth["Middleware Auth"]
    Auth --> Active["Cek User Aktif"]
    Active --> AdmCtrl["Admin Controllers"]
    AdmCtrl --> DB[("Database Relasional")]
    PubCtrl --> DB
    AdmCtrl --> Log["Catat ActivityLog"]
    InertiaPub --> End((("● End")))
    Log --> End
```

### B. Tech Stack Lengkap Phase 2

#### Backend (`composer.json`)
| Paket | Versi | Fungsi Utama |
| :--- | :--- | :--- |
| `php` & `laravel/framework` | `^8.3` / `^13.17` | Core framework, routing, validasi, Eloquent ORM, dan sesi autentikasi. |
| `inertiajs/inertia-laravel` | `^3.7` | Protokol Modern Monolith yang mengirim props terstruktur ke React tanpa REST API boilerplate. |
| `spatie/laravel-permission` | `^8.5` | Manajemen Role & Permission granular berbasis guard `web`. |
| `tightenco/ziggy` | `^2.7` | Sinkronisasi named route Laravel agar dapat dipanggil aman di TypeScript. |
| `phpunit/phpunit` & `laravel/pint` | `^12.5` / `^1.27` | Pengujian otomatis (Feature & Unit tests) dan standarisasi gaya kode PHP. |

#### Frontend (`package.json`)
| Paket | Versi | Fungsi Utama |
| :--- | :--- | :--- |
| `react` & `typescript` | `^18.3.1` / `^5.5.3` | Komponen UI modular, strict interfaces, dan type-safety penuh. |
| `@inertiajs/react` | `^2.3.29` | Navigasi client-side, form submission, flash messages, dan shared shell props. |
| `vite` & `laravel-vite-plugin` | `^5.4.2` / `^1.3.0` | Bundler produksi cepat dan integrasi HMR dengan Laravel Blade. |
| `tailwindcss` | `^3.4.10` | Styling responsif dengan token warna `doff.*` dan `editorial.*`. |
| `@tiptap/react` & `starter-kit` | `^3.34.0` | Rich-text editor untuk kualifikasi dan tanggung jawab lowongan kerja. |
| `xlsx` (SheetJS) | `^0.18.5` | Ekspor data katalog produk ke format Excel (`.xlsx`) dengan lebar kolom otomatis. |
| `motion` & `lenis` | `^14.14.0` / `^1.3.28` | Transisi UI halus (`MotionConfig` global) dan smooth scrolling halaman publik. |
| `lucide-react` | `^0.441.0` | Ikon minimalis duo-tone garis tipis yang terukur. |

---

## 3. Peta Lengkap Rute Aplikasi (`routes/web.php`)

### A. Rute Publik & Telemetri
| Method | Endpoint | Route Name | Middleware | Controller / Fungsi |
| :---: | :--- | :--- | :--- | :--- |
| `GET` | `/` | `public.home` | `TrackPublicVisitorMiddleware` | `PublicProfileController@home` — Beranda profil tersinkronisasi 8 tabel DB. |
| `GET` | `/catalog` | `public.catalog` | `TrackPublicVisitorMiddleware` | `PublicProfileController@catalog` — Katalog produk publik dengan filter URL & paginasi. |
| `GET` | `/catalog/{sku}` | `public.catalog.show` | `TrackPublicVisitorMiddleware` | `PublicProfileController@productDetail` — Detail SKU, related products & increment `views_count`. |
| `GET` | `/careers/{career:slug}` | `public.careers.show` | `TrackPublicVisitorMiddleware` | `PublicProfileController@careerDetail` — Detail lowongan aktif & lowongan terkait. |
| `POST` | `/inquiries` | `public.inquiries.store` | `throttle:15,1` | `PublicProfileController@storeInquiry` — Simpan pengajuan kemitraan & catat metrik harian. |
| `POST` | `/telemetry/click` | `public.telemetry.click` | `throttle:60,1` | `TelemetryController@trackClick` — Catat klik CTA (`whatsapp`, `shopee`, `career`). |

### B. Rute Autentikasi
| Method | Endpoint | Route Name | Middleware | Controller |
| :---: | :--- | :--- | :--- | :--- |
| `GET` | `/login` | `login` | `guest` | `AuthenticatedSessionController@create` (`Pages/Auth/Login.tsx`) |
| `POST` | `/login` | `login.store` | `guest` | `AuthenticatedSessionController@store` |
| `POST` | `/logout` | `logout` | `auth` | `AuthenticatedSessionController@destroy` |

### C. Rute Panel Admin Backoffice (`prefix: /admin`, middleware: `auth`, `EnsureActiveAdminUser`)
| Modul | Endpoint | Method | Route Name | Controller |
| :--- | :--- | :---: | :--- | :--- |
| **Overview** | `/admin` | `GET` | `admin.dashboard` | `DashboardOverviewController@overview` |
| **Profil Akun** | `/admin/profile` | `PUT` | `admin.profile.update` | `ProfileController@update` |
| **Monitoring** | `/admin/monitoring` | `GET` | `admin.monitoring` | `MonitoringController@index` |
| **Katalog Produk** | `/admin/products` | `GET` / `POST` | `admin.products.index`, `.store` | `DashboardOverviewController@products`, `ProductController@store` |
| | `/admin/products/{product}` | `PUT` / `DELETE` | `admin.products.update`, `.destroy` | `ProductController@update`, `@destroy` |
| | `/admin/products/bulk-status` | `PATCH` | `admin.products.bulk-status` | `ProductController@bulkStatus` |
| | `/admin/products/bulk-delete` | `DELETE` | `admin.products.bulk-destroy` | `ProductController@bulkDestroy` |
| | `/admin/products/import-csv` | `POST` | `admin.products.import-csv` | `ProductController@importCsv` |
| **Kategori** | `/admin/categories` | `GET` / `POST` | `admin.categories.index`, `.store` | `DashboardOverviewController@categories`, `CategoryController@store` |
| | `/admin/categories/{category}` | `PUT` / `DELETE` | `admin.categories.update`, `.destroy` | `CategoryController@update`, `@destroy` |
| **5 Brand** | `/admin/brands` | `GET` | `admin.brands.index` | `DashboardOverviewController@brands` |
| | `/admin/brands/{brand}` | `PUT` | `admin.brands.update` | `BrandController@update` |
| **Lowongan Kerja** | `/admin/careers` | `GET` / `POST` | `admin.careers.index`, `.store` | `DashboardOverviewController@careers`, `CareerController@store` |
| | `/admin/careers/create` | `GET` | `admin.careers.create` | `CareerController@create` (`Pages/Admin/CareerCreate.tsx`) |
| | `/admin/careers/{career}` | `PUT` / `DELETE` | `admin.careers.update`, `.destroy` | `CareerController@update`, `@destroy` |
| | `/admin/careers/{career}/toggle-status` | `PATCH` | `admin.careers.toggle` | `CareerController@toggleStatus` |
| **Event** | `/admin/events` | `GET` / `POST` | `admin.events.index`, `.store` | `DashboardOverviewController@events`, `EventController@store` |
| | `/admin/events/{event}` | `PUT` / `DELETE` | `admin.events.update`, `.destroy` | `EventController@update`, `@destroy` |
| **Kolaborasi** | `/admin/collaborations` | `GET` | `admin.collaborations.index` | `DashboardOverviewController@collaborations` |
| | `/admin/partners` | `POST` | `admin.partners.store` | `PartnerController@store` |
| | `/admin/partners/{partner}` | `PUT` / `DELETE` | `admin.partners.update`, `.destroy` | `PartnerController@update`, `@destroy` |
| **Manajemen User** | `/admin/users` | `GET` / `POST` | `admin.users.index`, `.store` | `DashboardOverviewController@users`, `UserController@store` |
| | `/admin/users/{user}` | `PUT` / `DELETE` | `admin.users.update`, `.destroy` | `UserController@update`, `@destroy` |
| | `/admin/users/{user}/toggle-status` | `PATCH` | `admin.users.toggle` | `UserController@toggleStatus` |

---

## 4. Rincian Fungsional 9 Modul Backoffice & Sinkronisasi Publik

### 1. Ringkasan Utama (`Admin/Overview`)
- Menampilkan `AdminOverviewKpiStrip` (ringkasan total produk aktif, kategori, lowongan terbuka, event terpublikasi, dan mitra aktif).
- Kartu distribusi status per brand (`AdminBrandStatusSummaryCard`) dan daftar tindakan prioritas (`AdminActionItemsCard`) untuk produk berstatus `Review QC` atau `Draft Sampling`.
- Jika user tidak memiliki izin `overview`, controller otomatis mengalihkan ke rute modul pertama yang diizinkan via `AdminDashboardPayloadService::firstPermittedRouteName()`.

### 2. Statistik Kunjungan & Kondisi Website (`Admin/Monitoring`)
- Grafik tren pengunjung harian (`AdminDailyVisitorChartCard` & `AdminVisitorLineChart`).
- Ringkasan metrik klik CTA publik (`AdminMonitoringKpiRow`): klik WhatsApp B2B/Reseller, klik toko Shopee, dan klik formulir Google Form karir.
- Feed aktivitas admin secara kronologis (`AdminLiveActivityFeedCard`) dari tabel `activity_logs` serta indikator kesehatan sistem (`AdminRealtimeSystemHealthCard`).

### 3. Katalog Produk (`Admin/Products` ↔ `/catalog` & `/catalog/{sku}`)
- **Tabel & Toolbar Modular:** Default **10 baris per halaman**, pencarian teks, filter brand (5 lini Sevine), filter kategori (`AdminCategorySearchFilter`), dan filter status (`Produksi Aktif`, `Review QC`, `Draft Sampling`).
- **Aksi Massal (*Bulk Actions*):** Checkbox multi-pilih dengan bar aksi kontekstual (`AdminDatatableBulkBar`) untuk ubah status massal dan hapus massal (*soft delete*).
- **Varian & Media:** Editor swatch warna HEX (`AdminProductSwatchEditor`), pengelolaan multi-foto produk, kapasitas produksi, dan dukungan harga (`price`).
- **Impor CSV & Ekspor Excel (`.xlsx`):**
  - Modal pratinjau CSV (`AdminProductCsvImportModal` & `AdminCsvPreviewTable`) mendukung impor massal hingga **200 produk** per batch dengan validasi SKU unik.
  - Fungsi `exportRowsToExcel()` di [`AdminDashboardService.ts`](../resources/js/services/AdminDashboardService.ts) menghasilkan berkas `.xlsx` bertanggal otomatis dengan penyesuaian lebar kolom.
- **Sinkronisasi Halaman Publik:** Hanya produk berstatus `Produksi Aktif` yang tampil pada `/catalog` (dengan sinkronisasi filter URL via `useCatalogUrlSync.ts` dan paginasi) serta halaman detail `/catalog/{sku}` (galeri lightbox, swatch selector, produk terkait, dan pelacakan `views_count`).

### 4. Kategori Produk (`Admin/Categories`)
- Pengelolaan kategori dinamis (nama, slug, deskripsi, urutan, status aktif) dengan pemisahan komponen `AdminCategoryToolbar` dan `AdminCategoryTable` serta proteksi relasi produk.

### 5. 5 Brand Ekosistem (`Admin/Brands`)
- Pengelolaan profil 5 brand naungan (`SEVINE`, `klou`, `LALUNA`, `ASSAIF`, `NABIRA`): tagline, deskripsi, target pasar, *highlight points*, logo, tautan Shopee Official, dan status aktif.

### 6. Lowongan Kerja & Portal Karir (`Admin/Careers`, `Admin/CareerCreate` ↔ `/careers/{slug}`)
- **Halaman Buat Lowongan Terpisah (`/admin/careers/create`):** Menggunakan `AdminCareerFormPage` agar penulisan deskripsi panjang lebih lapang dibanding modal.
- **Rich Text Editor (TipTap):** `AdminRichTextEditor` & `AdminRichTextToolbar` untuk menulis kualifikasi dan tanggung jawab; disanitasi di sisi client (`richTextSanitizer.ts`) dan server (`strip_tags` whitelist di `CareerController`).
- **Rekrutmen Berbasis Google Form:** Admin menginput `googleFormUrl`; kandidat pada halaman detail `/careers/{slug}` (`CareerDetailPage`) mengeklik tombol lamar yang langsung membuka Google Form resmi sekaligus menembak endpoint `POST /telemetry/click` untuk menambah `apply_clicks_count`.
- **Kontrol Status:** Toggle cepat `Aktif` / `Ditutup`; lowongan nonaktif otomatis mengembalikan HTTP `404` pada rute publik.

### 7. Dokumentasi Event (`Admin/Events` ↔ Beranda)
- Mendukung relasi *one-to-many* (`events` → `event_images`) melalui `AdminEventGalleryInput` dan `AdminEventGalleryModal`.
- Setiap event menyimpan judul, lokasi, label tahun, deskripsi, status publikasi (`is_published`), foto cover, dan urutan galeri untuk lightbox publik.

### 8. Mitra Kolaborasi (`Admin/Collaborations` ↔ Beranda)
- CRUD direktori 17+ mitra korporasi/komunitas (`AdminCollaborationToolbar`, `AdminCollaborationTable`, `AdminPartnerFormModal`) dengan pengelompokan sektor industri, ruang lingkup peran, logo, dan status `Mitra Aktif` / `Nonaktif`.

### 9. Manajemen User Admin, Profil Akun & Keamanan Akses (`Admin/Users` & `/admin/profile`)
- **Manajemen Akun (`UserController`):** Tambah, ubah, toggle aktif/nonaktif, dan hapus akun admin dengan aturan pengamanan ketat:
  - Tidak dapat menonaktifkan atau menghapus akun yang sedang login.
  - Wajib menyisakan minimal satu akun admin yang aktif (*last-active-admin guard*).
- **Middleware `EnsureActiveAdminUser`:** Jika akun dinonaktifkan oleh admin lain saat sesi masih berjalan, sesi langsung di-invalidate dan diarahkan ke `/login` dengan pesan status.
- **Edit Profil Mandiri (`AdminProfileModal` & `ProfileController`):** Dapat diakses dari menu akun di header (`AdminHeaderAccountMenu`) maupun footer sidebar (`AdminSidebarAccountMenu`); hanya mengizinkan ubah nama & kata sandi dengan verifikasi `current_password` (email tidak dapat dimanipulasi dari payload profil).
- **Pondasi RBAC (Spatie Permission):** Terdaftar 10 permission modul (`overview`, `monitoring`, `products`, `categories`, `brands`, `careers`, `events`, `collaborations`, `users`, `access`) dengan role default sistem `admin`.

---

## 5. Skema Database, Migrasi, Seeder & Artisan Command

### A. Daftar 7 Migrasi Sevine
| Urutan Migrasi | Tabel / Perubahan Utama |
| :--- | :--- |
| `2026_01_01_000001_create_users_and_sessions_tables` | `users` (dengan kolom `is_active`), `password_reset_tokens`, `sessions`. |
| `2026_01_01_000002_create_spatie_permission_tables` | `roles` (dengan `description`, `is_system`), `permissions`, `model_has_roles`, `model_has_permissions`, `role_has_permissions`. |
| `2026_01_01_000003_create_catalog_tables` | `brands`, `product_categories`, `products`, `product_swatches`, `product_images`. |
| `2026_01_01_000004_create_publications_and_careers_tables` | `careers`, `events`, `event_images`, `partners`, `partnership_inquiries`, `testimonials`, `faqs`. |
| `2026_01_01_000005_create_monitoring_and_telemetry_tables` | `visitor_sessions`, `daily_visitor_metrics`, `activity_logs`. |
| `2026_01_01_000006_add_price_to_products_table` | Menambah kolom nullable `price` (`unsignedInteger`) pada tabel `products`. |
| `2026_01_01_000007_add_users_permission_to_roles` | Mendaftarkan permission `users` dan mengaitkannya ke role `admin`. |

### B. Seeder & Sinkronisasi Katalog Shopee
Urutan eksekusi pada [`DatabaseSeeder.php`](../database/seeders/DatabaseSeeder.php):
1. **`SevineRolePermissionSeeder`** — Membuat 10 permission modul, role sistem `admin`, serta akun admin default (`admin@sevine.co.id`).
2. **`SevineContentSeeder`** — Mengisi data master 5 brand, 6 kategori, 18 produk awal, 5 event, 17 mitra kolaborasi, 3 lowongan aktif + 1 nonaktif, 4 testimoni Shopee, dan 5 FAQ.
3. **`ShopeeCatalogSeeder`** — Mengimpor katalog produk Shopee resmi CV. Sevine Indonesia dari manifest JSON (`database/seeders/data/shopee_sevine_catalog.json`) beserta varian dan jalur gambar lokal WebP.

#### Perintah Sinkronisasi Gambar Produk WebP
```bash
# Unduh foto produk dari manifest Shopee dan konversi otomatis ke WebP lokal via PHP GD
php artisan catalog:sync-shopee-images

# Opsi lanjutan:
php artisan catalog:sync-shopee-images --force --max-width=900 --quality=82
```

---

## 6. Struktur Frontend & Standar UI/UX Phase 2

### A. Halaman Inertia (`resources/js/Pages/`)
- **Publik:** `Public/ClassicProfile.tsx`, `Public/ProductCatalog.tsx`, `Public/ProductDetail.tsx`, `Public/CareerDetail.tsx`.
- **Autentikasi:** `Auth/Login.tsx` (dibangun dari `auth/auth-login/` dengan hook `useAuthLoginForm.ts`).
- **Admin:** `Admin/Overview.tsx`, `Admin/Monitoring.tsx`, `Admin/Products.tsx`, `Admin/Categories.tsx`, `Admin/Brands.tsx`, `Admin/Careers.tsx`, `Admin/CareerCreate.tsx`, `Admin/Events.tsx`, `Admin/Collaborations.tsx`, `Admin/Users.tsx`.

### B. Komponen Shell & Pengalaman Dashboard
- **Three-Surface Contrast:** Sidebar navy gelap (`#071c3b` / header `#132238`), canvas workspace bersih (`#F8FAFC`), dan permukaan kartu terangkat putih matte (`.doff-card`).
- **Collapsible Sidebar (`AdminSidebar.tsx`):** Lebar penuh `w-64` dapat diciutkan menjadi mode ikon `w-16` di desktop (`lg+`) melalui tombol tepi kanan; berubah menjadi *off-canvas drawer* dengan backdrop di mobile/tablet.
- **Draft Persistence Modal (`useModalDraftPersistence.ts` & `AdminDraftStatusBar.tsx`):** Menjaga draf input form di modal agar tidak hilang saat ditutup tidak sengaja.
- **Animasi & Scroll:** `MotionConfig` global di `resources/js/app.tsx` + smooth scroll Lenis melalui `resources/js/hooks/useSmoothScroll.ts`.
- **Responsivitas `xs` hingga `2xl` (FHD `1920px`):** Penyeragaman breakpoint dan lebar kontainer agar tabel data maupun katalog mengisi layar penuh secara proporsional.

---

## 7. Pengujian Otomatis (PHPUnit) & Kriteria Penerimaan (UAT)

### A. Cakupan Feature Tests (`tests/Feature/`)
| Berkas Uji | Skenario yang Diverifikasi |
| :--- | :--- |
| [`AdminInertiaFlowTest.php`](../tests/Feature/AdminInertiaFlowTest.php) | Redirect guest ke `/login`, login admin standar, akses 9 halaman Inertia operasional (`adminShell.menuCounts`), CRUD & soft-delete produk, update profil mandiri (proteksi email tidak berubah), logout, serta pencatatan telemetri kunjungan publik. |
| [`AdminUserRbacTest.php`](../tests/Feature/AdminUserRbacTest.php) | CRUD user dengan role Spatie + direct permissions, edit user tanpa ganti password, toggle status aktif, proteksi admin tidak bisa menonaktifkan/menghapus diri sendiri, dan pembatasan akses modul untuk user RBAC kustom. |
| [`PublicSyncTest.php`](../tests/Feature/PublicSyncTest.php) | Sinkronisasi props 8 modul ke `/` (`ClassicProfile`), sinkronisasi `/catalog`, akses detail karir aktif & blokir `404` untuk karir nonaktif, akses detail produk aktif + increment `views_count` & blokir `404` untuk SKU nonaktif/tidak terdaftar, serta pencatatan klik telemetri Shopee/WhatsApp. |

### B. Checklist Penerimaan (Acceptance Criteria SOW Phase 2)
- [x] Data pada modul Produk, Kategori, Brand, Lowongan Pekerjaan, Event, Kolaborasi, dan User dapat ditambah, diedit, diubah statusnya, dan dihapus dari dashboard admin.
- [x] Sistem otentikasi, status akun aktif/nonaktif, dan pembatasan hak akses modul bekerja dengan aman.
- [x] Seluruh data aktif yang dikelola di admin tampil tersinkronisasi di halaman publik (`/`, `/catalog`, `/catalog/{sku}`, `/careers/{slug}`).
- [x] Antarmuka dashboard admin dan halaman publik responsif dari layar smartphone hingga desktop Full HD.
- [x] Kompilasi TypeScript + Vite (`npm run build`) dan rangkaian pengujian Laravel (`php artisan test`) tersedia untuk verifikasi sebelum rilis.

---

## 8. Panduan Menjalankan & Memelihara Phase 2

```bash
# 1. Setup awal (composer, .env, key, migrate, npm install, build)
composer run setup

# 2. Seed role, akun admin, konten awal, dan katalog Shopee
php artisan db:seed

# 3. (Opsional) Unduh & konversi foto katalog Shopee ke WebP lokal
php artisan catalog:sync-shopee-images

# 4. Jalankan lingkungan pengembangan (Laravel + Vite)
composer run dev

# 5. Build produksi & jalankan pengujian
npm run build
php artisan test
```

### Dokumen Terkait
- [01 — Profil Perusahaan & Bisnis](01-profil-bisnis.md)
- [02 — Arsitektur & Spesifikasi Teknis](02-arsitektur-teknis.md)
- [03 — Desain UI/UX & Design System](03-desain-ui-ux.md)
- [04 — Perencanaan SEO & Pertumbuhan](04-seo-marketing.md)
- [05 — Prompt Aset Visual (Nano Banana)](05-prompt-aset-visual.md)
- Panduan operasional klien: `docs/User_Manual_Sevine_Indonesia.pdf`
- Arsip kontrak, SOW & faktur lokal: `docs/legal/` (di-ignore dari Git)

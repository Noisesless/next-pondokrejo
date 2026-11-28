# Peta Routes — Portal Resmi Kalurahan Pondokrejo

## 1. Halaman Publik (Frontend App Router)

| Route Path | File Sumber | Tipe Render | Deskripsi |
|---|---|---|---|
| `/` | `app/page.tsx` + `app/HomePageClient.tsx` | SSR + Dynamic Client | Beranda utama: Layanan Cepat, Pengumuman Dinamis (`/api/pengumuman`), Berita Terbaru (`/api/external-news`), Agenda Kegiatan (`/api/opensid-proxy`), Cuaca Pondokrejo, Hari Libur, IDM, Statistik, dan SDGs. |
| `/berita` | `app/berita/page.tsx` | Dynamic Client | Portal berita & informasi kalurahan dengan filter kategori, pencarian, arsip bulanan, dan paginasi penuh (125+ artikel dinamis). |
| `/berita/[slug]` | `app/berita/[slug]/page.tsx` | Dynamic Client | Halaman baca artikel detail lengkap dengan gambar utama `<ImageFallback>`, estimasi waktu baca, bagikan, dan berita terkait. |
| `/pengumuman` | `app/pengumuman/page.tsx` | Dynamic Client | Portal pengumuman resmi Kalurahan Pondokrejo yang terintegrasi secara dinamis dengan `/api/pengumuman` (dilengkapi filter kategori & pencarian). |
| `/kegiatan` | `app/kegiatan/page.tsx` | Dynamic Client | Portal agenda & kegiatan masyarakat Kalurahan Pondokrejo yang terintegrasi secara dinamis dengan `/api/opensid-proxy`. |
| `/profil` | `app/profil/page.tsx` | Static / Client | Profil umum Kalurahan Pondokrejo. |
| `/pemerintahan` | `app/pemerintahan/page.tsx` | Static / Client | Struktur organisasi pemerintahan Kalurahan Pondokrejo. |
| `/keuangan` | `app/keuangan/page.tsx` | Dynamic Client | Transparansi realisasi anggaran APBKal Kalurahan Pondokrejo. |
| `/idm` | `app/idm/page.tsx` | Dynamic Client | Dashboard Indeks Desa Mandiri (IDM) multi-tahun. |
| `/sdgs` | `app/sdgs/page.tsx` | Dynamic Client | Dashboard 18 Tujuan Pembangunan Berkelanjutan (SDGs). |
| `/pembangunan` | `app/pembangunan/page.tsx` | Dynamic Client | Informasi proyek pembangunan infrastruktur kalurahan. |
| `/ppid` | `app/ppid/page.tsx` | Dynamic Client | Katalog dokumen Pejabat Pengelola Informasi dan Dokumentasi (PPID). |
| `/lapak` | `app/lapak/page.tsx` | Dynamic Client | Katalog produk UMKM masyarakat Kalurahan Pondokrejo. |
| `/pengaduan` | `app/pengaduan/page.tsx` | Dynamic Client | Kanal aspirasi dan pengaduan masyarakat. |
| `/statistik/[slug]` | `app/statistik/*/page.tsx` | Dynamic Client | 27 halaman visualisasi statistik demografi & sosial masyarakat Pondokrejo. |

## 2. Halaman Khusus & Sistem

| Route Path | File Sumber | Deskripsi |
|---|---|---|
| `/login` | `app/login/page.tsx` | Halaman autentikasi staf/admin internal. |
| `/admin` | `app/admin/page.tsx` | Panel administrasi internal (dilindungi sesi). |
| `/offline` | `app/offline/page.tsx` | Fallback halaman saat koneksi internet terputus (PWA Offline). |
| `/manifest.webmanifest` | `app/manifest.ts` | Web App Manifest PWA dengan seluruh shortcut di dalam scope `"/"`. |
| `/sitemap.xml`, `/robots.txt` | `app/sitemap.ts`, `app/robots.ts` | Metadata pengindeksan mesin pencari (SEO). |

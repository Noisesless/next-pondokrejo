# Peta Routes — Portal Resmi Kalurahan Pondokrejo

## 1. Halaman Publik (Frontend App Router)

| Route Path | File Sumber | Tipe Render | Deskripsi |
|---|---|---|---|
| `/` | `app/page.tsx` + `app/HomePageClient.tsx` | SSR + Dynamic Client | Beranda utama: Layanan Cepat (termasuk tautan Layanan Mandiri & Pengaduan), Pengumuman Dinamis (`/api/pengumuman`), Ringkasan APBKal Dinamis (`KeuanganSummary`), Berita Utama & Terbaru (`/api/external-news`), Agenda Kegiatan (`/api/opensid-proxy`), Cuaca Pondokrejo, Hari Libur, IDM (`2021–2026`), Statistik, dan SDGs. |
| `/berita` | `app/berita/page.tsx` | Dynamic Client | Portal berita & informasi kalurahan dengan filter kategori, pencarian, arsip bulanan, dan paginasi penuh (125+ artikel dinamis). |
| `/berita/[slug]` | `app/berita/[slug]/page.tsx` | Dynamic Client | Halaman baca artikel detail lengkap dengan gambar utama `<ImageFallback>`, estimasi waktu baca, bagikan, dan berita terkait. |
| `/pengumuman` | `app/pengumuman/page.tsx` | Dynamic Client | Portal pengumuman resmi Kalurahan Pondokrejo yang terintegrasi secara dinamis dengan `/api/pengumuman` (dilengkapi filter kategori & pencarian). |
| `/kegiatan` | `app/kegiatan/page.tsx` | Dynamic Client | Portal agenda & kegiatan masyarakat Kalurahan Pondokrejo yang terintegrasi secara dinamis dengan `/api/opensid-proxy`. |
| `/notifikasi` | `app/notifikasi/page.tsx` | Dynamic Client | Pusat notifikasi portal lintas kategori (`Berita`, `Pengumuman`, `Keuangan`, `Agenda`) dengan status baca (`localStorage`). |
| `/informasi` | `app/informasi/page.tsx` | Dynamic Client | Hub informasi terpadu menampilkan pembaruan `/api/notifikasi`, tautan kanal informasi, dan `<PetaDisplay />`. |
| `/profil` | `app/profil/page.tsx` | Dynamic Client | Profil umum Kalurahan Pondokrejo dan daftar perangkat melalui `PegawaiDisplay`. |
| `/profil/struktur` | `app/profil/struktur/page.tsx` | Dynamic Client | Struktur organisasi dan direktori pamong kalurahan langsung dari `/api/pemerintah` (`PegawaiDisplay`). |
| `/profil/visi-misi` | `app/profil/visi-misi/page.tsx` | Dynamic Client | Visi dan Misi resmi Kalurahan Pondokrejo langsung dari `/api/profil?id=14` (OpenSID). |
| `/profil/sejarah` | `app/profil/sejarah/page.tsx` | Static | Sejarah pembentukan Kalurahan Pondokrejo (Maklumat DIY No. 05 Tahun 1948). |
| `/pemerintahan` | `app/pemerintahan/page.tsx` | Dynamic Client | Portal pemerintahan dan direktori 24 pamong/perangkat kalurahan (`PegawaiDisplay`). |
| `/wilayah-administratif` | `app/wilayah-administratif/page.tsx` | Dynamic Client | Informasi padukuhan, RW, dan RT wilayah Pondokrejo. |
| `/bumdes` | `app/bumdes/page.tsx` | Dynamic Client | Halaman BUMKal & ekonomi warga menampilkan produk UMKM live dari `/api/lapak/produk`. |
| `/keuangan` | `app/keuangan/page.tsx` | Dynamic Client | Transparansi realisasi anggaran APBKal Pondokrejo multi-tahun (`2021–2026`). |
| `/idm` | `app/idm/page.tsx` | Dynamic Client | Dashboard Indeks Desa Mandiri (IDM) dengan selector dinamis `2021–2026` & auto-fallback ke tahun rilis terbaru. |
| `/sdgs` | `app/sdgs/page.tsx` | Dynamic Client | Dashboard 18 Tujuan Pembangunan Berkelanjutan (SDGs). |
| `/pembangunan` | `app/pembangunan/page.tsx` | Dynamic Client | Informasi proyek pembangunan infrastruktur kalurahan. |
| `/ppid` | `app/ppid/page.tsx` | Dynamic Client | Katalog dokumen Pejabat Pengelola Informasi dan Dokumentasi (PPID). |
| `/lapak-digital` & `/lapak-digital/[id]` | `app/lapak-digital/**/page.tsx` | Dynamic Client / PPR | Katalog produk UMKM masyarakat Kalurahan Pondokrejo. |
| `/iot`, `/posyandu`, `/pustaka`, `/ttg`, `/komunitas`, `/analitik` | `app/*/page.tsx` | Dynamic Client / PPR | Modul layanan inovasi, sensor IoT, posyandu, perpustakaan, TTG, dan komunitas. |
| `/statistik/[slug]` | `app/statistik/*/page.tsx` | Dynamic Client | 27 halaman visualisasi statistik demografi & sosial masyarakat Pondokrejo. |

## 2. Halaman Khusus & Sistem

| Route Path | File Sumber | Deskripsi |
|---|---|---|
| `/login` | `app/login/page.tsx` | Halaman autentikasi staf/admin internal. |
| `/offline` | `app/offline/page.tsx` | Fallback halaman saat koneksi internet terputus (PWA Offline). |
| `/manifest.webmanifest` | `app/manifest.ts` | Web App Manifest PWA dengan shortcut `/berita`, `/pengumuman`, `/keuangan` dalam scope `"/"`. |
| `/sitemap.xml`, `/robots.txt` | `app/sitemap.ts`, `app/robots.ts` | Metadata pengindeksan mesin pencari (SEO). |

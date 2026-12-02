# Issue Tracker — Portal Resmi Kalurahan Pondokrejo

## Status Ringkas
- **OPEN:** `0`
- **RESOLVED:** `6`

---

## Daftar Issue

### [ISS-001] Runtime Error `next/image` pada Fallback `/images/home-desktop.png` di `/berita` + Warning Manifest & Logo
- **Status:** RESOLVED (2026-11-28)
- **Akar Masalah:** `lib/opensid.ts` menambahkan prefix `DEFAULT_DOMAIN` pada path aset lokal, `app/manifest.ts` memakai shortcut di luar scope `"/"`, dan `Logo.tsx` menyetel style `width/height: auto` bersamaan.
- **Solusi:** Mengecualikan aset lokal `/images/*` dari prefix domain, memperbarui shortcut manifest ke dalam scope `"/"` (`/keuangan`), dan merapikan prop gambar di `Logo.tsx`.

### [ISS-002] Artikel Tanpa Field `gambar` Utama Menampilkan "No Image" & Halaman Profil Statis Mencemari `/berita`
- **Status:** RESOLVED (2026-11-28)
- **Akar Masalah:** `45` item OpenSID memiliki `gambar: null` (padahal `41` menyimpan `<img src>` dalam konten HTML), serta `9` halaman profil statis (`tipe: "statis"`) dengan gambar `404` ikut tampil di `/berita`.
- **Solusi:** Ekstraksi otomatis `<img src>` pertama dari `attributes.isi`, dekode entitas HTML, dan penyaringan item `tipe === "statis"` dari feed berita.

### [ISS-003] Pengumuman & Agenda Kegiatan di Beranda serta Halaman `/pengumuman` dan `/kegiatan` Masih Statis/Dummy
- **Status:** RESOLVED (2026-11-28)
- **Akar Masalah:** Data pengumuman & kegiatan di `app/page.tsx`, `/api/pengumuman`, `/pengumuman`, dan `/kegiatan` masih dummy 2025/placeholder.
- **Solusi:** Menghubungkan seluruhnya ke pipeline hybrid OpenSID + WordPress.

### [ISS-004] Tahun Anggaran `2026` Tidak Tampil di `/keuangan` dan `/idm`
- **Status:** RESOLVED (2026-12-02)
- **Akar Masalah:** Seluruh komponen Keuangan dan IDM mengunci `currentYear = 2025`, `IDMDisplay`/`IDMDetailTable` mengunci `"IKS 2024"`/`"STATUS IDM 2024"`, sementara OpenSID `internal_api/idm/2025..2026` masih mengembalikan `404` dari upstream Kemendesa.
- **Solusi:** Membuat hook aman-prerender `useCurrentYear()` (`lib/use-current-year.ts`) untuk `2021–2026`, memperbaiki parser indikator `IKS/IKE/IKL` lintas tahun, dan menambahkan auto-fallback + tombol `Lihat Data 2024` di `IDMDataNotAvailable.tsx`.

### [ISS-005] Lonceng Notifikasi & Pencarian Header Masih Statis dan `/notifikasi` Belum Ada
- **Status:** RESOLVED (2026-12-02)
- **Akar Masalah:** `components/layout/Header.tsx` menampilkan badge `"3"` statis dengan item mati, `handleSearch` kosong (`TODO`), dan route `/notifikasi` belum tersedia.
- **Solusi:** Membuat `/api/notifikasi`, halaman `/notifikasi`, shared state `lib/notification-storage.ts`, dan menghubungkan dropdown serta kolom pencarian header ke data dinamis.

### [ISS-006] Halaman Placeholder Pemerintahan/Profil/Informasi/BUMDes, Link Mati Beranda, & Risiko Cache Build Production
- **Status:** RESOLVED (2026-12-02)
- **Akar Masalah:** Halaman `/pemerintahan`, `/profil/struktur`, `/profil/visi-misi`, `/informasi`, `/bumdes` masih placeholder *"Q1 2025"*, `quickLinks` memiliki `href: "#"`, beberapa endpoint `/api/berita` & `/api/pengumuman/[id]` masih mock 2025, dan beberapa GET route tanpa `connection()`/`new Date()` di render gagal/membeku saat `npx next build` (`cacheComponents: true`).
- **Solusi:** Mengonversi ke-5 halaman menjadi dinamis (termasuk `/api/profil`), memperbaiki link `quickLinks` & endpoint mock, menurunkan TTL cache ke `60s–300s`, serta menambahkan `await connection()` pada seluruh Route Handler dinamis hingga `npx next build` lolos `117/117` halaman & `61/61` `/api/*` dinamis.

# Issue Tracker — Portal Resmi Kalurahan Pondokrejo

## Status Ringkas
- **OPEN:** `0`
- **RESOLVED:** `3`

---

## Daftar Issue

### [ISS-001] Runtime Error `next/image` pada Fallback `/images/home-desktop.png` di `/berita` + Warning Manifest & Logo
- **Status:** RESOLVED (2026-11-28)
- **Gejala:**
  1. `Uncaught Error: Invalid src prop (https://pondokrejo.sleman-desa.id/images/home-desktop.png) on next/image` saat membuka `http://localhost:5092/berita`.
  2. Warning PWA Manifest: `Manifest: property 'url' ignored, should be within scope of the manifest` pada shortcut `Pengaduan`.
  3. Warning Next.js Image aspect-ratio pada `/images/logo.png`.
- **Akar Masalah:**
  1. `lib/opensid.ts` menambahkan prefix `DEFAULT_DOMAIN` pada seluruh path berawalan `"/"`, termasuk path aset lokal `/images/home-desktop.png`.
  2. `app/manifest.ts` memakai URL eksternal pada `shortcuts[3].url` di luar scope `"/"`.
  3. `components/ui/custom/Logo.tsx` menggabungkan class dimensi penuh dengan inline style `width: "auto", height: "auto"`.
- **Solusi:**
  1. Mengecualikan aset lokal (`/images/*`, `/favicon*`, `/uploads/*`) dari penambahan prefix `DEFAULT_DOMAIN` di `lib/opensid.ts` dan `app/api/external-news/route.ts`.
  2. Mengubah `shortcuts[3].url` di `app/manifest.ts` menjadi route internal `/pengaduan`.
  3. Merapikan `components/ui/custom/Logo.tsx` dan menambahkan `pondokrejosid.slemankab.go.id` serta `www.pondokrejo.sleman-desa.id` ke `next.config.ts`.

### [ISS-002] Artikel Tanpa Field `gambar` Utama Menampilkan "No Image" & Halaman Profil Statis Mencemari `/berita`
- **Status:** RESOLVED (2026-11-28)
- **Akar Masalah:**
  1. Sebanyak `45` item di OpenSID Pondokrejo memiliki `attributes.gambar: null`, padahal `41` di antaranya menyimpan foto atau pamflet di dalam tag `<img src="...">` pada `attributes.isi`.
  2. Sebanyak `9` halaman profil statis (`tipe: "statis"`, `category: null`) ikut masuk ke daftar `/berita` dan memiliki URL gambar lama yang mengembalikan `HTTP 404` dari server OpenSID.
- **Solusi:**
  1. Menambahkan ekstraksi otomatis `<img src="...">` pertama dari `attributes.isi` serta dekode entitas HTML (`&nbsp;`, `&ndash;`) di `lib/opensid.ts`, `app/api/opensid-proxy/route.ts`, `app/api/external-news/route.ts`, dan `lib/wordpress.ts`.
  2. Menyaring halaman statis (`tipe === "statis"` atau `!category`) dari feed berita dinamis.

### [ISS-003] Pengumuman & Agenda Kegiatan di Beranda serta Halaman `/pengumuman` dan `/kegiatan` Masih Statis/Dummy
- **Status:** RESOLVED (2026-11-28)
- **Akar Masalah:** `app/page.tsx`, `app/api/pengumuman/route.ts`, `app/pengumuman/page.tsx`, dan `app/kegiatan/page.tsx` masih menggunakan data dummy statis tahun 2025 dan halaman placeholder *"Halaman dalam Pengembangan"*.
- **Solusi:** Menghubungkan `/api/pengumuman`, `/pengumuman`, `/kegiatan`, dan widget Pengumuman & Kegiatan di Beranda (`app/HomePageClient.tsx`) secara langsung ke pipeline hybrid 3-lapis agar ter-update otomatis setiap kali portal dibuka.

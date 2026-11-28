# Dependency Graph — Portal Resmi Kalurahan Pondokrejo

## 1. Peta Ketergantungan Modul Inti

```mermaid
flowchart LR
    BeritaPage["app/berita/page.tsx"] --> LibOpenSid["lib/opensid.ts"]
    BeritaSlug["app/berita/[slug]/page.tsx"] --> LibOpenSid
    NewsSidebar["components/berita/NewsSidebar.tsx"] --> LibOpenSid
    LibOpenSid --> ProxyRoute["app/api/opensid-proxy/route.ts"]
    ProxyRoute --> LibWp["lib/wordpress.ts"]
    ProxyRoute --> ApiHelpers["lib/api-helpers.ts"]

    HomePage["app/HomePageClient.tsx"] --> HookExtNews["hooks/useExternalNews.ts"]
    HookExtNews --> ExtNewsRoute["app/api/external-news/route.ts"]
    ExtNewsRoute --> LibWp
    ExtNewsRoute --> ApiHelpers

    HomePage --> PengumumanRoute["app/api/pengumuman/route.ts"]
    PengumumanPage["app/pengumuman/page.tsx"] --> PengumumanRoute
    PengumumanRoute --> LibWp

    KegiatanPage["app/kegiatan/page.tsx"] --> ProxyRoute
```

## 2. Klasifikasi File Berdasarkan Dampak Perubahan

### A. Critical Core Files (Perubahan berdampak ke seluruh portal)
- `lib/wordpress.ts` — Resolver utama 3-Layer Hybrid News & Pengumuman (WordPress REST API + `data/wp-posts.json` + OpenSID Multi-Page Archive).
- `lib/opensid.ts` — Klien agregator OpenSID untuk `/berita`, `/berita/[slug]`, dan `NewsSidebar`, lengkap dengan ekstraksi gambar `<img src>` dari HTML isi artikel.
- `lib/api-helpers.ts` — Wrapper `createApiRouteHandler`, CORS, dan komunikasi ke OpenSID Pondokrejo.
- `app/layout.tsx` & `app/globals.css` — Root layout, variabel tema warna biru Pondokrejo, dan injeksi `PWAInstallPrompt`.
- `next.config.ts` — Konfigurasi `cacheComponents: true`, `remotePatterns` gambar (`pondokrejo.sleman-desa.id`, `www.pondokrejo.sleman-desa.id`, `pondokrejosid.slemankab.go.id`), dan security headers.

### B. High-Impact Components & Routes
- `app/api/opensid-proxy/route.ts` — Menggabungkan seluruh halaman arsip OpenSID (menyaring item `statis`) dan artikel WordPress.
- `app/api/pengumuman/route.ts` — Menyediakan daftar pengumuman dinamis untuk Beranda dan halaman `/pengumuman`.
- `app/api/external-news/route.ts` — Menyediakan feed berita utama dan berita terbaru untuk Beranda.
- `components/ui/custom/ImageFallback.tsx` — Komponen gambar tangguh dengan `unoptimized` otomatis untuk URL eksternal dan fallback visual bersih.
- `components/ui/custom/PWAInstallPrompt.tsx` — Toast instalasi aplikasi PWA Pondokrejo dengan logo asli `/images/logo.png`.

### C. Leaf Modules (Dampak terisolasi pada halaman spesifik)
- `app/pengumuman/page.tsx` — Halaman daftar pengumuman publik dinamis.
- `app/kegiatan/page.tsx` — Halaman daftar agenda & kegiatan masyarakat dinamis.
- `app/statistik/*/page.tsx` — 27 halaman statistik demografi individual.

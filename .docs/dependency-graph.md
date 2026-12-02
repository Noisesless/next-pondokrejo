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

    HeaderNav["components/layout/Header.tsx"] --> NotifRoute["app/api/notifikasi/route.ts"]
    NotifPage["app/notifikasi/page.tsx"] --> NotifRoute
    NotifRoute --> LibWp
    HeaderNav --> NotifStorage["lib/notification-storage.ts"]
    NotifPage --> NotifStorage

    KeuanganUI["KeuanganDisplay / MultiYear / Summary / Preview"] --> YearHook["lib/use-current-year.ts"]
    IdmPage["app/idm/page.tsx"] --> YearHook
    HomePage --> YearHook

    PemerintahanPages["pemerintahan / profil/struktur"] --> PegawaiComp["components/ui/custom/PegawaiDisplay.tsx"]
    VisiMisiPage["app/profil/visi-misi/page.tsx"] --> ProfilRoute["app/api/profil/route.ts"]
```

## 2. Klasifikasi File Berdasarkan Dampak Perubahan

### A. Critical Core Files (Perubahan berdampak ke seluruh portal)
- `lib/wordpress.ts` — Resolver utama 3-Layer Hybrid News & Pengumuman (WordPress REST API + `data/wp-posts.json` + OpenSID Multi-Page Archive).
- `lib/opensid.ts` — Klien agregator OpenSID untuk `/berita`, `/berita/[slug]`, dan `NewsSidebar`, lengkap dengan ekstraksi gambar `<img src>` dari HTML isi artikel.
- `lib/api-helpers.ts` — Wrapper `createApiRouteHandler` dengan `await connection()` untuk dynamic production rendering, CORS, dan helper fetch OpenSID/SDGs/IDM dengan TTL `60s`–`300s`.
- `lib/use-current-year.ts` — Hook `useSyncExternalStore` aman-prerender (`cacheComponents: true`) agar tahun anggaran dan IDM otomatis mengikuti tahun kalender tanpa error `next build`.
- `components/layout/Header.tsx` & `lib/notification-storage.ts` — Navigasi utama, pencarian berita (`/berita?search=...`), serta dropdown notifikasi dinamis real-time dengan status baca.
- `next.config.ts` — Konfigurasi `cacheComponents: true`, `remotePatterns` gambar (`pondokrejo.sleman-desa.id`, `www.pondokrejo.sleman-desa.id`, `pondokrejosid.slemankab.go.id`), dan security headers.

### B. High-Impact Components & Routes
- `app/api/opensid-proxy/route.ts`, `app/api/pengumuman/route.ts`, `app/api/external-news/route.ts`, `app/api/notifikasi/route.ts`, `app/api/profil/route.ts` — Endpoint agregator dinamis portal.
- `components/ui/custom/PegawaiDisplay.tsx` — Komponen direktori pamong kalurahan yang digunakan bersama di `/profil`, `/pemerintahan`, dan `/profil/struktur`.
- `components/ui/custom/ImageFallback.tsx` — Komponen gambar tangguh dengan `unoptimized` otomatis untuk URL eksternal dan fallback visual bersih.
- `components/ui/custom/PWAInstallPrompt.tsx` — Toast instalasi aplikasi PWA Pondokrejo dengan logo asli `/images/logo.png`.

### C. Leaf Modules (Dampak terisolasi pada halaman spesifik)
- `app/pengumuman/page.tsx`, `app/kegiatan/page.tsx`, `app/notifikasi/page.tsx`, `app/informasi/page.tsx`, `app/bumdes/page.tsx`, `app/profil/visi-misi/page.tsx`, `app/idm/page.tsx`, `app/keuangan/page.tsx`.
- `app/statistik/*/page.tsx` — 27 halaman statistik demografi individual.

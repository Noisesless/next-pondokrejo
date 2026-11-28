# Arsitektur Sistem — Portal Resmi Kalurahan Pondokrejo

## 1. Gambaran Umum
Portal Kalurahan Pondokrejo dibangun di atas **Next.js 16.4.6 (App Router, Turbopack, Dynamic IO `cacheComponents: true`)** dengan **React 19.3.1** dan **Tailwind CSS v4**. Aplikasi berfungsi sebagai portal informasi publik, agregator berita & pengumuman hybrid 3-lapis, dashboard statistik kependudukan real-time (27 kategori OpenSID), transparansi keuangan APBKal, Indeks Desa Mandiri (IDM), SDGs, serta pengaduan warga.

```mermaid
flowchart TD
    Client["Browser / PWA Client"] --> NextRouter["Next.js 16 App Router (Pages & Layouts)"]
    Client --> ApiRoutes["Next.js Route Handlers (/api/*)"]

    ApiRoutes --> WpHybrid["3-Layer Hybrid News & Pengumuman Engine (lib/wordpress.ts)"]
    WpHybrid --> Layer1["Layer 1: Live WP REST API (pondokrejosid.slemankab.go.id)"]
    WpHybrid --> Layer2["Layer 2: Local WXR/Webhook Store (data/wp-posts.json)"]
    WpHybrid --> Layer3["Layer 3: OpenSID Multi-Page Archive (pondokrejo.sleman-desa.id/internal_api/arsip)"]

    ApiRoutes --> OpenSidApi["OpenSID Internal & External API (Statistik, Keuangan, IDM, Peta, Pembangunan, PPID)"]
    ApiRoutes --> OpenMeteo["Open-Meteo API (Cuaca Kalurahan Pondokrejo: -7.6594, 110.3125)"]
    ApiRoutes --> PrismaDb["Prisma ORM + MySQL (Auth & Manajemen Konten Internal)"]
```

## 2. Lapisan Arsitektur (Layered Architecture)

| Lapisan | Lokasi Direktori | Tanggung Jawab Utama |
|---|---|---|
| **Presentation Layer** | `app/**/page.tsx`, `components/**` | Server & Client Components, navigasi responsif, kartu statistik, cuaca, berita, pengumuman, agenda kegiatan, dan PWA Install Prompt. |
| **State & Hooks Layer** | `hooks/use*.ts` | Pengambilan data di sisi klien secara dinamis (`cache: "no-store"`) dengan auto-refresh pada `visibilitychange`. |
| **API Proxy & Aggregator** | `app/api/**/route.ts` | Endpoint proxy bebas CORS untuk berita (`opensid-proxy`, `wp-posts`, `external-news`), `pengumuman`, `statistik/*`, `keuangan`, `idm`, `sdgs`, `pembangunan`, `ppid`, dan `wilayah`. |
| **Service & Domain Logic** | `lib/*.ts` | `lib/wordpress.ts` (3-layer hybrid resolver), `lib/opensid.ts` (klien OpenSID & ekstraksi gambar HTML), `lib/api-helpers.ts`, `lib/sanitize.ts`, `lib/auth-guard.ts`. |
| **Data & Persistence Layer** | `prisma/schema.prisma`, `data/*.json` | Skema database MySQL via Prisma ORM serta penyimpanan JSON sinkronisasi artikel WordPress (`data/wp-posts.json`). |

## 3. Pipeline Berita, Pengumuman & Agenda Hybrid 3-Lapis
Untuk menjamin seluruh artikel berita, pengumuman resmi, dan agenda kegiatan selalu ter-update saat portal dibuka serta tahan terhadap pembatasan firewall pihak ketiga:
1. **Layer 1 (Live WordPress REST API):** Mengambil artikel terbaru dari `<WORDPRESS_API_URL>/wp-json/wp/v2/posts?_embed=1` dengan `cache: "no-store"` dan otomatis menyimpannya ke `data/wp-posts.json`.
2. **Layer 2 (Local WXR / Webhook JSON Store):** Membaca & menggabungkan `data/wp-posts.json` yang mendukung sinkronisasi real-time melalui webhook `POST /api/wp-posts`.
3. **Layer 3 (OpenSID Multi-Page Dynamic Archive):** Mengambil seluruh halaman `/internal_api/arsip` dari `https://pondokrejo.sleman-desa.id`, menyaring halaman profil statis (`tipe === "statis"` atau `category === null`), mengekstrak gambar pertama `<img>` dari HTML isi artikel apabila thumbnail utama kosong, serta mendistribusikannya secara dinamis ke `/berita`, `/pengumuman`, `/kegiatan`, dan widget Beranda.

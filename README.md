<p align="center">
  <img src="public/images/logo.png" width="120" alt="Logo Kalurahan Pondokrejo" />
</p>

# Portal Resmi Kalurahan Pondokrejo

Portal web resmi **Kalurahan Pondokrejo, Kapanewon Tempel, Kabupaten Sleman, D.I. Yogyakarta** yang berfungsi sebagai lapisan presentasi dan API aggregator untuk menyajikan berita, pengumuman, notifikasi publik, direktori pamong & profil kalurahan, statistik kependudukan real-time, transparansi anggaran APBKal, Indeks Desa Mandiri (IDM), SDGs, serta pemantauan IoT.

## Daftar Isi
- [Fitur & Sumber Data Dinamis](#fitur--sumber-data-dinamis)
- [Tech Stack & Prasyarat](#tech-stack--prasyarat)
- [Mulai Cepat](#mulai-cepat)
- [Skrip & Pengujian](#skrip--pengujian)
- [Variabel Environment](#variabel-environment)
- [Keamanan & Operasional](#keamanan--operasional)
- [Dokumentasi Teknis (`.docs/`)](#dokumentasi-teknis-docs)

## Fitur & Sumber Data Dinamis
- **3-Layer Hybrid News, Pengumuman, Agenda & Notifikasi (`lib/wordpress.ts`, `lib/opensid.ts`, `/api/notifikasi`):**
  1. **Layer 1 (Live WordPress REST API):** Mengambil artikel terbaru dari `<WORDPRESS_API_URL>/wp-json/wp/v2/posts?_embed=1` dan menyimpannya ke store lokal.
  2. **Layer 2 (Local WXR / Webhook Store):** Membaca & menggabungkan `data/wp-posts.json` serta mendukung sinkronisasi artikel instan melalui webhook `POST /api/wp-posts`.
  3. **Layer 3 (OpenSID Multi-Page Dynamic Archive):** Mengambil seluruh halaman `/internal_api/arsip` dari OpenSID Pondokrejo, menyaring halaman profil statis (`tipe === "statis"`), mengekstrak gambar pertama `<img>` dari konten HTML bila thumbnail kosong, serta memperbarui `/berita`, `/pengumuman`, `/kegiatan`, `/informasi`, `/notifikasi`, dan dropdown notifikasi Header secara otomatis.
- **Pemerintahan, Keuangan & Kependudukan OpenSID:** Direktori perangkat (`/pemerintahan`, `/profil/struktur`), Visi Misi (`/profil/visi-misi`), APBKal dinamis hingga tahun anggaran berjalan (`2026` di `/keuangan`), IDM (`2021–2026` di `/idm`), 27 kategori statistik kependudukan, PPID, pembangunan, peta wilayah, serta Lapak UMKM (`/lapak-digital` & `/bumdes`).
- **SDGs, IoT & Cuaca Lokal:** Integrasi skor 18 tujuan SDGs, telemetri IoT ThingSpeak (`/iot`), serta prakiraan cuaca real-time Open-Meteo untuk koordinat Kalurahan Pondokrejo (`-7.6594, 110.3125`).

## Tech Stack & Prasyarat
| Lapisan | Teknologi | Versi |
|---|---|---|
| Framework | Next.js (App Router, Turbopack, Cache Components + `connection()`) | `^16.4.6` |
| UI Runtime | React & React DOM | `^19.3.1` |
| Styling & Komponen | Tailwind CSS v4 + Radix UI + Lucide Icons | `^4` |
| Auth & ORM (Opsional) | NextAuth v5 + Prisma Client (MySQL) | `^5.0.0-beta.32` / `^6.18.0` |
| Runtime | Node.js & npm | Node `>=20` |

## Mulai Cepat

1. **Siapkan konfigurasi lokal:**
   ```bash
   cp .env.example .env
   ```

2. **Instal dependensi & generate Prisma Client:**
   ```bash
   npm install
   npx prisma generate
   ```

3. **Jalankan server development:**
   ```bash
   npm run dev
   ```

4. **Build dan jalankan production:**
   ```bash
   npm run build
   npm run start
   ```

## Skrip & Pengujian
| Perintah | Fungsi |
|---|---|
| `npm run dev` | Menjalankan Next.js development server |
| `npm run build` | Generate Prisma Client dan kompilasi build production (`117` halaman, `61` API dinamis) |
| `npm run start` | Menjalankan server production |
| `npm run lint` | Memeriksa style dan aturan ESLint |
| `npm run db-push` | Sinkronisasi skema Prisma ke MySQL |
| `npm run db-seed` | Mengisi data awal database dari `prisma/seed.ts` |

## Variabel Environment
> Nilai asli hanya disimpan di `.env` lokal/server dan tidak pernah di-commit. Lihat `.env.example` untuk template lengkap.

| Variabel | Wajib | Keterangan |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | Ya (Prod) | URL publik portal (metadata & CORS fallback) |
| `PORT` | Opsional | Port aplikasi Node.js (default `5091` / `5092`) |
| `OPENSID_API_URL` | Opsional | Base URL API OpenSID Pondokrejo |
| `WORDPRESS_API_URL` | Opsional | Base URL WordPress SlemanKab Pondokrejo |
| `WP_WEBHOOK_SECRET` | Opsional | Token otorisasi webhook `POST /api/wp-posts` |
| `SDGS_API_URL` | Opsional | Base URL API SDGs Kemendesa |
| `CORS_ORIGIN` | Opsional | Origin CORS yang diizinkan untuk `/api/*` |
| `RATE_LIMIT_WINDOW_MS`, `RATE_LIMIT_MAX` | Opsional | Konfigurasi rate limiting `/api/*` |
| `AUTH_SECRET`, `DATABASE_URL` | Opsional | Diperlukan bila fitur `/login` internal diaktifkan |

## Keamanan & Operasional
- Security headers (`CSP`, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, dan `Strict-Transport-Security` khusus HTTPS) dikelola di `next.config.ts` dan `middleware.ts`.
- CORS dinamis per-request melalui helper `getCorsHeaders()`.
- Rate limiting in-memory dengan pruning otomatis diterapkan di `middleware.ts` untuk `/api/*`.
- Sanitasi HTML diterapkan pada konten upstream (`lib/sanitize.ts`), serta proteksi sesi pada endpoint mutasi internal (`lib/auth-guard.ts`).

## Dokumentasi Teknis (`.docs/`)
| Dokumen | Isi |
|---|---|
| [Arsitektur](.docs/architecture.md) | Aliran data dan pemisahan layer aplikasi |
| [Spesifikasi API](.docs/api-spec.md) | Daftar 61 endpoint dinamis, metode auth, dan sumber upstream |
| [Skema Database](.docs/database.md) | Struktur model Prisma & store JSON hybrid |
| [Peta Route](.docs/routes.md) | Halaman frontend, API routes, dan sistem |
| [Graf Dependensi](.docs/dependency-graph.md) | File kritis, high-impact, dan leaf modules |
| [Panduan Deploy](.docs/deployment.md) | Checklist production, matriks env, dan rollback |
| [Design System](.docs/design-system.md) | Palet warna, tipografi, komponen, dan breakpoint |
| [Tech Stack](.docs/tech-stack.md) | Inventaris dependensi `prod` vs `dev` |
| [Quality Review](.docs/quality_review.md) | Hasil audit lint, `next build`, dan status endpoint |
| [Issue Tracker](.docs/issues.md) | Catatan issue dan status penyelesaian |

<p align="center">
  <img src="public/images/clasnet-group.svg" width="140" alt="Clasnet Group" />
</p>

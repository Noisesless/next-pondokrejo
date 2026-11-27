<p align="center">
  <img src="public/images/logo.png" width="120" alt="Logo Kalurahan Pondokrejo" />
</p>

# Portal Kalurahan Pondokrejo

Portal web resmi Kalurahan Pondokrejo yang berfungsi sebagai lapisan presentasi dan API aggregator untuk menyajikan informasi publik, statistik kependudukan, transparansi anggaran, serta layanan digital kalurahan dari berbagai sistem sumber.

## Daftar Isi
- [Tujuan & Sumber Data](#tujuan--sumber-data)
- [Tech Stack & Prasyarat](#tech-stack--prasyarat)
- [Mulai Cepat](#mulai-cepat)
- [Skrip & Pengujian](#skrip--pengujian)
- [Variabel Environment](#variabel-environment)
- [Keamanan & Operasional](#keamanan--operasional)
- [Dokumentasi Teknis](#dokumentasi-teknis)

## Tujuan & Sumber Data
Portal ini menyediakan satu pintu akses informasi publik tanpa menyimpan data konten utama di database internal. Konten diambil secara on-demand melalui `app/api/*` dari sistem sumber:
- **OpenSID Pondokrejo:** arsip berita (`/internal_api/arsip`), 27 kategori statistik kependudukan, IDM, APBDes, PPID, pembangunan, peta, wilayah administratif, serta Lapak UMKM.
- **SDGs:** Kemendesa (`sid.kemendesa.go.id`) dengan fallback otomatis ke OpenSID `/internal_api/sdgs` dan snapshot lokal.
- **Layanan Terintegrasi Lain:** Perpustakaan (`pustaka.pondokrejo.id`), TTG (`ttg.pondokrejo.id`), Komunitas (`komunitas.pondokrejo.id`), Posyandu Sleman, serta sensor IoT ThingSpeak.

## Tech Stack & Prasyarat
| Lapisan | Teknologi | Versi |
|---|---|---|
| Framework | Next.js (App Router, Turbopack) | `^16.4.6` |
| UI Runtime | React & React DOM | `^19.3.1` |
| Styling & Komponen | Tailwind CSS v4 + Radix UI + Lucide Icons | `^4` |
| Auth & ORM (Opsional) | NextAuth v5 + Prisma Client (MySQL) | `^5.0.0-beta.32` / `^6.18.0` |
| Runtime | Node.js & npm | Node `>=20` |

## Mulai Cepat

1. **Siapkan konfigurasi lokal:**
   ```bash
   cp .env.example .env
   ```
   Sesuaikan variabel di `.env` sesuai lingkungan lokal atau server target.

2. **Instal dependensi:**
   ```bash
   npm install
   npx prisma generate
   ```

3. **Jalankan server development:**
   ```bash
   npm run dev
   ```
   Aplikasi berjalan di `http://localhost:5091`.

4. **Build dan jalankan production:**
   ```bash
   npm run build
   npm run start
   ```

## Skrip & Pengujian
| Perintah | Fungsi |
|---|---|
| `npm run dev` | Menjalankan Next.js development server di port `5091` |
| `npm run build` | Generate Prisma Client dan kompilasi build production |
| `npm run start` | Menjalankan server production |
| `npm run lint` | Memeriksa style dan aturan ESLint |
| `npm run db-push` | Sinkronisasi skema Prisma ke MySQL |
| `npm run db-seed` | Mengisi data awal database dari `prisma/seed.ts` |

## Variabel Environment
> Nilai asli hanya disimpan di `.env` lokal/server dan tidak pernah di-commit. Lihat `.env.example` untuk template lengkap.

| Variabel | Wajib | Keterangan |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | Ya (Prod) | URL publik portal (metadata & CORS fallback) |
| `PORT` | Opsional | Port aplikasi Node.js (default `5091`) |
| `OPENSID_API_URL` | Opsional | Base URL API OpenSID |
| `SDGS_API_URL` | Opsional | Base URL API SDGs Kemendesa |
| `CORS_ORIGIN` | Opsional | Origin CORS yang diizinkan untuk `/api/*` |
| `RATE_LIMIT_WINDOW_MS`, `RATE_LIMIT_MAX` | Opsional | Konfigurasi rate limiting `/api/*` |
| `AUTH_SECRET`, `DATABASE_URL` | Opsional | Diperlukan bila fitur `/login` internal diaktifkan |

## Keterangan Data Pribadi
Portal Pondokrejo tidak melakukan pengumpulan, perekaman, maupun penyimpanan data pribadi warga secara mandiri. Kewajiban pengelolaan data pribadi melekat pada masing-masing sistem sumber sesuai kewenangannya.

## Keamanan & Operasional
- Security headers (`CSP`, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, dan `Strict-Transport-Security` khusus HTTPS) dikelola di `next.config.ts` dan `middleware.ts`.
- CORS dinamis per-request melalui helper `getCorsHeaders()` tanpa hardcode domain tertentu.
- Rate limiting in-memory dengan pruning otomatis diterapkan di `middleware.ts` untuk `/api/*`.
- Sanitasi HTML diterapkan pada konten upstream (`lib/sanitize.ts`), serta proteksi sesi pada endpoint mutasi internal (`lib/auth-guard.ts`).
- Catatan rilis & riwayat perbaikan pentest terdahulu: [RELEASE_NOTES.md](./RELEASE_NOTES.md) dan [AUDIT_FIX_LATEST.md](./AUDIT_FIX_LATEST.md).

## Dokumentasi Teknis
| Dokumen | Isi |
|---|---|
| [Arsitektur](.docs/architecture.md) | Aliran data dan pemisahan layer aplikasi |
| [Spesifikasi API](.docs/api-spec.md) | Daftar endpoint, metode auth, dan sumber upstream |
| [Skema Database](.docs/database.md) | Struktur model Prisma & penggunaan runtime |
| [Peta Route](.docs/routes.md) | Halaman frontend, API routes, dan middleware |
| [Graf Dependensi](.docs/dependency-graph.md) | File kritis, high-impact, dan leaf modules |
| [Panduan Deploy](.docs/deployment.md) | Checklist production, matriks env, dan rollback |
| [Design System](.docs/design-system.md) | Palet warna, tipografi, komponen, dan breakpoint |
| [Tech Stack](.docs/tech-stack.md) | Inventaris dependensi `prod` vs `dev` dan status OSV CVE |
| [Quality Review](.docs/quality_review.md) | Hasil audit lint, status endpoint, dan temuan teknis |
| [Security Audit](.docs/security-audit.md) | Hasil audit keamanan OWASP, secret scan, dan remediations |
| [Issue Tracker](.docs/issues.md) | Catatan issue dan status penyelesaian |

<p align="center">
  <img src="public/images/clasnet-group.svg" width="140" alt="Clasnet Group" />
</p>

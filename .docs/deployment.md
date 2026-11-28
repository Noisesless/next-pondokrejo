# Panduan Deployment — Portal Resmi Kalurahan Pondokrejo

## 1. Target & Prasyarat Server
- **Runtime:** Node.js `>= 20.x` LTS, npm `>= 10.x`
- **Database (Opsional — untuk Auth/Admin Internal):** MySQL `8.0+` / MariaDB `10.6+`
- **Port Default Production:** `5091` (atau `5092` sesuai konfigurasi `PORT`)
- **Process Manager:** PM2 / systemd dengan Reverse Proxy Nginx / Cloudflare.

## 2. Matriks Variabel Lingkungan (`.env` — Public-Safe)

| Variabel | Sifat | Nilai Contoh (Public-Safe) | Deskripsi |
|---|---|---|---|
| `NODE_ENV` | Wajib | `production` | Mode eksekusi aplikasi. |
| `PORT` | Opsional | `5091` | Port HTTP internal server Next.js. |
| `NEXT_PUBLIC_SITE_URL` | Wajib | `https://pondokrejo.clasnet.co.id` | Base URL publik portal Kalurahan Pondokrejo. |
| `OPENSID_API_URL` | Wajib | `https://pondokrejo.sleman-desa.id` | Endpoint utama API OpenSID Pondokrejo. |
| `WORDPRESS_API_URL` | Opsional | `https://pondokrejosid.slemankab.go.id` | Endpoint utama WordPress REST API SlemanKab. |
| `WP_PROXY_URL` | Opsional | `<URL_WORKER_PROXY>` | Opsional: URL proxy untuk melewati tantangan bot pada WordPress REST API. |
| `WP_WEBHOOK_SECRET` | Opsional | `<GENERATED_SECRET_TOKEN>` | Token rahasia otorisasi webhook `POST /api/wp-posts`. |
| `DATABASE_URL` | Opsional | `mysql://<DB_USER>:<DB_PASS>@127.0.0.1:3306/<DB_NAME>` | Koneksi database MySQL untuk Prisma ORM. |
| `AUTH_SECRET` | Opsional | `<GENERATED_32_CHAR_SECRET>` | Secret enkripsi sesi NextAuth. |

## 3. Langkah Build & Menjalankan Production
```bash
# 1. Instal dependensi & generate Prisma Client
npm ci
npx prisma generate

# 2. Build aplikasi Next.js untuk production
npm run build

# 3. Jalankan server production
npm run start
```

## 4. Sinkronisasi Artikel WordPress di Production
1. **Otomatis (Layer 1 & Layer 3):** Saat server production mengambil dari `<WORDPRESS_API_URL>/wp-json/wp/v2/posts` dan `/internal_api/arsip`, artikel terbaru otomatis ditampilkan dan disimpan ke `data/wp-posts.json`.
2. **Via Webhook Real-Time (Layer 2):** Pasang webhook di WordPress Admin yang mengirim `POST` ke `https://pondokrejo.clasnet.co.id/api/wp-posts` dengan header `x-webhook-secret` setiap kali berita atau pengumuman baru dipublikasikan.

## 5. Prosedur Rollback
1. Kembalikan commit ke tag rilis stabil sebelumnya: `git checkout <tag-stabil>`.
2. Jalankan `npm ci && npm run build`.
3. Restart service aplikasi: `pm2 reload next-pondokrejo`.

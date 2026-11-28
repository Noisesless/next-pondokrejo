# Spesifikasi API — Portal Resmi Kalurahan Pondokrejo

## 1. Standar Respons & Keamanan
- **Format:** JSON (`application/json`).
- **Dynamic Runtime Evaluation:** Seluruh endpoint publik menggunakan `createApiRouteHandler()` dan membaca parameter query runtime (`_t` / `refresh`) agar kompatibel dengan `cacheComponents: true` di Next.js 16.
- **CORS & Rate Limiting:** Dikelola terpusat di `middleware.ts` dan `lib/api-helpers.ts`.

## 2. Endpoint Berita, Pengumuman & Konten Dinamis

| Endpoint | Method | Auth | Parameter Query | Deskripsi |
|---|---|---|---|---|
| `/api/opensid-proxy` | `GET` | Publik | `refresh=1`, `_t` | Menggabungkan seluruh halaman `/internal_api/arsip` OpenSID Pondokrejo (menyaring item `statis`) dengan artikel WordPress terbaru (`data/wp-posts.json` & live WP API). |
| `/api/wp-posts` | `GET` | Publik | `limit`, `slug`, `_t` | Mengambil daftar artikel atau detail 1 artikel (`?slug=...`) dari pipeline hybrid 3-lapis (`lib/wordpress.ts`). |
| `/api/wp-posts` | `POST` | Bearer / Header Secret | - | Endpoint webhook untuk menerima push artikel baru dari WordPress dan menyimpannya ke `data/wp-posts.json`. |
| `/api/external-news` | `GET` | Publik | `_t` | Mengambil 20 berita terbaru gabungan WordPress + OpenSID untuk komponen Berita Utama & Berita Lainnya di Beranda. |
| `/api/pengumuman` | `GET`, `POST` | Publik (`GET`), Staff (`POST`) | `halaman`, `limit`, `prioritas`, `kategori`, `search`, `aktif` | Menyajikan pengumuman resmi secara dinamis dari kategori `Pengumuman` & informasi penting pada pipeline hybrid, ditambah pengumuman internal staf. |

## 3. Endpoint Data Pemerintahan & Statistik OpenSID

| Endpoint | Method | Auth | Deskripsi |
|---|---|---|---|
| `/api/keuangan` | `GET` | Publik | Data realisasi APBKal Kalurahan Pondokrejo per tahun anggaran. |
| `/api/idm` | `GET` | Publik | Skor dan indikator Indeks Desa Mandiri (IDM) per tahun. |
| `/api/sdgs` | `GET` | Publik | Skor keseluruhan dan 18 tujuan SDGs Kalurahan Pondokrejo. |
| `/api/pembangunan` | `GET` | Publik | Daftar proyek pembangunan infrastruktur beserta lokasi dan progres. |
| `/api/peta` | `GET` | Publik | Data koordinat lokasi fasilitas umum dan peta wilayah Pondokrejo. |
| `/api/ppid` | `GET` | Publik | Katalog dokumen informasi publik (PPID) Kalurahan Pondokrejo. |
| `/api/wilayah` | `GET` | Publik | Data struktur administratif padukuhan, RW, dan RT. |
| `/api/lapak` | `GET` | Publik | Data produk UMKM warga dari modul Lapak OpenSID Pondokrejo. |
| `/api/holidays` | `GET` | Publik | Daftar hari libur nasional dan peringatan penting. |
| `/api/statistik/[kategori]` | `GET` | Publik | 27 endpoint statistik demografi OpenSID (`agama`, `kelompok-umur`, `pendidikan`, `pekerjaan`, `perkawinan`, `jenis-kelamin`, `golongan-darah`, `disabilitas`, `penyakit`, `hamil`, `kb`, `bantuan`, `bpjs`, `jamkes`, `dpt`, `kewarganegaraan`, `hubungan-kk`, `kelas-sosial`, `kepemilikan-ktp`, `kepemilikan-kia`, `akta-kelahiran`, `buku-nikah`, `etnis`, `id-card`, `nikah`, `penerima-bantuan-keluarga`, `umur`). |

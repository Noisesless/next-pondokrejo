# Spesifikasi API — Portal Resmi Kalurahan Pondokrejo

## 1. Standar Respons & Keamanan
- **Format:** JSON (`application/json`).
- **Dynamic Runtime Evaluation (`cacheComponents: true`):** Seluruh endpoint publik (`61/61` route `/api/*`) menggunakan `await connection()` melalui `createApiRouteHandler()` (`lib/api-helpers.ts`) atau langsung di handler (`iot`, `validate-cache`, `statistik/*`) agar selalu dieksekusi on-demand di production (`ƒ Dynamic`), dengan Data Cache jangka pendek (`60s`–`300s`).
- **CORS & Rate Limiting:** Dikelola terpusat di `middleware.ts` dan `lib/api-helpers.ts`.

## 2. Endpoint Berita, Pengumuman, Notifikasi & Profil Dinamis

| Endpoint | Method | Auth | Parameter Query | Deskripsi |
|---|---|---|---|---|
| `/api/opensid-proxy` | `GET` | Publik | `refresh=1`, `_t` | Menggabungkan seluruh halaman `/internal_api/arsip` OpenSID Pondokrejo (menyaring item `statis`) dengan artikel WordPress terbaru (`data/wp-posts.json` & live WP API). |
| `/api/wp-posts` | `GET` | Publik | `limit`, `slug`, `_t` | Mengambil daftar artikel atau detail 1 artikel (`?slug=...`) dari pipeline hybrid 3-lapis (`lib/wordpress.ts`). |
| `/api/wp-posts` | `POST` | Bearer / Header Secret | - | Endpoint webhook untuk menerima push artikel baru dari WordPress dan menyimpannya ke `data/wp-posts.json`. |
| `/api/external-news` | `GET` | Publik | `_t` | Mengambil 20 berita terbaru gabungan WordPress + OpenSID untuk komponen Berita Utama & Berita Lainnya di Beranda. |
| `/api/berita` & `/api/berita/[id]` | `GET`, `POST`, `PUT`, `DELETE` | Publik (`GET`), Staff (`POST`/`PUT`/`DELETE`) | `halaman`, `limit`, `kategori`, `search` | Mengambil daftar/detail berita live dari pipeline hybrid (`fetchHybridPondokrejoPosts`), ditambah mutasi internal terproteksi sesi staf. |
| `/api/pengumuman` & `/api/pengumuman/[id]` | `GET`, `POST`, `PUT`, `DELETE` | Publik (`GET`), Staff (`POST`/`PUT`/`DELETE`) | `halaman`, `limit`, `prioritas`, `kategori`, `search`, `aktif` | Menyajikan pengumuman resmi secara dinamis dari kategori `Pengumuman` & informasi penting pada pipeline hybrid, ditambah mutasi internal staf. |
| `/api/notifikasi` | `GET` | Publik | `limit`, `category`, `refresh=1`, `_t` | Mengagregasi sorotan real-time lintas kategori (`Berita`, `Pengumuman`, `Update APBKal` tahun berjalan, `Agenda`) untuk dropdown Header & halaman `/notifikasi`. |
| `/api/profil` | `GET` | Publik | `id`, `_t` | Mengambil konten halaman profil resmi OpenSID (mis. `id=14` Visi Misi) yang telah disanitasi dengan `sanitizeHtml()`. |

## 3. Endpoint Data Pemerintahan, IoT & Statistik OpenSID

| Endpoint | Method | Auth | Deskripsi |
|---|---|---|---|
| `/api/keuangan` | `GET` | Publik | Data realisasi APBKal Kalurahan Pondokrejo per tahun anggaran (default mengikuti tahun kalender berjalan, e.g. `2026`). |
| `/api/idm` | `GET` | Publik | Skor dan indikator Indeks Desa Mandiri (IDM) per tahun (`2021–2026`, ketersediaan mengikuti rilis resmi OpenSID/Kemendesa). |
| `/api/pemerintah` | `GET` | Publik | Data pamong/perangkat Kalurahan Pondokrejo langsung dari `/internal_api/pemerintah`. |
| `/api/sdgs` & `/api/sdgs/detail/[goal]` | `GET` | Publik | Skor keseluruhan dan detail 18 tujuan SDGs Kalurahan Pondokrejo. |
| `/api/pembangunan` | `GET` | Publik | Daftar proyek pembangunan infrastruktur beserta lokasi dan progres. |
| `/api/peta` | `GET` | Publik | Data koordinat lokasi fasilitas umum dan peta wilayah Pondokrejo. |
| `/api/ppid` | `GET` | Publik | Katalog dokumen informasi publik (PPID) Kalurahan Pondokrejo. |
| `/api/wilayah` | `GET` | Publik | Data struktur administratif padukuhan, RW, dan RT. |
| `/api/lapak/produk` & `/api/lapak/produk/[id]` | `GET` | Publik | Data produk UMKM warga dari modul Lapak OpenSID Pondokrejo. |
| `/api/iot`, `/api/iot/stream`, `/api/iot/historical/[channelId]` | `GET` | Publik | Telemetri sensor IoT ThingSpeak real-time (`SSE` stream, status, dan histori). |
| `/api/holidays` | `GET` | Publik | Daftar hari libur nasional dan peringatan penting. |
| `/api/validate-cache` | `GET` | Publik | Status versi cache runtime dinamis (`timestamp` per request). |
| `/api/statistik/[kategori]` | `GET` | Publik | 27 endpoint statistik demografi OpenSID (`agama`, `kelompok-usia`, `pendidikan`, `pekerjaan`, `perkawinan`, `buku-nikah`, `disabilitas`, `penyakit`, `hamil`, `kontrasepsi-kb`, `penerima-bantuan-penduduk`, `penerima-bantuan-keluarga`, `bdt`, `bpjs`, `bpjs-ketenagakerjaan`, `dpt`, `kewarganegaraan`, `hubungan-dalam-kk`, `kelas-sosial`, `ktp-elektronik`, `kepemilikan-kia`, `kepemilikan-akta-kematian`, `etnis`, `penduduk`, `pendidikan-ditempuh`, `stunting`, `umur`). |

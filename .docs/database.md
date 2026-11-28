# Skema Database — Portal Resmi Kalurahan Pondokrejo

## 1. Konfigurasi Database
- **ORM:** Prisma `^6.18.0` (`prisma/schema.prisma`)
- **Provider:** MySQL (`mysql`)
- **Penyimpanan File Hybrid:** `data/wp-posts.json` (penyimpanan JSON lokal untuk artikel WordPress SlemanKab & sinkronisasi webhook).

## 2. Daftar Model Utama (`prisma/schema.prisma`)

| Model | Tabel MySQL | Fungsi Utama |
|---|---|---|
| `Pengguna` | `pengguna` | Akun pengguna (`ADMIN`, `STAFF`, `WARGA`, `PENGUNJUNG`) dengan autentikasi NextAuth. |
| `Berita` | `berita` | Penyimpanan berita internal beserta kategori, penulis, status publikasi, dan jumlah pembaca. |
| `Pengumuman` | `pengumuman` | Pengumuman internal dengan tingkat prioritas (`RENDAH`, `NORMAL`, `TINGGI`, `PENTING`) dan masa berlaku. |
| `PermohonanLayanan` | `permohonan_layanan` | Pengajuan surat layanan warga (`KK`, `KTP`, `KELAHIRAN`, `KEMATIAN`, `SURAT_DOMISILI`, `SURAT_USAHA`, `SURAT_PENGANTAR`). |
| `ProyekPembangunan` | `proyek_pembangunan` | Data proyek pembangunan kalurahan, anggaran, progres fisik, dan koordinat lokasi. |
| `Kegiatan` | `kegiatan` | Jadwal kegiatan masyarakat berdasarkan `KategoriKegiatan`. |
| `Pengaduan` | `pengaduan` | Laporan dan aspirasi masyarakat beserta tindak lanjut. |
| `LokasiPeta` | `lokasi_peta` | Titik koordinat fasilitas pemerintahan, kesehatan, pendidikan, dan ekonomi. |
| `DataStatistik` | `data_statistik` | Cache opsional data statistik kependudukan. |
| `SDGsScore` | `sdgs_score` | Rekaman skor 18 tujuan SDGs Kalurahan per tahun. |
| `Notifikasi` & `NotifikasiUser` | `notifikasi`, `notifikasi_user` | Sistem pengumuman darurat dan notifikasi warga. |
| `Relawan` | `relawan` | Pendaftaran relawan kegiatan kemasyarakatan. |
| `Polling` & `PollingSuara` | `polling`, `polling_suara` | Jajak pendapat dan partisipasi warga. |
| `CrowdfundProject` & `CrowdfundKontribusi` | `crowdfund_project`, `crowdfund_kontribusi` | Pendanaan gotong royong program komunitas. |

## 3. Struktur Store JSON Hybrid (`data/wp-posts.json`)
Digunakan oleh `lib/wordpress.ts` sebagai Layer 2 pada pipeline berita & pengumuman:
- `id` (`number`): ID unik post WordPress.
- `title` (`string`): Judul artikel yang telah didekode dari entitas HTML.
- `slug` (`string`): Slug URL ramah SEO (`/berita/[slug]`).
- `date`, `modified` (`string` ISO-8601): Tanggal publikasi dan pembaruan.
- `featuredImage` (`string`): URL HTTPS gambar utama atau hasil ekstraksi tag `<img>` pertama dari konten.
- `categories` (`Array<{ id, name, slug }>`): Daftar kategori artikel.
- `content`, `excerpt` (`string`): Konten HTML lengkap dan ringkasan teks bersih.

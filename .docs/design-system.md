# Design System — Portal Resmi Kalurahan Pondokrejo

## 1. Identitas Visual (Visual DNA)
Portal Resmi Kalurahan Pondokrejo mengusung tema **Civic Sky & Deep Navy (Trust-First Public Portal)** dengan dominasi warna biru langit cerah (`#39a2cf` / `#3eafdf`) dan aksen biru samudra tua (`#0a4661`) di atas latar belakang biru muda bersih (`#f2f6ff`).

## 2. Token Warna Utama (`app/globals.css`)

| Token CSS | Nilai | Peruntukan |
|---|---|---|
| `--background` | `#f2f6ff` | Latar belakang utama halaman |
| `--foreground` | `#000000` | Warna teks utama |
| `--card` | `#ffffff` | Latar belakang kartu komponen |
| `--primary` | `#39a2cf` | Warna identitas utama (Header, Tombol Utama, Link Aktif, Badge) |
| `--primary-foreground` | `#ffffff` | Teks di atas warna `--primary` |
| `--secondary` | `#3eafdf` | Warna sekunder (Hero Area, Aksen Biru Cerah) |
| `--accent` | `#0a4661` | Warna aksen gelap (Footer, Kontras Navigasi) |
| `--muted` | `#f3f4f6` | Latar elemen sekunder & skeleton loading |
| `--muted-foreground` | `#6b7280` | Teks metadata, tanggal, dan keterangan sekunder |
| `--border` | `#b8d4e3` | Garis tepi kartu dan pemisah antar-elemen |
| `--input` | `#e6f2f8` | Latar kolom input form pencarian |
| `--ring` | `#39a2cf` | Cincin fokus aksesibilitas keyboard |
| `--village-success` | `#22c55e` | Indikator status berhasil / aktif |
| `--village-warning` | `#fbbf24` | Indikator peringatan |
| `--village-danger` | `#f87171` | Indikator darurat / prioritas penting |

## 3. Tipografi, Geometri & Ikon
- **Font Family:** Geist Sans (`--font-geist-sans`) & Geist Mono (`--font-geist-mono`).
- **Radius Sudut:** `--radius: 0.625rem` (`10px`), dengan turunan `--radius-sm`, `--radius-md`, `--radius-lg`, dan `--radius-xl`.
- **Sistem Ikon:** `lucide-react` (konsisten 1 keluarga ikon di seluruh aplikasi; bebas dari emoji unicode mentah pada komponen UI).
- **Gambar & Fallback:** Menggunakan `components/ui/custom/ImageFallback.tsx` dengan mode `unoptimized` otomatis untuk URL gambar eksternal (mencegah blokir optimizer pada server pihak ketiga) dan fallback placeholder bersih.
- **PWA Install Toast:** `components/ui/custom/PWAInstallPrompt.tsx` menampilkan logo `/images/logo.png` secara utuh tanpa border/bayangan tambahan, strip aksen biru Pondokrejo, dan posisi aman di atas navigasi bawah perangkat mobile (`bottom-20 md:bottom-6`).

## 4. Breakpoints Responsif
- **Mobile (Android 3M):** `360px` – `412px` (1 kolom, `MobileNavigation` bawah aktif).
- **Tablet:** `768px` (`md:` — 2 kolom grid berita, pengumuman, dan layanan cepat).
- **Laptop / Desktop:** `1024px` – `1366px+` (`lg:` / `xl:` — 3-4 kolom layout Beranda dan grid katalog).

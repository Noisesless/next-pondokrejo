import { Suspense } from "react";
import { HomePageClient } from "./HomePageClient";
import { getServerTranslation } from "@/lib/server-translation";

// Generate data di server side untuk menghindari hydration issues
function getServerSideData() {
    return {
        heroSlides: [
            {
                id: "1",
                title: getServerTranslation("hero.judul1"),
                description: getServerTranslation("hero.deskripsi1"),
                image: "/uploads/sliders/desa.avif",
                ctaText: getServerTranslation("hero.ctaLayananDigital"),
                ctaLink: "/layanan",
            },
            {
                id: "2",
                title: "Pembangunan Infrastruktur",
                description: "Meningkatkan Kualitas Sarana dan Prasarana Kalurahan",
                image: "/uploads/sliders/sawah-1.avif",
                ctaText: getServerTranslation("hero.ctaPantauPembangunan"),
                ctaLink: "/pembangunan",
            },
            {
                id: "3",
                title: "Pemberdayaan Masyarakat",
                description: "Meningkatkan Kesejahteraan Warga Melalui Program Ekonomi",
                image: "/uploads/sliders/peternakan.avif",
                ctaText: getServerTranslation("hero.ctaHubungiKami"),
                ctaLink: "https://pondokrejo.sleman-desa.id/index.php/pengaduan",
            },
            {
                id: "4",
                title: "Pelestarian Budaya",
                description: "Melestarikan Seni dan Budaya Lokal Pondokrejo",
                image: "/uploads/sliders/taman.avif",
                ctaText: getServerTranslation("hero.ctaDownloadAplikasi"),
                ctaLink: "/aplikasi",
            },
            {
                id: "5",
                title: "Inovasi Pelayanan",
                description: "Teknologi untuk Kemajuan Kalurahan yang Lebih Baik",
                image: "/uploads/sliders/sawah-2.avif",
                ctaText: getServerTranslation("hero.ctaLihatBerita"),
                ctaLink: "/berita",
            },
        ],

        quickLinks: [
            {
                icon: "FileText",
                label: getServerTranslation("quickLinks.dokumenPublik"),
                description: getServerTranslation("quickLinks.dokumenPublikDesk"),
                href: "/ppid",
                color: "bg-[#39a2cf]",
            },
            {
                icon: "FileText",
                label: getServerTranslation("quickLinks.suratOnline"),
                description: getServerTranslation("quickLinks.suratOnlineDesk"),
                href: "https://pondokrejo.sleman-desa.id/layanan-mandiri",
                color: "bg-[#3a4d74]",
            },
            {
                icon: "FileChartPie",
                label: getServerTranslation("quickLinks.laporanOnline"),
                description: getServerTranslation("quickLinks.laporanOnlineDesk"),
                href: "https://pondokrejo.sleman-desa.id/index.php/pengaduan",
                color: "bg-[#283755]",
            },
            {
                icon: "DollarSign",
                label: getServerTranslation("quickLinks.keuanganDesa"),
                description: getServerTranslation("quickLinks.keuanganDesaDesk"),
                href: "/keuangan",
                color: "bg-[#10264f]",
            },
            {
                icon: "Heart",
                label: getServerTranslation("quickLinks.kesehatan"),
                description: getServerTranslation("quickLinks.kesehatanDesk"),
                href: "/statistik/penyakit",
                color: "bg-[#7487af]",
            },
            {
                icon: "GraduationCap",
                label: getServerTranslation("quickLinks.pendidikan"),
                description: getServerTranslation("quickLinks.pendidikanDesk"),
                href: "/statistik/pendidikan",
                color: "bg-[#5d719d]",
            },
            {
                icon: "Building",
                label: getServerTranslation("quickLinks.pembangunan"),
                description: getServerTranslation("quickLinks.pembangunanDesk"),
                href: "/pembangunan",
                color: "bg-[#4a5f8c]",
            },
            {
                icon: "ChartNoAxesColumnDecreasing",
                label: getServerTranslation("quickLinks.indexDesaMandiri"),
                description: getServerTranslation("quickLinks.indexDesaMandiriDesk"),
                href: "/idm",
                color: "bg-[#2f3f62]",
            },
            {
                icon: "Vote",
                label: getServerTranslation("quickLinks.eVoting"),
                description: getServerTranslation("quickLinks.eVotingDesk"),
                href: "/sdgs",
                color: "bg-[#1f2b44]",
            },
            {
                icon: "Phone",
                label: getServerTranslation("quickLinks.kontakDarurat"),
                description: getServerTranslation("quickLinks.kontakDaruratDesk"),
                href: "https://pondokrejo.sleman-desa.id/index.php/pengaduan",
                color: "bg-[#0a1a36]",
            },
        ],

        // Data pengumuman awal (di-update otomatis secara dinamis di client dari /api/pengumuman)
        pengumuman: [
            {
                id: 162,
                slug: "jadwal-layanan-digital-one-click-pondokrejo",
                judul: "JADWAL LAYANAN DIGITAL ONE CLICK PONDOKREJO",
                prioritas: "tinggi",
                konten: "Informasi jadwal operasional layanan administrasi digital One Click Kalurahan Pondokrejo untuk masyarakat.",
            },
            {
                id: 161,
                slug: "panduan-penggunaan-layanan-digital",
                judul: "PANDUAN PENGGUNAAN LAYANAN DIGITAL",
                prioritas: "tinggi",
                konten: "Panduan langkah demi langkah pengajuan layanan surat dan administrasi kependudukan secara daring.",
            },
            {
                id: 160,
                slug: "jadwal-maintenance-system-tahun-2026",
                judul: "JADWAL MAINTENANCE SYSTEM TAHUN 2026",
                prioritas: "penting",
                konten: "Pemberitahuan pemeliharaan berkala sistem informasi layanan publik Kalurahan Pondokrejo Tahun 2026.",
            },
            {
                id: 155,
                slug: "pengumuman-hasil-inventarisasi-dan-identifikasi-peta-bidang-tanah-dan-daftar-nominatif-pengadaan-tan",
                judul: "PENGUMUMAN HASIL INVENTARISASI DAN IDENTIFIKASI PETA BIDANG TANAH",
                prioritas: "penting",
                konten: "Pengumuman resmi hasil inventarisasi dan identifikasi peta bidang tanah serta daftar nominatif di Kalurahan Pondokrejo.",
            },
            {
                id: 112,
                slug: "informasi-jadwal-pelayanan-kalurahan-pondokrejo-selama-bulan-ramadhan-1447-h",
                judul: "INFORMASI JADWAL PELAYANAN KALURAHAN PONDOKREJO",
                prioritas: "normal",
                konten: "Penyesuaian jam pelayanan administrasi warga di Kantor Kalurahan Pondokrejo.",
            },
        ],

        // Data kegiatan awal (di-update otomatis secara dinamis di client dari /api/opensid-proxy)
        events: [
            {
                id: 99002,
                slug: "tim-kabupaten-sleman-laksanakan-monitoring-dan-evaluasi-posyandu-6-spm-di-kalurahan-pondokrejo",
                nama: "Monitoring dan Evaluasi Posyandu 6 SPM Kalurahan Pondokrejo",
                tanggal: "2026-11-27T09:00:00.000Z",
                waktu: "09:00",
                lokasi: "Kalurahan Pondokrejo",
                kategori: "Kesehatan",
            },
            {
                id: 99001,
                slug: "sosialisasi-persiapan-monitoring-dan-evaluasi-posyandu-6-spm-di-kalurahan-pondokrejo",
                nama: "Sosialisasi Persiapan Monev Posyandu 6 SPM",
                tanggal: "2026-11-27T08:00:00.000Z",
                waktu: "08:00",
                lokasi: "Aula Kalurahan Pondokrejo",
                kategori: "Pemerintahan",
            },
            {
                id: 163,
                slug: "final-porkal-cabor-bola-voly",
                nama: "Final PORKAL Cabang Olahraga Bola Voli",
                tanggal: "2026-10-14T19:30:00.000Z",
                waktu: "19:30",
                lokasi: "Lapangan Kalurahan Pondokrejo",
                kategori: "Olahraga",
            },
            {
                id: 159,
                slug: "porkal-pondokrejo-2026-cabor-atletik",
                nama: "Pekan Olahraga Kalurahan (PORKAL) Cabor Atletik",
                tanggal: "2026-10-04T07:30:00.000Z",
                waktu: "07:30",
                lokasi: "Kalurahan Pondokrejo",
                kategori: "Olahraga",
            },
        ],
    };
}

export default function Home() {
    const serverData = getServerSideData();

    return (
        <Suspense
            fallback={
                <div className="min-h-screen flex items-center justify-center">
                    <div className="text-center">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
                        <p className="text-muted-foreground">{getServerTranslation("messages.loading")}</p>
                    </div>
                </div>
            }
        >
            <HomePageClient serverData={serverData} />
        </Suspense>
    );
}

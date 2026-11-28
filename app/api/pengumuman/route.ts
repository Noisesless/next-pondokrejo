import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

import type { ApiResponse } from "@/lib/api-response";
import { createSuccessResponse, createErrorResponse, createValidationErrorResponse } from "@/lib/api-response";
import { createApiRouteHandler } from "@/lib/api-helpers";
import { requireStaffSession } from "@/lib/auth-guard";
import { fetchHybridPondokrejoPosts, type TransformedPost } from "@/lib/wordpress";

export interface PengumumanItem {
    id: number;
    slug: string;
    judul: string;
    konten: string;
    isi: string;
    gambar: string | null;
    prioritas: "PENTING" | "TINGGI" | "NORMAL" | "RENDAH";
    kategori: string;
    status: string;
    publishedAt: string | null;
    expiresAt: string;
    createdAt: string;
    updatedAt: string;
    penulis: string;
    lampiran: string[];
    views: number;
    link: string;
}

const customPengumuman: PengumumanItem[] = [];

function inferPriority(title: string, categoryName: string): "PENTING" | "TINGGI" | "NORMAL" | "RENDAH" {
    const t = title.toLowerCase();
    const c = categoryName.toLowerCase();
    if (
        t.includes("darurat") ||
        t.includes("penting") ||
        t.includes("maintenance") ||
        t.includes("gangguan") ||
        t.includes("batas waktu")
    ) {
        return "PENTING";
    }
    if (
        c.includes("pengumuman") ||
        t.includes("pengumuman") ||
        t.includes("jadwal") ||
        t.includes("panduan") ||
        t.includes("layanan") ||
        t.includes("himbauan")
    ) {
        return "TINGGI";
    }
    return "NORMAL";
}

function isPengumumanCandidate(post: TransformedPost): boolean {
    const catMatch = post.categories.some((c) => {
        const name = c.name.toLowerCase();
        const slug = c.slug.toLowerCase();
        return (
            name.includes("pengumuman") ||
            slug.includes("pengumuman") ||
            name.includes("infografis") ||
            name.includes("laporan")
        );
    });
    if (catMatch) return true;

    const title = post.title.toLowerCase();
    return (
        title.includes("pengumuman") ||
        title.includes("jadwal") ||
        title.includes("panduan") ||
        title.includes("himbauan") ||
        title.includes("sosialisasi") ||
        title.includes("layanan")
    );
}

function mapPostToPengumuman(post: TransformedPost): PengumumanItem {
    const categoryName = post.categories[0]?.name || "Pengumuman";
    const pubDate = new Date(post.date || Date.now());
    const expDate = new Date(Math.max(pubDate.getTime(), Date.now()) + 30 * 24 * 60 * 60 * 1000);
    const cleanExcerpt = (post.excerpt || post.title).replace(/\.\.\.$/, "").trim();

    return {
        id: post.id,
        slug: post.slug,
        judul: post.title,
        konten: cleanExcerpt,
        isi: post.content,
        gambar: post.featuredImage || "/images/home-desktop.png",
        prioritas: inferPriority(post.title, categoryName),
        kategori: categoryName,
        status: "PUBLISHED",
        publishedAt: post.date,
        expiresAt: expDate.toISOString(),
        createdAt: post.date,
        updatedAt: post.modified || post.date,
        penulis: post.author?.name || "Admin Kalurahan",
        lampiran: [],
        views: post.viewCount || 0,
        link: `/berita/${post.slug}`,
    };
}

export const { GET } = createApiRouteHandler(async (request: NextRequest) => {
    const { searchParams } = new URL(request.url);
    const page = Math.max(1, parseInt(searchParams.get("halaman") ?? "1", 10) || 1);
    const limit = Math.max(1, parseInt(searchParams.get("limit") ?? "12", 10) || 12);
    const prioritas = searchParams.get("prioritas");
    const kategori = searchParams.get("kategori");
    const search = searchParams.get("search");
    const aktif = searchParams.get("aktif");

    const allHybridPosts = await fetchHybridPondokrejoPosts(200);

    // Filter primary pengumuman candidates (category Pengumuman comes first, then other matching official notices)
    const primaryPengumuman = allHybridPosts.filter((p) =>
        p.categories.some(
            (c) => c.name.toLowerCase().includes("pengumuman") || c.slug.toLowerCase().includes("pengumuman")
        )
    );
    const secondaryNotices = allHybridPosts.filter(
        (p) =>
            !primaryPengumuman.some((prim) => prim.slug === p.slug) &&
            isPengumumanCandidate(p)
    );

    const dynamicItems = [...primaryPengumuman, ...secondaryNotices].map(mapPostToPengumuman);
    const allPengumuman = [...customPengumuman, ...dynamicItems];

    let filteredPengumuman = allPengumuman.filter((item) => {
        if (item.status !== "PUBLISHED") return false;
        if (aktif === "true") {
            const now = new Date();
            const expiresAt = new Date(item.expiresAt);
            if (now > expiresAt) return false;
        }
        return true;
    });

    if (prioritas && prioritas !== "all") {
        filteredPengumuman = filteredPengumuman.filter(
            (item) => item.prioritas.toLowerCase() === prioritas.toLowerCase()
        );
    }
    if (kategori && kategori !== "all") {
        filteredPengumuman = filteredPengumuman.filter((item) =>
            item.kategori.toLowerCase().includes(kategori.toLowerCase())
        );
    }
    if (search) {
        const searchLower = search.toLowerCase();
        filteredPengumuman = filteredPengumuman.filter(
            (item) =>
                item.judul.toLowerCase().includes(searchLower) ||
                item.konten.toLowerCase().includes(searchLower) ||
                item.kategori.toLowerCase().includes(searchLower)
        );
    }

    // Sort: category "Pengumuman" first, then by publication date (newest first)
    filteredPengumuman.sort((a, b) => {
        const aIsPurePengumuman = a.kategori.toLowerCase().includes("pengumuman") ? 1 : 0;
        const bIsPurePengumuman = b.kategori.toLowerCase().includes("pengumuman") ? 1 : 0;
        if (bIsPurePengumuman !== aIsPurePengumuman) {
            return bIsPurePengumuman - aIsPurePengumuman;
        }
        const dateA = a.publishedAt ? new Date(a.publishedAt).getTime() : 0;
        const dateB = b.publishedAt ? new Date(b.publishedAt).getTime() : 0;
        return dateB - dateA;
    });

    const total = filteredPengumuman.length;
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const startIndex = (page - 1) * limit;
    const paginated = filteredPengumuman.slice(startIndex, startIndex + limit);

    const pengumumanWithStatus = paginated.map((item) => ({
        ...item,
        isExpired: new Date() > new Date(item.expiresAt),
        daysUntilExpiry: Math.ceil((new Date(item.expiresAt).getTime() - Date.now()) / (1000 * 60 * 60 * 24)),
    }));

    const meta = { total, halaman: page, perHalaman: limit, totalHalaman: totalPages };
    return NextResponse.json(createSuccessResponse(pengumumanWithStatus, "Daftar pengumuman berhasil dimuat", meta));
});

export async function POST(request: NextRequest): Promise<NextResponse<ApiResponse>> {
    const authError = await requireStaffSession();
    if (authError) return authError as NextResponse<ApiResponse>;

    try {
        const body = await request.json();

        const validationErrors: Record<string, string> = {};
        if (!body.judul) validationErrors.judul = "Judul wajib diisi";
        if (!body.konten) validationErrors.konten = "Konten wajib diisi";

        if (Object.keys(validationErrors).length > 0) {
            return NextResponse.json(createValidationErrorResponse(validationErrors), { status: 400 });
        }

        const defaultExpiry = new Date();
        defaultExpiry.setDate(defaultExpiry.getDate() + 30);
        const slug =
            body.slug ||
            String(body.judul)
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, "-")
                .replace(/^-|-$/g, "");

        const newPengumuman: PengumumanItem = {
            id: Date.now(),
            slug,
            judul: body.judul.trim(),
            konten: body.konten.trim(),
            isi: body.isi ?? body.konten.trim(),
            gambar: body.gambar ?? "/images/home-desktop.png",
            prioritas: body.prioritas ?? "NORMAL",
            kategori: body.kategori ?? "Pengumuman",
            status: body.status ?? "PUBLISHED",
            publishedAt: new Date().toISOString(),
            expiresAt: body.expiresAt ?? defaultExpiry.toISOString(),
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            penulis: body.penulis ?? "Admin Kalurahan",
            lampiran: body.lampiran ?? [],
            views: 0,
            link: `/berita/${slug}`,
        };

        customPengumuman.unshift(newPengumuman);

        return NextResponse.json(createSuccessResponse(newPengumuman, "Pengumuman berhasil dibuat"), { status: 201 });
    } catch {
        return NextResponse.json(
            createErrorResponse("INTERNAL_SERVER_ERROR", "Terjadi kesalahan saat membuat pengumuman"),
            { status: 500 }
        );
    }
}

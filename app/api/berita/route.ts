import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

import type { ApiResponse } from "@/lib/api-response";
import { createSuccessResponse, createErrorResponse, createValidationErrorResponse } from "@/lib/api-response";
import { createApiRouteHandler } from "@/lib/api-helpers";
import { requireStaffSession } from "@/lib/auth-guard";
import { fetchHybridPondokrejoPosts } from "@/lib/wordpress";

interface CustomBeritaItem {
    id: number;
    judul: string;
    slug: string;
    ringkasan: string;
    konten: string;
    gambar: string | null;
    kategori: string;
    status: string;
    publishedAt: string | null;
    createdAt: string;
    updatedAt: string;
    penulis: string;
    views: number;
}

const customBerita: CustomBeritaItem[] = [];

export const { GET } = createApiRouteHandler(async (request: NextRequest) => {
    const { searchParams } = request.nextUrl;
    const page = Math.max(1, parseInt(searchParams.get("halaman") ?? "1", 10) || 1);
    const limit = Math.max(1, parseInt(searchParams.get("limit") ?? "10", 10) || 10);
    const kategori = searchParams.get("kategori");
    const search = searchParams.get("search");

    const hybridPosts = await fetchHybridPondokrejoPosts(200);
    const liveItems: CustomBeritaItem[] = hybridPosts.map((post) => ({
        id: post.id,
        judul: post.title,
        slug: post.slug,
        ringkasan: post.excerpt,
        konten: post.content,
        gambar: post.featuredImage,
        kategori: post.categories[0]?.name || "Berita",
        status: "PUBLISHED",
        publishedAt: post.date,
        createdAt: post.date,
        updatedAt: post.modified || post.date,
        penulis: post.author?.name || "Admin Kalurahan",
        views: post.viewCount || 0,
    }));

    let filteredBerita = [...customBerita.filter((b) => b.status === "PUBLISHED"), ...liveItems];

    if (kategori) {
        filteredBerita = filteredBerita.filter(
            (berita) => berita.kategori.toLowerCase() === kategori.toLowerCase()
        );
    }

    if (search) {
        const searchLower = search.toLowerCase();
        filteredBerita = filteredBerita.filter(
            (berita) =>
                berita.judul.toLowerCase().includes(searchLower) ||
                berita.ringkasan.toLowerCase().includes(searchLower) ||
                berita.konten.toLowerCase().includes(searchLower)
        );
    }

    const total = filteredBerita.length;
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const startIndex = (page - 1) * limit;
    const berita = filteredBerita.slice(startIndex, startIndex + limit);

    const meta = { total, halaman: page, perHalaman: limit, totalHalaman: totalPages };
    return NextResponse.json(createSuccessResponse(berita, "Daftar berita berhasil dimuat", meta));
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

        const newBerita: CustomBeritaItem = {
            id: Date.now(),
            judul: body.judul,
            slug: body.judul.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
            ringkasan: body.ringkasan ?? "",
            konten: body.konten,
            gambar: body.gambar ?? null,
            kategori: body.kategori ?? "Berita",
            status: body.status ?? "PUBLISHED",
            publishedAt: body.status === "DRAFT" ? null : new Date().toISOString(),
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            penulis: body.penulis ?? "Admin Kalurahan",
            views: 0,
        };

        customBerita.unshift(newBerita);

        return NextResponse.json(createSuccessResponse(newBerita, "Berita berhasil dibuat"), { status: 201 });
    } catch {
        return NextResponse.json(createErrorResponse("INTERNAL_SERVER_ERROR", "Terjadi kesalahan saat membuat berita"), {
            status: 500,
        });
    }
}

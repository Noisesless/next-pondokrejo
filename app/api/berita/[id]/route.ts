import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

import type { ApiResponse } from "@/lib/api-response";
import { createSuccessResponse, createNotFoundResponse, createErrorResponse } from "@/lib/api-response";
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

export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
): Promise<NextResponse<ApiResponse>> {
    void request.url;
    try {
        const { id: idParam } = await params;
        const hybridPosts = await fetchHybridPondokrejoPosts(200);
        const fromHybrid = hybridPosts.find(
            (p) => String(p.id) === idParam || p.slug === idParam
        );

        if (fromHybrid) {
            return NextResponse.json(
                createSuccessResponse(
                    {
                        id: fromHybrid.id,
                        judul: fromHybrid.title,
                        slug: fromHybrid.slug,
                        ringkasan: fromHybrid.excerpt,
                        konten: fromHybrid.content,
                        gambar: fromHybrid.featuredImage,
                        kategori: fromHybrid.categories[0]?.name || "Berita",
                        status: "PUBLISHED",
                        publishedAt: fromHybrid.date,
                        createdAt: fromHybrid.date,
                        updatedAt: fromHybrid.modified || fromHybrid.date,
                        penulis: fromHybrid.author?.name || "Admin Kalurahan",
                        views: fromHybrid.viewCount || 0,
                    },
                    "Berita berhasil dimuat"
                )
            );
        }

        const numericId = parseInt(idParam, 10);
        const localItem = Number.isNaN(numericId)
            ? customBerita.find((b) => b.slug === idParam)
            : customBerita.find((b) => b.id === numericId);

        if (!localItem) {
            return NextResponse.json(createNotFoundResponse("Berita tidak ditemukan"), { status: 404 });
        }

        return NextResponse.json(createSuccessResponse(localItem, "Berita berhasil dimuat"));
    } catch {
        return NextResponse.json(createErrorResponse("INTERNAL_SERVER_ERROR", "Terjadi kesalahan saat memuat berita"), {
            status: 500,
        });
    }
}

export async function PUT(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
): Promise<NextResponse<ApiResponse>> {
    const authError = await requireStaffSession();
    if (authError) return authError as NextResponse<ApiResponse>;

    try {
        const { id: idParam } = await params;
        const id = parseInt(idParam, 10);
        if (Number.isNaN(id)) {
            return NextResponse.json(createErrorResponse("INVALID_REQUEST", "ID berita tidak valid"), { status: 400 });
        }

        const body = await request.json();
        if (!body.judul || !body.konten) {
            return NextResponse.json(createErrorResponse("VALIDATION_ERROR", "Judul dan konten wajib diisi"), {
                status: 400,
            });
        }

        const beritaIndex = customBerita.findIndex((b) => b.id === id);
        if (beritaIndex === -1) {
            return NextResponse.json(createNotFoundResponse("Berita tidak ditemukan"), { status: 404 });
        }

        const updatedBerita = {
            ...customBerita[beritaIndex],
            judul: body.judul,
            slug: body.judul.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
            ringkasan: body.ringkasan ?? customBerita[beritaIndex].ringkasan,
            konten: body.konten,
            gambar: body.gambar !== undefined ? body.gambar : customBerita[beritaIndex].gambar,
            kategori: body.kategori ?? customBerita[beritaIndex].kategori,
            status: body.status ?? customBerita[beritaIndex].status,
            updatedAt: new Date().toISOString(),
        };
        customBerita[beritaIndex] = updatedBerita;

        return NextResponse.json(createSuccessResponse(updatedBerita, "Berita berhasil diperbarui"));
    } catch {
        return NextResponse.json(
            createErrorResponse("INTERNAL_SERVER_ERROR", "Terjadi kesalahan saat memperbarui berita"),
            { status: 500 }
        );
    }
}

export async function DELETE(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
): Promise<NextResponse<ApiResponse>> {
    const authError = await requireStaffSession();
    if (authError) return authError as NextResponse<ApiResponse>;

    try {
        const { id: idParam } = await params;
        const id = parseInt(idParam, 10);
        if (Number.isNaN(id)) {
            return NextResponse.json(createErrorResponse("INVALID_REQUEST", "ID berita tidak valid"), { status: 400 });
        }

        const beritaIndex = customBerita.findIndex((b) => b.id === id);
        if (beritaIndex === -1) {
            return NextResponse.json(createNotFoundResponse("Berita tidak ditemukan"), { status: 404 });
        }

        customBerita.splice(beritaIndex, 1);
        return NextResponse.json(createSuccessResponse(null, "Berita berhasil dihapus"));
    } catch {
        return NextResponse.json(
            createErrorResponse("INTERNAL_SERVER_ERROR", "Terjadi kesalahan saat menghapus berita"),
            { status: 500 }
        );
    }
}

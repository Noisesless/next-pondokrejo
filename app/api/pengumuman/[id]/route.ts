import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

import type { ApiResponse } from "@/lib/api-response";
import { createSuccessResponse, createNotFoundResponse, createErrorResponse } from "@/lib/api-response";
import { requireStaffSession } from "@/lib/auth-guard";
import { fetchHybridPondokrejoPosts } from "@/lib/wordpress";

interface CustomPengumumanItem {
    id: number;
    slug: string;
    judul: string;
    konten: string;
    prioritas: string;
    kategori: string;
    status: string;
    publishedAt: string | null;
    expiresAt: string;
    createdAt: string;
    updatedAt: string;
    penulis: string;
    lampiran: string[];
    views: number;
}

const customPengumuman: CustomPengumumanItem[] = [];

export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
): Promise<NextResponse<ApiResponse>> {
    void request.url;
    try {
        const { id: idParam } = await params;
        const hybridPosts = await fetchHybridPondokrejoPosts(200);
        const match = hybridPosts.find((p) => String(p.id) === idParam || p.slug === idParam);

        if (match) {
            const pubDate = new Date(match.date || Date.now());
            const expiresAt = new Date(Math.max(pubDate.getTime(), Date.now()) + 30 * 24 * 60 * 60 * 1000);
            return NextResponse.json(
                createSuccessResponse(
                    {
                        id: match.id,
                        slug: match.slug,
                        judul: match.title,
                        konten: match.content,
                        prioritas: "TINGGI",
                        kategori: match.categories[0]?.name || "Pengumuman",
                        status: "PUBLISHED",
                        publishedAt: match.date,
                        expiresAt: expiresAt.toISOString(),
                        createdAt: match.date,
                        updatedAt: match.modified || match.date,
                        penulis: match.author?.name || "Admin Kalurahan",
                        lampiran: [],
                        views: match.viewCount || 0,
                        isExpired: false,
                        daysUntilExpiry: 30,
                        isUrgent: false,
                    },
                    "Pengumuman berhasil dimuat"
                )
            );
        }

        const numericId = parseInt(idParam, 10);
        const item = Number.isNaN(numericId)
            ? customPengumuman.find((p) => p.slug === idParam)
            : customPengumuman.find((p) => p.id === numericId);

        if (!item) {
            return NextResponse.json(createNotFoundResponse("Pengumuman tidak ditemukan"), { status: 404 });
        }

        return NextResponse.json(
            createSuccessResponse(
                {
                    ...item,
                    isExpired: new Date() > new Date(item.expiresAt),
                    daysUntilExpiry: Math.ceil((new Date(item.expiresAt).getTime() - Date.now()) / (1000 * 60 * 60 * 24)),
                    isUrgent: item.prioritas === "PENTING",
                },
                "Pengumuman berhasil dimuat"
            )
        );
    } catch {
        return NextResponse.json(
            createErrorResponse("INTERNAL_SERVER_ERROR", "Terjadi kesalahan saat memuat pengumuman"),
            { status: 500 }
        );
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
            return NextResponse.json(createErrorResponse("INVALID_REQUEST", "ID pengumuman tidak valid"), {
                status: 400,
            });
        }

        const body = await request.json();
        if (!body.judul || !body.konten) {
            return NextResponse.json(createErrorResponse("VALIDATION_ERROR", "Judul dan konten wajib diisi"), {
                status: 400,
            });
        }

        const idx = customPengumuman.findIndex((p) => p.id === id);
        if (idx === -1) {
            return NextResponse.json(createNotFoundResponse("Pengumuman tidak ditemukan"), { status: 404 });
        }

        const updated = {
            ...customPengumuman[idx],
            judul: body.judul.trim(),
            konten: body.konten.trim(),
            prioritas: body.prioritas ?? customPengumuman[idx].prioritas,
            kategori: body.kategori ?? customPengumuman[idx].kategori,
            status: body.status ?? customPengumuman[idx].status,
            expiresAt: body.expiresAt ?? customPengumuman[idx].expiresAt,
            updatedAt: new Date().toISOString(),
            lampiran: body.lampiran !== undefined ? body.lampiran : customPengumuman[idx].lampiran,
        };
        customPengumuman[idx] = updated;

        return NextResponse.json(createSuccessResponse(updated, "Pengumuman berhasil diperbarui"));
    } catch {
        return NextResponse.json(
            createErrorResponse("INTERNAL_SERVER_ERROR", "Terjadi kesalahan saat memperbarui pengumuman"),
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
            return NextResponse.json(createErrorResponse("INVALID_REQUEST", "ID pengumuman tidak valid"), {
                status: 400,
            });
        }

        const idx = customPengumuman.findIndex((p) => p.id === id);
        if (idx === -1) {
            return NextResponse.json(createNotFoundResponse("Pengumuman tidak ditemukan"), { status: 404 });
        }

        customPengumuman.splice(idx, 1);
        return NextResponse.json(createSuccessResponse(null, "Pengumuman berhasil dihapus"));
    } catch {
        return NextResponse.json(
            createErrorResponse("INTERNAL_SERVER_ERROR", "Terjadi kesalahan saat menghapus pengumuman"),
            { status: 500 }
        );
    }
}

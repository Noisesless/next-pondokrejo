import { NextRequest, NextResponse } from "next/server";
import { createApiRouteHandler, fetchOpenSIDArsip } from "@/lib/api-helpers";
import { sanitizeHtml } from "@/lib/sanitize";

interface OpenSIDStaticItem {
    id: string;
    attributes?: {
        judul?: string;
        isi?: string;
        tgl_upload?: string;
        tipe?: string;
        slug?: string;
        url_slug?: string;
    };
}

export const { GET, OPTIONS } = createApiRouteHandler(async (request: NextRequest) => {
    const id = request.nextUrl.searchParams.get("id") || "14";
    const firstPage = await fetchOpenSIDArsip(1);

    if (!firstPage.success || !firstPage.data) {
        return NextResponse.json(
            { success: false, error: "Gagal mengambil data profil dari OpenSID" },
            { status: 502 }
        );
    }

    const raw = firstPage.data as {
        data?: OpenSIDStaticItem[];
        meta?: { pagination?: { total_pages?: number } };
    };
    let allItems = Array.isArray(raw.data) ? [...raw.data] : [];

    const totalPages = raw.meta?.pagination?.total_pages || 1;
    let found = allItems.find((item) => String(item.id) === String(id));

    if (!found && totalPages > 1) {
        const restPages = await Promise.all(
            Array.from({ length: totalPages - 1 }, (_, idx) => fetchOpenSIDArsip(idx + 2))
        );
        for (const p of restPages) {
            if (p.success && p.data) {
                const pageData = (p.data as { data?: OpenSIDStaticItem[] }).data || [];
                allItems = allItems.concat(pageData);
            }
        }
        found = allItems.find((item) => String(item.id) === String(id));
    }

    if (!found || !found.attributes) {
        return NextResponse.json({ success: false, error: "Data profil tidak ditemukan" }, { status: 404 });
    }

    return NextResponse.json({
        success: true,
        data: {
            id: found.id,
            judul: found.attributes.judul || "Profil Kalurahan Pondokrejo",
            isiHtml: sanitizeHtml(found.attributes.isi || ""),
            updatedAt: found.attributes.tgl_upload || null,
            sourceUrl: found.attributes.url_slug || "https://pondokrejo.sleman-desa.id",
        },
    });
});

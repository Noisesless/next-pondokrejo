import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import {
    fetchHybridPondokrejoPosts,
    transformWpPost,
    upsertLocalWpPosts,
    type WpPost,
    type TransformedPost,
} from "@/lib/wordpress";

export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const action = searchParams.get("action");
        const slug = searchParams.get("slug");
        const perPage = Math.min(200, Math.max(1, parseInt(searchParams.get("per_page") ?? "50", 10) || 50));

        const posts = await fetchHybridPondokrejoPosts(perPage);

        if (action === "detail" && slug) {
            const found = posts.find((p) => p.slug === slug);
            if (!found) {
                return NextResponse.json({ success: false, error: "Berita tidak ditemukan" }, { status: 404 });
            }
            return NextResponse.json({ success: true, data: found });
        }

        return NextResponse.json({
            success: true,
            data: posts,
            total: posts.length,
        });
    } catch {
        return NextResponse.json({ success: false, error: "Gagal memuat berita", data: [] }, { status: 500 });
    }
}

export async function POST(request: NextRequest) {
    try {
        const expectedSecret = process.env.WP_WEBHOOK_SECRET;
        if (!expectedSecret) {
            return NextResponse.json(
                { success: false, error: "WP_WEBHOOK_SECRET belum dikonfigurasi di server" },
                { status: 403 }
            );
        }

        const providedSecret =
            request.headers.get("x-wp-webhook-secret") ||
            request.headers.get("authorization")?.replace(/^Bearer\s+/i, "");

        if (providedSecret !== expectedSecret) {
            return NextResponse.json({ success: false, error: "Token webhook tidak valid" }, { status: 401 });
        }

        const payload = await request.json();
        const rawList = Array.isArray(payload) ? payload : [payload];
        const normalized: TransformedPost[] = rawList.map((item) =>
            item?.title?.rendered ? transformWpPost(item as WpPost) : (item as TransformedPost)
        );

        const totalStored = upsertLocalWpPosts(normalized);
        return NextResponse.json({
            success: true,
            data: { totalStored },
            message: "Sinkronisasi artikel WordPress berhasil disimpan",
        });
    } catch {
        return NextResponse.json({ success: false, error: "Gagal memproses webhook WordPress" }, { status: 500 });
    }
}

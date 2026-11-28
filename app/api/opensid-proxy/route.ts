import { NextRequest, NextResponse } from "next/server";
import { fetchOpenSIDArsip, createApiRouteHandler } from "@/lib/api-helpers";
import { fetchWordPressOnlyPosts } from "@/lib/wordpress";

type OpenSIDProxyArticle = {
    type?: string;
    id?: string;
    attributes?: {
        tgl_upload?: string;
        slug?: string;
        url_slug?: string;
        [key: string]: unknown;
    };
};

type OpenSIDProxyPage = {
    data?: OpenSIDProxyArticle[];
    meta?: {
        pagination?: {
            total_pages?: number;
        };
    };
};

function parseOpenSIDTimestamp(dateStr?: string): number {
    if (!dateStr) return 0;
    const [datePart, timePart] = dateStr.split(" ");
    const [day, month, year] = (datePart || "").split("-");
    const [hour, minute, second] = (timePart || "00:00:00").split(":");
    const ts = new Date(
        Number(year),
        Number(month) - 1,
        Number(day),
        Number(hour || 0),
        Number(minute || 0),
        Number(second || 0)
    ).getTime();
    return Number.isFinite(ts) ? ts : 0;
}

function formatIsoToOpenSIDDate(isoString: string): string {
    const d = new Date(isoString);
    if (Number.isNaN(d.getTime())) return "01-01-2026 00:00:00";
    const day = String(d.getDate()).padStart(2, "0");
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const year = d.getFullYear();
    const hours = String(d.getHours()).padStart(2, "0");
    const minutes = String(d.getMinutes()).padStart(2, "0");
    const seconds = String(d.getSeconds()).padStart(2, "0");
    return `${day}-${month}-${year} ${hours}:${minutes}:${seconds}`;
}

const PROXY_CACHE_TTL_MS = 30 * 1000; // 30 seconds dynamic cache
let cachedProxyPayload: { payload: Record<string, unknown>; expiresAt: number } | null = null;
let inFlightProxyPromise: Promise<Record<string, unknown>> | null = null;

async function fetchAllOpenSIDArticles(): Promise<Record<string, unknown>> {
    const [wpPosts, firstPageResponse] = await Promise.all([
        fetchWordPressOnlyPosts(50),
        fetchOpenSIDArsip(1),
    ]);

    if (!firstPageResponse.success || !firstPageResponse.data) {
        if (wpPosts.length === 0) {
            throw new Error(firstPageResponse.message || "Failed to fetch from OpenSID");
        }
    }

    const rawFirstPage = (firstPageResponse.data || {}) as OpenSIDProxyPage;
    let articles = Array.isArray(rawFirstPage.data) ? [...rawFirstPage.data] : [];

    const totalPages = rawFirstPage.meta?.pagination?.total_pages || 1;
    if (totalPages > 1) {
        const pageResponses = await Promise.all(
            Array.from({ length: totalPages - 1 }, (_, i) => fetchOpenSIDArsip(i + 2))
        );
        for (const pageRes of pageResponses) {
            if (pageRes.success && pageRes.data) {
                const rawPage = pageRes.data as OpenSIDProxyPage;
                if (Array.isArray(rawPage.data)) {
                    articles = articles.concat(rawPage.data);
                }
            }
        }
    }

    const wpAsOpenSid: OpenSIDProxyArticle[] = wpPosts.map((post) => {
        const formattedDate = formatIsoToOpenSIDDate(post.date);
        return {
            type: "artikel",
            id: String(post.id),
            attributes: {
                config_id: "1",
                gambar: post.featuredImage,
                gambar1: null,
                gambar2: null,
                gambar3: null,
                dokumen: null,
                isi: post.content,
                enabled: "1",
                tgl_upload: formattedDate,
                tgl_upload_local: formattedDate,
                judul: post.title,
                url_slug: post.slug,
                slug: post.slug,
                author: {
                    id: String(post.author.id),
                    grup: "Admin",
                    nama: post.author.name,
                    username: "admin",
                },
                category: post.categories[0]
                    ? {
                          id: String(post.categories[0].id),
                          slug: post.categories[0].slug,
                          kategori: post.categories[0].name,
                      }
                    : null,
                hit: post.viewCount || 0,
                comments: [],
            },
        };
    });

    // Filter out static non-news profile pages (tipe === "statis" or null category)
    const dynamicArticles = articles.filter((item) => {
        const attrs = item.attributes;
        if (!attrs) return false;
        if (attrs.tipe === "statis") return false;
        if (!attrs.category) return false;
        return true;
    });

    const merged = [...wpAsOpenSid, ...dynamicArticles].map((item) => {
        if (!item.attributes) return item;
        const attrs = item.attributes;
        let gambar = (attrs.gambar as string | null) || (attrs.gambar1 as string | null) || null;
        if (!gambar && typeof attrs.isi === "string") {
            const imgMatch = attrs.isi.match(/<img[^>]+src=["']([^"']+)["']/i);
            if (imgMatch?.[1]) {
                gambar = imgMatch[1];
            }
        }
        if (gambar && typeof gambar === "string") {
            gambar = gambar
                .replace(/^http:\/\//i, "https://")
                .replace(/^https:\/\/www\.pondokrejo\.sleman-desa\.id/i, "https://pondokrejo.sleman-desa.id");
        }
        return {
            ...item,
            attributes: {
                ...attrs,
                gambar: gambar || "/images/home-desktop.png",
            },
        };
    });
    merged.sort(
        (a, b) => parseOpenSIDTimestamp(b.attributes?.tgl_upload) - parseOpenSIDTimestamp(a.attributes?.tgl_upload)
    );

    return {
        ...(rawFirstPage as Record<string, unknown>),
        data: merged,
    };
}

// Proxy API route to fetch all pages from OpenSID + WordPress Hybrid with dynamic runtime evaluation
export const { GET, OPTIONS } = createApiRouteHandler(async (request: NextRequest) => {
    void request.nextUrl.searchParams.get("_t");
    const forceRefresh = request.nextUrl.searchParams.get("refresh") === "1";
    const now = Date.now();
    if (!forceRefresh && cachedProxyPayload && now < cachedProxyPayload.expiresAt) {
        return NextResponse.json(cachedProxyPayload.payload);
    }

    if (!inFlightProxyPromise) {
        inFlightProxyPromise = fetchAllOpenSIDArticles()
            .then((payload) => {
                cachedProxyPayload = { payload, expiresAt: Date.now() + PROXY_CACHE_TTL_MS };
                return payload;
            })
            .finally(() => {
                inFlightProxyPromise = null;
            });
    }

    try {
        const payload = await inFlightProxyPromise;
        return NextResponse.json(payload);
    } catch (error) {
        const message = error instanceof Error ? error.message : "Unknown error";
        console.error(`OpenSID Proxy: API error`, message);
        return NextResponse.json({ error: "Failed to fetch from OpenSID", details: message }, { status: 502 });
    }
});

import { NextResponse } from "next/server";
import { fetchOpenSIDArsip, createApiRouteHandler } from "@/lib/api-helpers";

type OpenSIDProxyArticle = {
    attributes?: {
        tgl_upload?: string;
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

const PROXY_CACHE_TTL_MS = 10 * 60 * 1000; // 10 minutes
let cachedProxyPayload: { payload: Record<string, unknown>; expiresAt: number } | null = null;
let inFlightProxyPromise: Promise<Record<string, unknown>> | null = null;

async function fetchAllOpenSIDArticles(): Promise<Record<string, unknown>> {
    const firstPageResponse = await fetchOpenSIDArsip(1);

    if (!firstPageResponse.success || !firstPageResponse.data) {
        throw new Error(firstPageResponse.message || "Failed to fetch from OpenSID");
    }

    const rawFirstPage = firstPageResponse.data as OpenSIDProxyPage;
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

    articles.sort(
        (a, b) => parseOpenSIDTimestamp(b.attributes?.tgl_upload) - parseOpenSIDTimestamp(a.attributes?.tgl_upload)
    );

    console.log(`OpenSID Proxy: Successfully fetched ${articles.length} articles across ${totalPages} pages`);
    return {
        ...(rawFirstPage as Record<string, unknown>),
        data: articles,
    };
}

// Proxy API route to fetch all pages from OpenSID with in-memory cache + in-flight deduplication
export const { GET, OPTIONS } = createApiRouteHandler(async () => {
    const now = Date.now();
    if (cachedProxyPayload && now < cachedProxyPayload.expiresAt) {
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

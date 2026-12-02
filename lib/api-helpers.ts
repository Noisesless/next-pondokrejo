import { NextRequest, NextResponse, connection } from "next/server";
import {
    opensidApi,
    externalApi,
    localApi,
    sdgsApi,
    createApiNextResponse,
    createCorsNextResponse,
    withErrorHandling,
    getCorsHeaders,
} from "./api-service";

/**
 * Common query parameter extraction
 */
export function extractQueryParams(request: NextRequest) {
    const { searchParams } = new URL(request.url);
    return {
        page: parseInt(searchParams.get("halaman") || searchParams.get("page") || "1"),
        limit: parseInt(searchParams.get("limit") || "10"),
        search: searchParams.get("search") || undefined,
        category: searchParams.get("kategori") || searchParams.get("category") || undefined,
        year: searchParams.get("year") || undefined,
        locationCode: searchParams.get("location_code") || undefined,
        allParams: Object.fromEntries(searchParams.entries()),
    };
}

/**
 * OpenSID statistik API helper
 */
export async function fetchOpenSIDStatistik(endpoint: string, config?: { cacheTags?: string[]; fallbackData?: unknown }) {
    await connection();
    const response = await opensidApi.get(endpoint, {
        cache: {
            revalidate: 60,
            tags: config?.cacheTags,
        },
    });

    // Return fallback data if request fails
    if (!response.success && config?.fallbackData) {
        console.warn(`OpenSID API failed for ${endpoint}, using fallback data`);
        return {
            ...response,
            success: true,
            data: config.fallbackData,
        };
    }

    return response;
}

/**
 * OpenSID statistik by ID helper (for statistik/{id} endpoints)
 */
export async function fetchOpenSIDStatistikById(
    statistikId: string | number,
    dataType: string,
    config?: { fallbackData?: unknown }
) {
    const endpoint = `/internal_api/statistik/${statistikId}`;
    return fetchOpenSIDStatistik(endpoint, {
        cacheTags: [`opensid-data-${dataType}`],
        fallbackData: config?.fallbackData || [],
    });
}

/**
 * OpenSID arsip/berita API helper
 */
export async function fetchOpenSIDArsip(page?: number) {
    const endpoint = page ? `/internal_api/arsip?page[number]=${page}` : "/internal_api/arsip";
    return opensidApi.get(endpoint, {
        cache: undefined,
    });
}

interface SDGSGoalPayload {
    goals: number;
    title: string;
    image: string;
    score: number;
}

interface SDGSSummaryPayload {
    average: string;
    data: SDGSGoalPayload[];
    total_desa: number;
    source?: string;
}

const PONDOKREJO_SDGS_FALLBACK: SDGSSummaryPayload = {
    average: "61.03",
    total_desa: 1,
    source: "snapshot",
    data: [
        { goals: 1, title: "Desa Tanpa Kemiskinan", image: "skor-sdgs-1.jpg", score: 53.19 },
        { goals: 2, title: "Desa Tanpa Kelaparan", image: "skor-sdgs-2.jpg", score: 39.17 },
        { goals: 3, title: "Desa Sehat dan Sejahtera", image: "skor-sdgs-3.jpg", score: 83.53 },
        { goals: 4, title: "Pendidikan Desa Berkualitas", image: "skor-sdgs-4.jpg", score: 41.39 },
        { goals: 5, title: "Keterlibatan Perempuan Desa", image: "skor-sdgs-5.jpg", score: 42.11 },
        { goals: 6, title: "Desa Layak Air Bersih dan Sanitasi", image: "skor-sdgs-6.jpg", score: 63.47 },
        { goals: 7, title: "Desa Berenergi Bersih dan Terbarukan", image: "skor-sdgs-7.jpg", score: 99.87 },
        { goals: 8, title: "Pertumbuhan Ekonomi Desa Merata", image: "skor-sdgs-8.jpg", score: 49.1 },
        { goals: 9, title: "Infrastruktur dan Inovasi Desa Sesuai Kebutuhan", image: "skor-sdgs-9.jpg", score: 8.26 },
        { goals: 10, title: "Desa Tanpa Kesenjangan", image: "skor-sdgs-10.jpg", score: 38.86 },
        { goals: 11, title: "Kawasan Pemukiman Desa Aman dan Nyaman", image: "skor-sdgs-11.jpg", score: 65.66 },
        { goals: 12, title: "Konsumsi dan Produksi Desa Sadar Lingkungan", image: "skor-sdgs-12.jpg", score: 100 },
        { goals: 13, title: "Desa Tanggap Perubahan Iklim", image: "skor-sdgs-13.jpg", score: 80 },
        { goals: 14, title: "Desa Peduli Lingkungan Laut", image: "skor-sdgs-14.jpg", score: 50 },
        { goals: 15, title: "Desa Peduli Lingkungan Darat", image: "skor-sdgs-15.jpg", score: 66.67 },
        { goals: 16, title: "Desa Damai Berkeadilan", image: "skor-sdgs-16.jpg", score: 75.28 },
        { goals: 17, title: "Kemitraan Untuk Pembangunan Desa", image: "skor-sdgs-17.jpg", score: 81.58 },
        { goals: 18, title: "Kelembagaan Desa Dinamis dan Budaya Desa Adaptif", image: "skor-sdgs-18.jpg", score: 60.41 },
    ],
};

function normalizeSdgsSummary(raw: unknown, source: string): SDGSSummaryPayload | null {
    if (!raw || typeof raw !== "object") return null;
    const obj = raw as Record<string, unknown>;

    // Kemendesa shape: { average, data: [...], total_desa }
    if (Array.isArray(obj.data) && obj.data.length > 0 && "goals" in (obj.data[0] as Record<string, unknown>)) {
        return {
            average: String(obj.average ?? "0"),
            data: obj.data as SDGSGoalPayload[],
            total_desa: Number(obj.total_desa ?? 1),
            source,
        };
    }

    // OpenSID /internal_api/sdgs shape: { data: [{ type: "sdgs", attributes: { average, data: [...], total_desa } }] }
    if (Array.isArray(obj.data) && obj.data.length > 0) {
        const first = obj.data[0] as Record<string, unknown>;
        const attrs = first?.attributes as Record<string, unknown> | undefined;
        if (attrs && Array.isArray(attrs.data) && attrs.data.length > 0) {
            return {
                average: String(attrs.average ?? "0"),
                data: attrs.data as SDGSGoalPayload[],
                total_desa: Number(attrs.total_desa ?? 1),
                source,
            };
        }
    }

    return null;
}

/**
 * SDGS API helper with Kemendesa -> OpenSID -> snapshot fallback so production never renders empty scores.
 */
export async function fetchSDGSData(locationCode = "3404140004") {
    await connection();
    const kemendesaRes = await sdgsApi.get(`/sdgs/searching/score-sdgs?location_code=${locationCode}`, {
        timeout: 6000,
        retries: 1,
        cache: {
            revalidate: 300,
            tags: ["sdgs-data"],
        },
    });

    if (kemendesaRes.success) {
        const normalized = normalizeSdgsSummary(kemendesaRes.data, "kemendesa");
        if (normalized) {
            return { ...kemendesaRes, data: normalized };
        }
    }

    if (locationCode === "3404140004") {
        const opensidRes = await opensidApi.get("/internal_api/sdgs", {
            timeout: 8000,
            retries: 1,
            cache: {
                revalidate: 300,
                tags: ["sdgs-data-opensid"],
            },
        });

        if (opensidRes.success) {
            const normalized = normalizeSdgsSummary(opensidRes.data, "opensid");
            if (normalized) {
                return {
                    success: true,
                    data: normalized,
                    timestamp: new Date().toISOString(),
                };
            }
        }

        return {
            success: true,
            data: PONDOKREJO_SDGS_FALLBACK,
            timestamp: new Date().toISOString(),
        };
    }

    return kemendesaRes;
}

/**
 * SDGS detail API helper with goal and location code
 */
export async function fetchSDGSDetail(goalId: string, locationCode = "3404140004") {
    await connection();
    return sdgsApi.get(`/sdgs/searching/score-sdgs-detail?goal=${goalId}&location_code=${locationCode}`, {
        cache: {
            revalidate: 60 * 60 * 24 * 30, // 30 days
            tags: ["sdgs-data-detail"],
        },
    });
}

/**
 * IDM API helper with year parameter
 */
export async function fetchIDMData(year = "2026") {
    await connection();
    return opensidApi.get(`/internal_api/idm/${year}`, {
        cache: {
            revalidate: 300,
            tags: ["idm-data"],
        },
    });
}

/**
 * Holidays API helper
 */
export async function fetchHolidays(limit = 100) {
    await connection();
    const response = await externalApi.get("https://cdn.silirdev.com/widgets/events.json", {
        cache: {
            revalidate: 300,
            tags: ["opensid-data-hari-libur"],
        },
    });

    if (!response.success || !response.data) {
        return response;
    }

    // Filter and sort holidays
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const upcomingHolidays = (response.data as { tanggal: string }[])
        .filter((holiday: { tanggal: string }) => {
            const holidayDate = new Date(holiday.tanggal);
            holidayDate.setHours(0, 0, 0, 0);
            return holidayDate >= today;
        })
        .sort((a: { tanggal: string }, b: { tanggal: string }) => new Date(a.tanggal).getTime() - new Date(b.tanggal).getTime())
        .slice(0, limit);

    return {
        ...response,
        data: upcomingHolidays,
    };
}

/**
 * Local API helper for internal calls
 */
export async function fetchLocalAPI(endpoint: string, config?: { cacheTags?: string[] }) {
    return localApi.get(endpoint, {
        cache: {
            revalidate: 3600,
            tags: config?.cacheTags,
        },
    });
}

/**
 * OpenSID APBDES (keuangan) API helper
 */
export async function fetchOpenSIDKeuangan(tahun: string) {
    await connection();
    return opensidApi.get(`/internal_api/apbdes?tahun=${tahun}`, {
        cache: {
            revalidate: 60,
            tags: ["opensid-data-keuangan"],
        },
    });
}

/**
 * OpenSID government API helper
 */
export async function fetchOpenSIDPemerintah() {
    await connection();
    return opensidApi.get("/internal_api/pemerintah", {
        cache: {
            revalidate: 60,
            tags: ["opensid-data-pemerintah"],
        },
    });
}

/**
 * OpenSID pembangunan API helper
 */
export async function fetchOpenSIDPembangunan() {
    await connection();
    return opensidApi.get("/internal_api/pembangunan", {
        cache: {
            revalidate: 60,
            tags: ["opensid-data-pembangunan"],
        },
    });
}

/**
 * OpenSID peta API helper
 */
export async function fetchOpenSIDPeta() {
    await connection();
    return opensidApi.get("/internal_api/peta", {
        cache: {
            revalidate: 60,
            tags: ["opensid-data-peta"],
        },
    });
}

/**
 * OpenSID PPID API helper
 */
export async function fetchOpenSIDPPID() {
    await connection();
    return opensidApi.get("/internal_api/informasi-publik", {
        cache: {
            revalidate: 60,
            tags: ["opensid-data-ppid"],
        },
    });
}

/**
 * OpenSID wilayah API helper
 */
export async function fetchOpenSIDWilayah() {
    await connection();
    return opensidApi.get("/internal_api/wilayah/administratif", {
        cache: {
            revalidate: 60,
            tags: ["opensid-data-wilayah"],
        },
    });
}


/**
 * Standard API route handler with CORS support and runtime dynamic execution under cacheComponents
 */
export function createApiRouteHandler(
    handler: (request: NextRequest, context?: unknown) => Promise<NextResponse>,
    options: { enableCORS?: boolean } = {}
) {
    const { enableCORS = true } = options;

    const wrapMethod =
        () =>
        async (request: NextRequest, context: unknown) => {
            await connection();
            return withErrorHandling(async () => {
                const response = await handler(request, context);
                if (enableCORS) {
                    try {
                        const corsHeaders = getCorsHeaders(request);
                        Object.entries(corsHeaders).forEach(([key, value]) => {
                            response.headers.set(key, value);
                        });
                    } catch {}
                }
                return response;
            });
        };

    return {
        GET: wrapMethod(),
        POST: wrapMethod(),
        PUT: wrapMethod(),
        DELETE: wrapMethod(),
        ...(enableCORS && {
            async OPTIONS(request: NextRequest) {
                return createCorsNextResponse(request);
            },
        }),
    };
}

/**
 * Mock data helper for build-time failures
 */
export function createMockDataFallback<T>(mockData: T, errorMessage = "Service unavailable") {
    return {
        success: true,
        data: mockData,
        status: "partial",
        message: errorMessage,
        timestamp: new Date().toISOString(),
    } as const;
}

/**
 * Pagination helper for array data
 */
export function paginateArray<T>(
    data: T[],
    page: number,
    limit: number
): { items: T[]; total: number; totalPages: number; hasMore: boolean } {
    const total = data.length;
    const totalPages = Math.ceil(total / limit);
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    const items = data.slice(startIndex, endIndex);
    const hasMore = page < totalPages;

    return {
        items,
        total,
        totalPages,
        hasMore,
    };
}

/**
 * Search filter helper for array data
 */
export function filterBySearch<T>(data: T[], searchFields: (keyof T)[], searchTerm: string): T[] {
    if (!searchTerm) return data;

    const lowerSearchTerm = searchTerm.toLowerCase();
    return data.filter((item) =>
        searchFields.some((field) => {
            const value = item[field];
            return value && typeof value === "string" && value.toLowerCase().includes(lowerSearchTerm);
        })
    );
}

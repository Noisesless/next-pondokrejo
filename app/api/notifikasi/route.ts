import { NextRequest, NextResponse } from "next/server";
import { createApiRouteHandler } from "@/lib/api-helpers";
import { fetchHybridPondokrejoPosts } from "@/lib/wordpress";

export interface DynamicNotification {
    id: string;
    title: string;
    description: string;
    badge: string;
    variant: "destructive" | "secondary" | "outline" | "default";
    category: "Pengumuman" | "Keuangan" | "Agenda" | "Berita";
    href: string;
    publishedAt: string;
}

const NOTIF_CACHE_TTL_MS = 30 * 1000;
let cachedNotifPayload: { data: DynamicNotification[]; expiresAt: number } | null = null;

function formatPercentId(val?: number): string {
    const num = Number(val || 0);
    return `${new Intl.NumberFormat("id-ID", {
        minimumFractionDigits: 1,
        maximumFractionDigits: 1,
    }).format(num)}%`;
}

function cleanDescription(excerpt: string | undefined, fallback: string): string {
    const cleaned = (excerpt || "").replace(/\.{3,}$/g, "").replace(/\s+/g, " ").trim();
    if (!cleaned || cleaned.length < 4) return fallback;
    return `${cleaned}...`;
}

async function fetchKeuanganDirect(tahun: number): Promise<Record<string, unknown> | null> {
    try {
        const baseUrl = (process.env.OPENSID_API_URL || "https://pondokrejo.sleman-desa.id").replace(/\/+$/, "");
        const res = await fetch(`${baseUrl}/internal_api/apbdes?tahun=${tahun}`, {
            cache: "no-store",
            headers: { Accept: "application/json" },
            signal: AbortSignal.timeout(8000),
        });
        const contentType = res.headers.get("content-type") || "";
        if (!res.ok || !contentType.includes("application/json")) return null;
        const json = (await res.json()) as { data?: Array<{ attributes?: Record<string, unknown> }> };
        return json?.data?.[0]?.attributes || null;
    } catch {
        return null;
    }
}

export const { GET, OPTIONS } = createApiRouteHandler(async (request: NextRequest) => {
    const { searchParams } = request.nextUrl;
    const forceRefresh = searchParams.get("refresh") === "1";
    const categoryFilter = searchParams.get("category");
    const limit = Math.max(1, Math.min(50, parseInt(searchParams.get("limit") || "15", 10) || 15));

    const now = Date.now();
    let notifications: DynamicNotification[] = [];

    if (!forceRefresh && cachedNotifPayload && now < cachedNotifPayload.expiresAt) {
        notifications = cachedNotifPayload.data;
    } else {
        const currentYear = new Date().getFullYear();

        // Fetch hybrid posts first, then keuangan sequentially so OpenSID does not throttle parallel requests
        const hybridPosts = await fetchHybridPondokrejoPosts(80).catch(() => []);
        const keuCurr = await fetchKeuanganDirect(currentYear);
        const activeKeu = keuCurr || (await fetchKeuanganDirect(currentYear - 1));
        const activeKeuYear = keuCurr ? currentYear : currentYear - 1;

        const list: DynamicNotification[] = [];

        // 1. Live Pengumuman terbaru
        const pengumumanPosts = hybridPosts
            .filter((p) =>
                p.categories.some(
                    (c) =>
                        c.name.toLowerCase().includes("pengumuman") ||
                        c.slug.toLowerCase().includes("pengumuman")
                )
            )
            .slice(0, 5);

        for (const post of pengumumanPosts) {
            list.push({
                id: `pengumuman-${post.id}-${post.slug}`,
                title: post.title,
                description: cleanDescription(post.excerpt, "Pengumuman resmi Kalurahan Pondokrejo"),
                badge: "Pengumuman",
                variant: "destructive",
                category: "Pengumuman",
                href: `/berita/${post.slug}`,
                publishedAt: post.date,
            });
        }

        // 2. Live Update APBKal / Keuangan Tahun Berjalan
        if (activeKeu) {
            const pelaksanaan = Object.values(
                (activeKeu.pelaksanaan as Record<string, { judul?: string; persen?: number; realisasi?: number }>) || {}
            );
            const pendapatan = pelaksanaan.find((p) => p.judul === "PENDAPATAN");
            const belanja = pelaksanaan.find((p) => p.judul === "BELANJA");
            const updatedAt =
                typeof activeKeu.updated_at === "string" && activeKeu.updated_at
                    ? new Date(activeKeu.updated_at.replace(" ", "T")).toISOString()
                    : new Date().toISOString();

            list.push({
                id: `apbkal-${activeKeuYear}`,
                title: `Update APBKal ${activeKeuYear}`,
                description: `Realisasi Pendapatan ${formatPercentId(pendapatan?.persen)} | Belanja ${formatPercentId(belanja?.persen)}`,
                badge: "Info",
                variant: "secondary",
                category: "Keuangan",
                href: "/keuangan",
                publishedAt: Number.isNaN(Date.parse(updatedAt)) ? new Date().toISOString() : updatedAt,
            });
        }

        // 3. Live Agenda / Jadwal Kegiatan terbaru
        const agendaPosts = hybridPosts
            .filter((p) =>
                p.categories.some(
                    (c) =>
                        c.name.toLowerCase().includes("agenda") ||
                        c.slug.toLowerCase().includes("agenda")
                )
            )
            .slice(0, 5);

        for (const post of agendaPosts) {
            const displayTitle =
                post.title.trim().toUpperCase() === "AGENDA"
                    ? "Agenda Kegiatan Kalurahan Pondokrejo"
                    : post.title;
            list.push({
                id: `agenda-${post.id}-${post.slug}`,
                title: displayTitle,
                description: cleanDescription(post.excerpt, "Agenda dan jadwal kegiatan masyarakat Kalurahan Pondokrejo"),
                badge: "Agenda",
                variant: "outline",
                category: "Agenda",
                href: `/berita/${post.slug}`,
                publishedAt: post.date,
            });
        }

        // 4. Live Berita Terbaru
        const beritaPosts = hybridPosts
            .filter(
                (p) =>
                    !pengumumanPosts.some((pg) => pg.slug === p.slug) &&
                    !agendaPosts.some((ag) => ag.slug === p.slug)
            )
            .slice(0, 10);

        for (const [idx, post] of beritaPosts.entries()) {
            list.push({
                id: `berita-${post.id}-${post.slug}`,
                title: post.title,
                description: cleanDescription(post.excerpt, "Berita terbaru Kalurahan Pondokrejo"),
                badge: idx === 0 ? "Baru" : "Berita",
                variant: idx === 0 ? "default" : "secondary",
                category: "Berita",
                href: `/berita/${post.slug}`,
                publishedAt: post.date,
            });
        }

        // Sort each list newest first
        list.sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());

        // Prioritize 1 newest item per category for top 4 header highlights (Berita, Pengumuman, Keuangan, Agenda)
        const highlightOrder: DynamicNotification["category"][] = ["Berita", "Pengumuman", "Keuangan", "Agenda"];
        const highlights: DynamicNotification[] = [];
        for (const cat of highlightOrder) {
            const firstMatch = list.find((item) => item.category === cat);
            if (firstMatch) highlights.push(firstMatch);
        }
        const highlightIds = new Set(highlights.map((h) => h.id));
        const remainder = list.filter((item) => !highlightIds.has(item.id));

        notifications = [...highlights, ...remainder];
        cachedNotifPayload = {
            data: notifications,
            expiresAt: Date.now() + NOTIF_CACHE_TTL_MS,
        };
    }

    const filtered =
        categoryFilter && categoryFilter !== "all"
            ? notifications.filter((n) => n.category.toLowerCase() === categoryFilter.toLowerCase())
            : notifications;

    return NextResponse.json({
        success: true,
        data: filtered.slice(0, limit),
        total: filtered.length,
        updatedAt: new Date().toISOString(),
    });
});

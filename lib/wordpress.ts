import fs from "fs";
import path from "path";
import { env } from "process";
import { fetchOpenSIDArsip } from "@/lib/api-helpers";

// WordPress REST API Configuration for Pondokrejo (3-Layer Hybrid: Live WP API -> Local WXR/Webhook JSON -> OpenSID All-Pages)
const RAW_WP_BASE = (env.WP_PROXY_URL || env.WORDPRESS_API_URL || "https://pondokrejosid.slemankab.go.id/home").replace(
    /\/+$/,
    ""
);
const WP_BASE_URL =
    RAW_WP_BASE.endsWith("/home") || RAW_WP_BASE.includes("wp-json") ? RAW_WP_BASE : `${RAW_WP_BASE}/home`;

export const WP_CONFIG = {
    baseUrl: WP_BASE_URL,
    defaultCategorySlug: "berita",
    defaultCategoryId: 2,
    postsPerPage: 20,
    cacheTimeout: 30 * 1000, // 30 seconds dynamic cache
    defaultFallbackImage: "/images/logo.png",
};

const LOCAL_WP_JSON_PATH = path.join(process.cwd(), "data", "wp-posts.json");

const wpCache = new Map<string, { data: unknown; timestamp: number }>();

function getCache<T>(key: string): T | null {
    const cached = wpCache.get(key);
    if (cached && Date.now() - cached.timestamp < WP_CONFIG.cacheTimeout) {
        return cached.data as T;
    }
    return null;
}

function setCache(key: string, data: unknown) {
    if (wpCache.size > 150) {
        const firstKey = wpCache.keys().next().value;
        if (firstKey) wpCache.delete(firstKey);
    }
    wpCache.set(key, { data, timestamp: Date.now() });
}

export interface WpMedia {
    source_url: string;
    alt_text: string;
    media_details?: {
        sizes?: {
            medium?: { source_url: string };
            medium_large?: { source_url: string };
            large?: { source_url: string };
            thumbnail?: { source_url: string };
            full?: { source_url: string };
        };
    };
}

export interface WpPost {
    id: number;
    date: string;
    modified: string;
    slug: string;
    status: string;
    type: string;
    link: string;
    title: { rendered: string };
    content: { rendered: string; protected: boolean };
    excerpt: { rendered: string; protected: boolean };
    author: number;
    featured_media: number;
    categories: number[];
    tags: number[];
    _embedded?: {
        "wp:featuredmedia"?: WpMedia[];
        author?: Array<{
            id: number;
            name: string;
            slug: string;
            avatar_urls?: { "24": string; "48": string; "96": string };
        }>;
        "wp:term"?: Array<Array<{ id: number; name: string; slug: string }>>;
    };
}

export interface TransformedPost {
    id: number;
    title: string;
    content: string;
    excerpt: string;
    slug: string;
    date: string;
    modified: string;
    link: string;
    status: string;
    author: {
        id: number;
        name: string;
        avatar?: string;
    };
    featuredImage: string | null;
    featuredImageAlt: string;
    categories: Array<{ id: number; name: string; slug: string }>;
    tags: Array<{ id: number; name: string; slug: string }>;
    readingTime: number;
    viewCount: number;
    source: "wp-live" | "wp-local" | "opensid";
}

function decodeHtmlEntities(text: string): string {
    if (!text) return "";
    const entityMap: Record<string, string> = {
        "&nbsp;": " ",
        "&amp;": "&",
        "&lt;": "<",
        "&gt;": ">",
        "&quot;": '"',
        "&apos;": "'",
        "&#039;": "'",
        "&hellip;": "…",
        "&#8230;": "…",
        "&mdash;": "—",
        "&#8212;": "—",
        "&ndash;": "–",
        "&#8211;": "–",
        "&lsquo;": "‘",
        "&#8216;": "‘",
        "&rsquo;": "’",
        "&#8217;": "’",
        "&ldquo;": "“",
        "&#8220;": "“",
        "&rdquo;": "”",
        "&#8221;": "”",
    };
    return text.replace(/&[a-zA-Z0-9#]+;/g, (ent) => entityMap[ent] || ent);
}

function stripHtml(html: string): string {
    if (!html) return "";
    return decodeHtmlEntities(html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim());
}

function calculateReadingTime(content: string): number {
    const words = stripHtml(content).split(/\s+/).filter(Boolean).length;
    return Math.max(1, Math.ceil(words / 220));
}

function extractFirstImageFromHtml(html: string): string | null {
    if (!html) return null;
    const match = html.match(/<img[^>]+src=["']([^"']+)["']/i);
    if (!match?.[1]) return null;
    const raw = match[1];
    if (raw.startsWith("/wp-content/")) {
        return `https://pondokrejosid.slemankab.go.id${raw}`;
    }
    return raw.replace(/^http:\/\//i, "https://");
}

export function transformWpPost(post: WpPost): TransformedPost {
    const featuredMedia = post._embedded?.["wp:featuredmedia"]?.[0];
    const author = post._embedded?.author?.[0];
    const terms = post._embedded?.["wp:term"];
    const categories = (terms?.[0] ?? [])
        .filter((cat) => cat.slug !== "uncategorized")
        .map((cat) => ({
            id: cat.id,
            name: decodeHtmlEntities(cat.name),
            slug: cat.slug,
        }));
    const tags = (terms?.[1] ?? []).map((tag) => ({
        id: tag.id,
        name: decodeHtmlEntities(tag.name),
        slug: tag.slug,
    }));

    let featuredImage: string | null = null;
    let featuredImageAlt = "";

    if (featuredMedia) {
        featuredImage =
            featuredMedia.media_details?.sizes?.large?.source_url ??
            featuredMedia.media_details?.sizes?.medium_large?.source_url ??
            featuredMedia.media_details?.sizes?.full?.source_url ??
            featuredMedia.media_details?.sizes?.medium?.source_url ??
            featuredMedia.source_url ??
            null;
        featuredImageAlt = featuredMedia.alt_text ?? "";
    }

    if (!featuredImage) {
        featuredImage = extractFirstImageFromHtml(post.content?.rendered || "");
    }

    if (featuredImage && featuredImage.startsWith("http://")) {
        featuredImage = featuredImage.replace("http://", "https://");
    }

    const title = stripHtml(post.title?.rendered || "Berita Pondokrejo");
    const rawContent = (post.content?.rendered || "").replace(
        /http:\/\/pondokrejosid\.slemankab\.go\.id/g,
        "https://pondokrejosid.slemankab.go.id"
    );
    const plainExcerpt = stripHtml(post.excerpt?.rendered || rawContent);
    const excerpt = plainExcerpt.length > 200 ? `${plainExcerpt.substring(0, 200).trim()}...` : plainExcerpt;

    return {
        id: post.id,
        title,
        content: rawContent,
        excerpt,
        slug: post.slug,
        date: new Date(post.date || Date.now()).toISOString(),
        modified: new Date(post.modified || post.date || Date.now()).toISOString(),
        link: `/berita/${post.slug}`,
        status: post.status || "publish",
        author: {
            id: author?.id ?? post.author ?? 1,
            name: author?.name ?? "Admin Kalurahan",
            avatar: author?.avatar_urls?.["48"] || "/images/default-avatar.png",
        },
        featuredImage,
        featuredImageAlt: featuredImageAlt || title,
        categories: categories.length > 0 ? categories : [{ id: 2, name: "Berita", slug: "berita" }],
        tags,
        readingTime: calculateReadingTime(rawContent),
        viewCount: 0,
        source: "wp-live",
    };
}

function buildWpRestUrl(endpoint: string): URL {
    const cleanEndpoint = endpoint.startsWith("/") ? endpoint : `/${endpoint}`;
    if (WP_CONFIG.baseUrl.includes("wp-json")) {
        return new URL(WP_CONFIG.baseUrl);
    }
    return new URL(`${WP_CONFIG.baseUrl}/wp-json/wp/v2${cleanEndpoint}`);
}

// Layer 1 + Layer 2 (WordPress Live REST API -> Local data/wp-posts.json)
export async function fetchWordPressOnlyPosts(perPage = 50): Promise<TransformedPost[]> {
    const mtime = fs.existsSync(LOCAL_WP_JSON_PATH) ? fs.statSync(LOCAL_WP_JSON_PATH).mtimeMs : 0;
    const cacheKey = `wp-only-posts-${mtime}-${perPage}`;
    const cached = getCache<TransformedPost[]>(cacheKey);
    if (cached) return cached;

    let livePosts: TransformedPost[] = [];

    // Layer 1: Live WP REST API via standard fetch()
    try {
        const url = buildWpRestUrl("/posts");
        url.searchParams.set("per_page", String(Math.min(perPage, 100)));
        url.searchParams.set("page", "1");
        url.searchParams.set("_embed", "1");

        const response = await fetch(url.toString(), {
            cache: "no-store",
            headers: { Accept: "application/json" },
            signal: AbortSignal.timeout(5000),
        });

        const contentType = response.headers.get("content-type") || "";
        if (response.ok && contentType.includes("application/json")) {
            const posts: WpPost[] = await response.json();
            if (Array.isArray(posts) && posts.length > 0) {
                livePosts = posts.map(transformWpPost);
                try {
                    upsertLocalWpPosts(livePosts);
                } catch {
                    // Ignore write errors on read-only filesystems
                }
            }
        }
    } catch {
        // Proceed to Layer 2
    }

    // Layer 2: Local data/wp-posts.json (merged with any live posts)
    let localPosts: TransformedPost[] = [];
    try {
        if (fs.existsSync(LOCAL_WP_JSON_PATH)) {
            const raw = fs.readFileSync(LOCAL_WP_JSON_PATH, "utf8");
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed) && parsed.length > 0) {
                localPosts = parsed
                    .filter((item) => item && item.title && item.slug)
                    .map((item, idx) => ({
                        id: Number(item.id) || idx + 10000,
                        title: stripHtml(String(item.title)),
                        content: String(item.content || ""),
                        excerpt: stripHtml(String(item.excerpt || item.content || "")).substring(0, 200) + "...",
                        slug: String(item.slug),
                        date: new Date(item.date || Date.now()).toISOString(),
                        modified: new Date(item.modified || item.date || Date.now()).toISOString(),
                        link: `/berita/${item.slug}`,
                        status: "publish",
                        author: {
                            id: Number(item.author?.id) || 1,
                            name: String(item.author?.name || "Admin Kalurahan"),
                            avatar: "/images/default-avatar.png",
                        },
                        featuredImage: item.featuredImage
                            ? String(item.featuredImage).replace(/^http:\/\//i, "https://")
                            : extractFirstImageFromHtml(String(item.content || "")),
                        featuredImageAlt: stripHtml(String(item.title)),
                        categories:
                            Array.isArray(item.categories) && item.categories.length > 0
                                ? item.categories
                                : [{ id: 2, name: "Berita", slug: "berita" }],
                        tags: Array.isArray(item.tags) ? item.tags : [],
                        readingTime: Number(item.readingTime) || calculateReadingTime(String(item.content || "")),
                        viewCount: Number(item.viewCount) || 0,
                        source: "wp-local" as const,
                    }));
            }
        }
    } catch {
        localPosts = [];
    }

    const bySlug = new Map<string, TransformedPost>();
    for (const p of [...livePosts, ...localPosts]) {
        if (p.slug && !bySlug.has(p.slug)) {
            bySlug.set(p.slug, p);
        }
    }
    const merged = Array.from(bySlug.values()).sort(
        (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
    );
    if (merged.length > 0) {
        setCache(cacheKey, merged);
    }
    return merged;
}

// Layer 3: Fetch all OpenSID pages and transform
export async function fetchAllOpenSidTransformedPosts(): Promise<TransformedPost[]> {
    const cacheKey = "opensid-all-transformed";
    const cached = getCache<TransformedPost[]>(cacheKey);
    if (cached) return cached;

    try {
        const firstPageResponse = await fetchOpenSIDArsip(1);
        if (!firstPageResponse.success || !firstPageResponse.data) return [];

        const rawFirst = firstPageResponse.data as {
            data?: Array<{
                id: string;
                attributes: {
                    judul: string;
                    slug?: string;
                    url_slug?: string;
                    isi: string;
                    gambar: string | null;
                    author?: { nama: string };
                    category?: { id: string; kategori: string; slug: string };
                    tgl_upload: string;
                    hit?: number;
                };
            }>;
            meta?: { pagination?: { total_pages?: number } };
        };

        let articles = Array.isArray(rawFirst.data) ? [...rawFirst.data] : [];
        const totalPages = rawFirst.meta?.pagination?.total_pages || 1;
        if (totalPages > 1) {
            const pageResponses = await Promise.all(
                Array.from({ length: totalPages - 1 }, (_, i) => fetchOpenSIDArsip(i + 2))
            );
            for (const pageRes of pageResponses) {
                if (pageRes.success && pageRes.data) {
                    const rawPage = pageRes.data as { data?: typeof articles };
                    if (Array.isArray(rawPage.data)) {
                        articles = articles.concat(rawPage.data);
                    }
                }
            }
        }

        const siteBaseUrl = "https://pondokrejo.sleman-desa.id";
        const toAbsoluteImageUrl = (imageUrl: string | null | undefined, htmlContent?: string): string => {
            let raw = imageUrl;
            if (!raw && htmlContent) {
                const imgMatch = htmlContent.match(/<img[^>]+src=["']([^"']+)["']/i);
                if (imgMatch?.[1]) {
                    raw = imgMatch[1];
                }
            }
            if (!raw) return "/images/home-desktop.png";
            if (raw.startsWith("/images/") || raw.startsWith("/favicon") || raw.startsWith("/uploads/")) {
                return raw;
            }
            if (!raw.includes("/")) {
                return `${siteBaseUrl}/desa/upload/artikel/sedang_${raw}`;
            }
            if (raw.startsWith("/") && !raw.startsWith("//")) {
                return `${siteBaseUrl}${raw}`.replace(/^http:\/\//i, "https://");
            }
            return raw
                .replace(/^http:\/\//i, "https://")
                .replace(/^https:\/\/www\.pondokrejo\.sleman-desa\.id/i, siteBaseUrl);
        };

        const parseOpenSidDate = (dateStr: string): string => {
            const [datePart, timePart] = (dateStr || "").split(" ");
            const [day, month, year] = (datePart || "").split("-");
            const [hour, minute, second] = (timePart || "00:00:00").split(":");
            const d = new Date(
                parseInt(year, 10),
                parseInt(month, 10) - 1,
                parseInt(day, 10),
                parseInt(hour || "0", 10),
                parseInt(minute || "0", 10),
                parseInt(second || "0", 10)
            );
            return Number.isNaN(d.getTime()) ? new Date().toISOString() : d.toISOString();
        };

        const dynamicArticles = articles.filter((article) => {
            const attrs = article.attributes as { tipe?: string; category?: unknown };
            if (!attrs) return false;
            if (attrs.tipe === "statis") return false;
            if (!attrs.category) return false;
            return true;
        });

        const transformed: TransformedPost[] = dynamicArticles.map((article) => {
            const attrs = article.attributes;
            const derivedSlug =
                attrs.slug || (attrs.url_slug ? attrs.url_slug.split("/").pop() || attrs.url_slug : article.id);
            const isoDate = parseOpenSidDate(attrs.tgl_upload);

            return {
                id: parseInt(article.id, 10) || 0,
                title: stripHtml(attrs.judul),
                content: attrs.isi || "",
                excerpt: `${stripHtml(attrs.isi || "").substring(0, 200)}...`,
                slug: derivedSlug,
                date: isoDate,
                modified: isoDate,
                link: `/berita/${derivedSlug}`,
                status: "publish",
                author: {
                    id: 1,
                    name: attrs.author?.nama ?? "Admin Kalurahan",
                    avatar: "/images/default-avatar.png",
                },
                featuredImage: toAbsoluteImageUrl(attrs.gambar, attrs.isi),
                featuredImageAlt: stripHtml(attrs.judul),
                categories: attrs.category
                    ? [
                          {
                              id: parseInt(attrs.category.id, 10) || 1,
                              name: attrs.category.kategori ?? "Berita",
                              slug: attrs.category.slug ?? "berita",
                          },
                      ]
                    : [{ id: 1, name: "Berita", slug: "berita" }],
                tags: [],
                readingTime: calculateReadingTime(attrs.isi || ""),
                viewCount: attrs.hit || 0,
                source: "opensid",
            };
        });

        transformed.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
        setCache(cacheKey, transformed);
        return transformed;
    } catch {
        return [];
    }
}

// Unified 3-Layer Hybrid News Fetcher (Live WP -> Local WP JSON -> All-Pages OpenSID)
export async function fetchHybridPondokrejoPosts(limit = 50): Promise<TransformedPost[]> {
    const [wpPosts, openSidPosts] = await Promise.all([
        fetchWordPressOnlyPosts(limit),
        fetchAllOpenSidTransformedPosts(),
    ]);

    const seenSlugs = new Set<string>();
    const combined: TransformedPost[] = [];

    for (const post of [...wpPosts, ...openSidPosts]) {
        if (!post.slug || seenSlugs.has(post.slug)) continue;
        seenSlugs.add(post.slug);
        combined.push(post);
    }

    combined.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    return combined.slice(0, limit);
}

// Upsert pushed post(s) from WP Admin Webhook into data/wp-posts.json
export function upsertLocalWpPosts(incoming: TransformedPost | TransformedPost[]): number {
    const list = Array.isArray(incoming) ? incoming : [incoming];
    let current: TransformedPost[] = [];
    if (fs.existsSync(LOCAL_WP_JSON_PATH)) {
        try {
            const parsed = JSON.parse(fs.readFileSync(LOCAL_WP_JSON_PATH, "utf8"));
            if (Array.isArray(parsed)) current = parsed;
        } catch {
            current = [];
        }
    }

    const bySlug = new Map<string, TransformedPost>();
    current.forEach((p) => {
        if (p?.slug) bySlug.set(p.slug, p);
    });
    list.forEach((p) => {
        if (p?.slug && p?.title) {
            bySlug.set(p.slug, { ...p, source: "wp-local" });
        }
    });

    const merged = Array.from(bySlug.values()).sort(
        (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
    );

    fs.mkdirSync(path.dirname(LOCAL_WP_JSON_PATH), { recursive: true });
    fs.writeFileSync(LOCAL_WP_JSON_PATH, JSON.stringify(merged, null, 2), "utf8");
    wpCache.clear();
    return merged.length;
}

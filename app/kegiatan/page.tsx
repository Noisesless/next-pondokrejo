"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
    Calendar,
    Eye,
    Search,
    ChevronRight,
    RefreshCw,
    User,
    MapPin,
} from "lucide-react";

import ImageFallback from "@/components/ui/custom/ImageFallback";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

interface KegiatanArticle {
    id: string;
    slug: string;
    title: string;
    excerpt: string;
    featuredImage: string;
    category: string;
    author: string;
    publishedAt: string;
    viewCount: number;
}

function parseOpenSidDate(dateStr?: string): string {
    if (!dateStr) return new Date().toISOString();
    const [datePart, timePart] = dateStr.split(" ");
    const [day, month, year] = (datePart || "").split("-");
    const [hour, minute, second] = (timePart || "00:00:00").split(":");
    const d = new Date(
        Number(year),
        Number(month) - 1,
        Number(day),
        Number(hour || 0),
        Number(minute || 0),
        Number(second || 0)
    );
    return Number.isNaN(d.getTime()) ? new Date().toISOString() : d.toISOString();
}

function stripHtml(html?: string): string {
    if (!html) return "";
    return html
        .replace(/<[^>]*>/g, " ")
        .replace(/&nbsp;/gi, " ")
        .replace(/&ndash;/gi, "–")
        .replace(/&mdash;/gi, "-")
        .replace(/&amp;/gi, "&")
        .replace(/\s+/g, " ")
        .trim();
}

function formatDateId(dateStr: string): string {
    const d = new Date(dateStr);
    if (Number.isNaN(d.getTime())) return "-";
    return d.toLocaleDateString("id-ID", {
        day: "numeric",
        month: "long",
        year: "numeric",
        timeZone: "Asia/Jakarta",
    });
}

export default function KegiatanPage() {
    const [items, setItems] = useState<KegiatanArticle[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshKey, setRefreshKey] = useState(0);
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedCategory, setSelectedCategory] = useState("all");

    useEffect(() => {
        let active = true;
        fetch(`/api/opensid-proxy?_t=${Date.now()}`, {
            cache: "no-store",
        })
            .then((res) => (res.ok ? res.json() : null))
            .then((json) => {
                if (!active || !json) return;
                const rawList = Array.isArray(json?.data) ? json.data : [];
                const mapped: KegiatanArticle[] = rawList
                    .filter((item: { attributes?: { category?: { kategori?: string } } }) => {
                        const cat = item?.attributes?.category?.kategori?.toLowerCase() || "";
                        return (
                            cat.includes("agenda") ||
                            cat.includes("berita") ||
                            cat.includes("pkk") ||
                            cat.includes("desa cantik")
                        );
                    })
                    .map(
                        (item: {
                            id: string;
                            attributes: {
                                judul?: string;
                                slug?: string;
                                url_slug?: string;
                                isi?: string;
                                gambar?: string;
                                tgl_upload?: string;
                                hit?: number;
                                author?: { nama?: string };
                                category?: { kategori?: string };
                            };
                        }) => {
                            const attrs = item.attributes || {};
                            const slug =
                                attrs.slug ||
                                (attrs.url_slug ? attrs.url_slug.split("/").pop() || attrs.url_slug : item.id);
                            const plain = stripHtml(attrs.isi);
                            let img = attrs.gambar || "/images/home-desktop.png";
                            if (
                                img &&
                                !img.startsWith("http") &&
                                !img.startsWith("/images/") &&
                                !img.startsWith("/uploads/")
                            ) {
                                img = img.includes("/")
                                    ? `https://pondokrejo.sleman-desa.id${img.startsWith("/") ? "" : "/"}${img}`
                                    : `https://pondokrejo.sleman-desa.id/desa/upload/artikel/sedang_${img}`;
                            }
                            return {
                                id: String(item.id),
                                slug,
                                title: stripHtml(attrs.judul || "Kegiatan Kalurahan"),
                                excerpt: plain
                                    ? `${plain.substring(0, 180)}...`
                                    : "Agenda dan kegiatan masyarakat Kalurahan Pondokrejo.",
                                featuredImage: img,
                                category: attrs.category?.kategori || "Agenda",
                                author: attrs.author?.nama || "Admin Kalurahan",
                                publishedAt: parseOpenSidDate(attrs.tgl_upload),
                                viewCount: Number(attrs.hit) || 0,
                            };
                        }
                    );
                setItems(mapped);
            })
            .catch((err) => {
                console.error("Failed to fetch kegiatan:", err);
            })
            .finally(() => {
                if (active) setLoading(false);
            });
        return () => {
            active = false;
        };
    }, [refreshKey]);

    const handleRefresh = () => {
        setLoading(true);
        setRefreshKey((k) => k + 1);
    };

    const categories = useMemo(() => {
        const set = new Set<string>();
        items.forEach((it) => {
            if (it.category) set.add(it.category);
        });
        return Array.from(set);
    }, [items]);

    const filteredItems = useMemo(() => {
        return items.filter((item) => {
            if (selectedCategory !== "all" && item.category !== selectedCategory) {
                return false;
            }
            if (searchQuery.trim()) {
                const q = searchQuery.toLowerCase();
                return (
                    item.title.toLowerCase().includes(q) ||
                    item.excerpt.toLowerCase().includes(q) ||
                    item.category.toLowerCase().includes(q)
                );
            }
            return true;
        });
    }, [items, selectedCategory, searchQuery]);

    return (
        <div className="min-h-screen bg-background py-8">
            <div className="container mx-auto px-4 space-y-8">
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-border pb-6">
                    <div className="space-y-2">
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-semibold">
                            <Calendar className="h-3.5 w-3.5" />
                            <span>Agenda & Kegiatan Kalurahan Pondokrejo</span>
                        </div>
                        <h1 className="text-3xl md:text-4xl font-bold text-foreground">Agenda & Kegiatan Kalurahan</h1>
                    </div>

                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full md:w-auto">
                        <div className="relative flex-1 sm:w-72">
                            <Search className="h-4 w-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
                            <Input
                                type="search"
                                placeholder="Cari kegiatan..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="pl-9 bg-card"
                            />
                        </div>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={handleRefresh}
                            disabled={loading}
                            className="gap-2 h-10"
                        >
                            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
                            <span>Segarkan</span>
                        </Button>
                    </div>
                </div>

                {/* Category Filter Pills */}
                {categories.length > 1 && (
                    <div className="flex flex-wrap items-center gap-2">
                        <Button
                            variant={selectedCategory === "all" ? "default" : "outline"}
                            size="sm"
                            onClick={() => setSelectedCategory("all")}
                        >
                            Semua ({items.length})
                        </Button>
                        {categories.map((cat) => (
                            <Button
                                key={cat}
                                variant={selectedCategory === cat ? "default" : "outline"}
                                size="sm"
                                onClick={() => setSelectedCategory(cat)}
                            >
                                {cat} ({items.filter((i) => i.category === cat).length})
                            </Button>
                        ))}
                    </div>
                )}

                {/* Grid */}
                {loading ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {Array.from({ length: 6 }).map((_, idx) => (
                            <Card key={idx} className="overflow-hidden py-0">
                                <div className="aspect-video bg-muted animate-pulse" />
                                <CardContent className="p-5 space-y-3">
                                    <div className="h-5 bg-muted animate-pulse rounded w-1/3" />
                                    <div className="h-6 bg-muted animate-pulse rounded w-full" />
                                    <div className="h-16 bg-muted animate-pulse rounded w-full" />
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                ) : filteredItems.length === 0 ? (
                    <Card className="p-12 text-center">
                        <div className="max-w-md mx-auto space-y-3">
                            <Calendar className="h-10 w-10 text-muted-foreground mx-auto" />
                            <h3 className="text-lg font-semibold text-foreground">Belum ada kegiatan</h3>
                            <p className="text-sm text-muted-foreground">
                                Tidak ditemukan agenda kegiatan yang sesuai dengan filter pencarian.
                            </p>
                        </div>
                    </Card>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {filteredItems.map((item) => (
                            <Card
                                key={`${item.id}-${item.slug}`}
                                className="overflow-hidden flex flex-col justify-between py-0 gap-0 border-border hover:border-primary/50 transition-colors"
                            >
                                <div>
                                    <Link href={`/berita/${item.slug}`} className="block">
                                        <div className="aspect-video relative bg-muted overflow-hidden">
                                            <ImageFallback
                                                src={item.featuredImage}
                                                alt={item.title}
                                                fill
                                                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                                                className="object-cover w-full h-full hover:scale-105 transition-transform duration-300"
                                            />
                                            <div className="absolute top-3 left-3">
                                                <Badge variant="default" className="text-xs">
                                                    {item.category}
                                                </Badge>
                                            </div>
                                        </div>
                                    </Link>

                                    <CardContent className="p-5 space-y-3">
                                        <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                                            <span className="inline-flex items-center gap-1">
                                                <Calendar className="h-3.5 w-3.5" />
                                                {formatDateId(item.publishedAt)}
                                            </span>
                                            <span className="inline-flex items-center gap-1">
                                                <MapPin className="h-3.5 w-3.5" />
                                                Pondokrejo
                                            </span>
                                            <span className="inline-flex items-center gap-1">
                                                <User className="h-3.5 w-3.5" />
                                                {item.author}
                                            </span>
                                            <span className="inline-flex items-center gap-1">
                                                <Eye className="h-3.5 w-3.5" />
                                                {item.viewCount}
                                            </span>
                                        </div>

                                        <h2 className="text-lg font-bold text-foreground line-clamp-2 leading-snug">
                                            <Link
                                                href={`/berita/${item.slug}`}
                                                className="hover:text-primary transition-colors"
                                            >
                                                {item.title}
                                            </Link>
                                        </h2>

                                        <p className="text-sm text-muted-foreground line-clamp-3">{item.excerpt}</p>
                                    </CardContent>
                                </div>

                                <div className="px-5 pb-5 pt-2">
                                    <Link
                                        href={`/berita/${item.slug}`}
                                        className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:text-primary/80 transition-colors"
                                    >
                                        <span>Baca Selengkapnya</span>
                                        <ChevronRight className="h-4 w-4" />
                                    </Link>
                                </div>
                            </Card>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

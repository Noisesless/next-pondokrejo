"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
    Megaphone,
    Calendar,
    Eye,
    Search,
    ChevronRight,
    RefreshCw,
    User,
    Tag,
} from "lucide-react";

import ImageFallback from "@/components/ui/custom/ImageFallback";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

interface PengumumanItem {
    id: number;
    slug: string;
    judul: string;
    konten: string;
    gambar: string | null;
    prioritas: "PENTING" | "TINGGI" | "NORMAL" | "RENDAH";
    kategori: string;
    publishedAt: string | null;
    penulis: string;
    views: number;
    link: string;
}

function formatDateId(dateStr: string | null): string {
    if (!dateStr) return "-";
    const d = new Date(dateStr);
    if (Number.isNaN(d.getTime())) return "-";
    return d.toLocaleDateString("id-ID", {
        day: "numeric",
        month: "long",
        year: "numeric",
        timeZone: "Asia/Jakarta",
    });
}

export default function PengumumanPage() {
    const [items, setItems] = useState<PengumumanItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshKey, setRefreshKey] = useState(0);
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedCategory, setSelectedCategory] = useState("all");

    useEffect(() => {
        let active = true;
        fetch(`/api/pengumuman?limit=50&_t=${Date.now()}`, {
            cache: "no-store",
        })
            .then((res) => (res.ok ? res.json() : null))
            .then((json) => {
                if (active && Array.isArray(json?.data)) {
                    setItems(json.data);
                }
            })
            .catch((err) => {
                console.error("Failed to fetch pengumuman:", err);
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
            if (it.kategori) set.add(it.kategori);
        });
        return Array.from(set);
    }, [items]);

    const filteredItems = useMemo(() => {
        return items.filter((item) => {
            if (selectedCategory !== "all" && item.kategori !== selectedCategory) {
                return false;
            }
            if (searchQuery.trim()) {
                const q = searchQuery.toLowerCase();
                return (
                    item.judul.toLowerCase().includes(q) ||
                    item.konten.toLowerCase().includes(q) ||
                    item.kategori.toLowerCase().includes(q)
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
                            <Megaphone className="h-3.5 w-3.5" />
                            <span>Informasi Publik Kalurahan Pondokrejo</span>
                        </div>
                        <h1 className="text-3xl md:text-4xl font-bold text-foreground">Pengumuman Kalurahan</h1>
                    </div>

                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full md:w-auto">
                        <div className="relative flex-1 sm:w-72">
                            <Search className="h-4 w-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
                            <Input
                                type="search"
                                placeholder="Cari pengumuman..."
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
                                {cat} ({items.filter((i) => i.kategori === cat).length})
                            </Button>
                        ))}
                    </div>
                )}

                {/* Content Grid */}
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
                            <Megaphone className="h-10 w-10 text-muted-foreground mx-auto" />
                            <h3 className="text-lg font-semibold text-foreground">Belum ada pengumuman</h3>
                            <p className="text-sm text-muted-foreground">
                                Tidak ditemukan pengumuman yang sesuai dengan pencarian Anda.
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
                                    <Link href={item.link || `/berita/${item.slug}`} className="block">
                                        <div className="aspect-video relative bg-muted overflow-hidden">
                                            <ImageFallback
                                                src={item.gambar || "/images/home-desktop.png"}
                                                alt={item.judul}
                                                fill
                                                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                                                className="object-cover w-full h-full hover:scale-105 transition-transform duration-300"
                                            />
                                            <div className="absolute top-3 left-3 flex items-center gap-2">
                                                <Badge
                                                    variant={
                                                        item.prioritas === "PENTING"
                                                            ? "destructive"
                                                            : item.prioritas === "TINGGI"
                                                              ? "default"
                                                              : "secondary"
                                                    }
                                                    className="text-xs"
                                                >
                                                    {item.prioritas}
                                                </Badge>
                                                <Badge variant="outline" className="bg-background/90 text-xs">
                                                    <Tag className="h-3 w-3 mr-1" />
                                                    {item.kategori}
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
                                                <User className="h-3.5 w-3.5" />
                                                {item.penulis}
                                            </span>
                                            <span className="inline-flex items-center gap-1">
                                                <Eye className="h-3.5 w-3.5" />
                                                {item.views}
                                            </span>
                                        </div>

                                        <h2 className="text-lg font-bold text-foreground line-clamp-2 leading-snug">
                                            <Link
                                                href={item.link || `/berita/${item.slug}`}
                                                className="hover:text-primary transition-colors"
                                            >
                                                {item.judul}
                                            </Link>
                                        </h2>

                                        <p className="text-sm text-muted-foreground line-clamp-3">{item.konten}</p>
                                    </CardContent>
                                </div>

                                <div className="px-5 pb-5 pt-2">
                                    <Link
                                        href={item.link || `/berita/${item.slug}`}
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

"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Bell, Calendar, CheckCheck, ChevronRight, RefreshCw, Search } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useSeenNotifications } from "@/lib/notification-storage";

interface NotificationItem {
    id: string;
    title: string;
    description: string;
    badge: string;
    variant: "destructive" | "secondary" | "outline" | "default";
    category: "Pengumuman" | "Keuangan" | "Agenda" | "Berita";
    href: string;
    publishedAt: string;
}

function formatDateTimeId(dateStr: string): string {
    const d = new Date(dateStr);
    if (Number.isNaN(d.getTime())) return "-";
    return d.toLocaleDateString("id-ID", {
        day: "numeric",
        month: "long",
        year: "numeric",
        timeZone: "Asia/Jakarta",
    });
}

export default function NotifikasiPage() {
    const [items, setItems] = useState<NotificationItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshKey, setRefreshKey] = useState(0);
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedCategory, setSelectedCategory] = useState("all");
    const [seenIds, markAsSeen] = useSeenNotifications();

    useEffect(() => {
        let active = true;
        fetch(`/api/notifikasi?limit=30&refresh=1&_t=${Date.now()}`, { cache: "no-store" })
            .then((res) => (res.ok ? res.json() : null))
            .then((json) => {
                if (active && Array.isArray(json?.data)) {
                    setItems(json.data);
                }
            })
            .catch((err) => {
                console.error("Failed to fetch notifikasi:", err);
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
                    item.description.toLowerCase().includes(q) ||
                    item.category.toLowerCase().includes(q)
                );
            }
            return true;
        });
    }, [items, selectedCategory, searchQuery]);

    const unreadCount = useMemo(
        () => items.filter((it) => !seenIds.includes(it.id)).length,
        [items, seenIds]
    );

    return (
        <div className="min-h-screen bg-background py-8">
            <div className="container mx-auto px-4 max-w-4xl space-y-6">
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-border pb-6">
                    <div className="space-y-2">
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-semibold">
                            <Bell className="h-3.5 w-3.5" />
                            <span>Pusat Informasi Kalurahan Pondokrejo</span>
                        </div>
                        <h1 className="text-3xl font-bold text-foreground">Notifikasi Portal</h1>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <div className="relative flex-1 sm:w-64">
                            <Search className="h-4 w-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
                            <Input
                                type="search"
                                placeholder="Cari notifikasi..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="pl-9 bg-card"
                            />
                        </div>
                        {unreadCount > 0 && (
                            <Button
                                variant="secondary"
                                size="sm"
                                onClick={() => markAsSeen(items.map((it) => it.id))}
                                className="gap-2 h-10"
                            >
                                <CheckCheck className="h-4 w-4" />
                                <span>Tandai Dibaca ({unreadCount})</span>
                            </Button>
                        )}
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

                {/* Category Filters */}
                {categories.length > 0 && (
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

                {/* Notifications List */}
                {loading ? (
                    <div className="space-y-3">
                        {Array.from({ length: 5 }).map((_, idx) => (
                            <Card key={idx}>
                                <CardContent className="p-4 space-y-2">
                                    <div className="h-4 bg-muted animate-pulse rounded w-1/4" />
                                    <div className="h-5 bg-muted animate-pulse rounded w-3/4" />
                                    <div className="h-4 bg-muted animate-pulse rounded w-full" />
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                ) : filteredItems.length === 0 ? (
                    <Card className="p-10 text-center">
                        <Bell className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
                        <h2 className="text-lg font-semibold text-foreground">Belum ada notifikasi</h2>
                        <p className="text-sm text-muted-foreground mt-1">
                            Tidak ditemukan pembaruan yang sesuai dengan filter Anda.
                        </p>
                    </Card>
                ) : (
                    <div className="space-y-3">
                        {filteredItems.map((item) => {
                            const isUnread = !seenIds.includes(item.id);
                            return (
                                <Link
                                    key={item.id}
                                    href={item.href}
                                    onClick={() => markAsSeen([item.id])}
                                    className="block"
                                >
                                    <Card
                                        className={`transition-colors hover:border-primary/50 ${
                                            isUnread ? "border-l-4 border-l-primary bg-card" : "bg-card/80 opacity-85"
                                        }`}
                                    >
                                        <CardContent className="p-4 flex items-start justify-between gap-4">
                                            <div className="space-y-1.5 flex-1">
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <Badge variant={item.variant} className="text-xs">
                                                        {item.badge}
                                                    </Badge>
                                                    <span className="text-xs text-muted-foreground inline-flex items-center gap-1">
                                                        <Calendar className="h-3.5 w-3.5" />
                                                        {formatDateTimeId(item.publishedAt)}
                                                    </span>
                                                    {isUnread && (
                                                        <Badge variant="outline" className="text-xs text-primary border-primary">
                                                            Belum dibaca
                                                        </Badge>
                                                    )}
                                                </div>
                                                <h2 className="text-base font-semibold text-foreground leading-snug">
                                                    {item.title}
                                                </h2>
                                                <p className="text-sm text-muted-foreground line-clamp-2">
                                                    {item.description}
                                                </p>
                                            </div>
                                            <ChevronRight className="h-5 w-5 text-muted-foreground shrink-0 mt-1" />
                                        </CardContent>
                                    </Card>
                                </Link>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
}

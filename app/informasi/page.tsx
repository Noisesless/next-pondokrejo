"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Info, Bell, Calendar, Newspaper, BookCheck, ChevronRight } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PetaDisplay } from "@/components/ui/custom/PetaDisplay";

interface NotifPreview {
    id: string;
    title: string;
    description: string;
    badge: string;
    variant: "destructive" | "secondary" | "outline" | "default";
    category: string;
    href: string;
    publishedAt: string;
}

const infoChannels = [
    {
        href: "/berita",
        title: "Berita Kalurahan",
        description: "Artikel dan liputan kegiatan terbaru",
        icon: Newspaper,
    },
    {
        href: "/pengumuman",
        title: "Pengumuman Resmi",
        description: "Pemberitahuan layanan dan kebijakan publik",
        icon: Bell,
    },
    {
        href: "/kegiatan",
        title: "Agenda Kegiatan",
        description: "Jadwal dan agenda masyarakat kalurahan",
        icon: Calendar,
    },
    {
        href: "/ppid",
        title: "Dokumen PPID",
        description: "Dokumen publik, Perkal, dan laporan",
        icon: BookCheck,
    },
];

export default function InformasiPage() {
    const [updates, setUpdates] = useState<NotifPreview[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let active = true;
        fetch(`/api/notifikasi?limit=6&_t=${Date.now()}`, { cache: "no-store" })
            .then((res) => (res.ok ? res.json() : null))
            .then((json) => {
                if (active && Array.isArray(json?.data)) {
                    setUpdates(json.data);
                }
            })
            .catch(() => {
                // Keep empty list
            })
            .finally(() => {
                if (active) setLoading(false);
            });
        return () => {
            active = false;
        };
    }, []);

    return (
        <div className="min-h-screen bg-background py-8">
            <div className="container mx-auto px-4 space-y-8">
                {/* Page Title */}
                <div className="text-center space-y-3">
                    <div className="inline-flex items-center justify-center w-16 h-16 bg-primary/10 rounded-full">
                        <Info className="h-8 w-8 text-primary" />
                    </div>
                    <h1 className="text-3xl md:text-4xl font-bold text-primary">Pusat Informasi & Pengumuman</h1>
                    <p className="text-muted-foreground max-w-2xl mx-auto">
                        Akses terpadu berita, pengumuman resmi, agenda kegiatan, dan dokumen publik Kalurahan
                        Pondokrejo.
                    </p>
                </div>

                {/* Channel Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {infoChannels.map((ch) => {
                        const Icon = ch.icon;
                        return (
                            <Link key={ch.href} href={ch.href} className="block group">
                                <Card className="h-full border-border hover:border-primary/50 transition-colors">
                                    <CardContent className="p-5 flex items-start justify-between gap-3">
                                        <div className="space-y-2">
                                            <div className="p-2 rounded-lg bg-primary/10 text-primary w-fit">
                                                <Icon className="h-5 w-5" />
                                            </div>
                                            <h2 className="font-semibold text-foreground group-hover:text-primary transition-colors">
                                                {ch.title}
                                            </h2>
                                            <p className="text-xs text-muted-foreground">{ch.description}</p>
                                        </div>
                                        <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:text-primary shrink-0 mt-1" />
                                    </CardContent>
                                </Card>
                            </Link>
                        );
                    })}
                </div>

                {/* Latest Live Updates */}
                <Card className="border-border">
                    <CardHeader className="flex flex-row items-center justify-between gap-2">
                        <CardTitle className="text-xl text-primary">Pembaruan Terbaru</CardTitle>
                        <Link href="/notifikasi" className="text-sm font-medium text-primary hover:underline">
                            Lihat Semua
                        </Link>
                    </CardHeader>
                    <CardContent>
                        {loading ? (
                            <div className="grid md:grid-cols-2 gap-4">
                                {[1, 2, 3, 4].map((i) => (
                                    <div key={i} className="p-4 rounded-lg border border-border space-y-2">
                                        <div className="h-4 bg-muted animate-pulse rounded w-1/4" />
                                        <div className="h-5 bg-muted animate-pulse rounded w-3/4" />
                                    </div>
                                ))}
                            </div>
                        ) : updates.length === 0 ? (
                            <p className="text-sm text-muted-foreground py-4 text-center">
                                Belum ada pembaruan informasi terbaru.
                            </p>
                        ) : (
                            <div className="grid md:grid-cols-2 gap-4">
                                {updates.map((item) => (
                                    <Link key={item.id} href={item.href} className="block group">
                                        <div className="p-4 rounded-lg border border-border bg-card hover:border-primary/50 transition-colors space-y-2 h-full">
                                            <div className="flex items-center justify-between gap-2">
                                                <Badge variant={item.variant}>{item.badge}</Badge>
                                                <span className="text-xs text-muted-foreground">
                                                    {new Date(item.publishedAt).toLocaleDateString("id-ID", {
                                                        day: "numeric",
                                                        month: "short",
                                                        year: "numeric",
                                                        timeZone: "Asia/Jakarta",
                                                    })}
                                                </span>
                                            </div>
                                            <h3 className="font-semibold text-sm text-foreground group-hover:text-primary line-clamp-2">
                                                {item.title}
                                            </h3>
                                            <p className="text-xs text-muted-foreground line-clamp-2">
                                                {item.description}
                                            </p>
                                        </div>
                                    </Link>
                                ))}
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* Peta & Informasi Geografis */}
                <PetaDisplay />
            </div>
        </div>
    );
}

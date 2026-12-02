"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Briefcase, ShoppingBag, DollarSign, ExternalLink, ChevronRight, Store } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import ImageFallback from "@/components/ui/custom/ImageFallback";

interface LapakProductPreview {
    id: string;
    name: string;
    description: string;
    price: number | null;
    photos: string[];
    category: string | null;
    sellerName: string | null;
    waUrl: string | null;
}

function formatRupiah(amount: number | null): string {
    if (!amount || amount <= 0) return "Hubungi Penjual";
    return new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(amount);
}

export default function BumdesPage() {
    const [products, setProducts] = useState<LapakProductPreview[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let active = true;
        fetch(`/api/lapak/produk?limit=6&_t=${Date.now()}`, { cache: "no-store" })
            .then((res) => (res.ok ? res.json() : null))
            .then((json) => {
                if (active && Array.isArray(json?.data)) {
                    setProducts(json.data);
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
                {/* Page Header */}
                <div className="text-center space-y-3">
                    <div className="inline-flex items-center justify-center w-16 h-16 bg-primary/10 rounded-full">
                        <Briefcase className="h-8 w-8 text-primary" />
                    </div>
                    <h1 className="text-3xl md:text-4xl font-bold text-primary">
                        BUMKal & Ekonomi Pondokrejo
                    </h1>
                    <p className="text-muted-foreground max-w-2xl mx-auto">
                        Badan Usaha Milik Kalurahan dan etalase produk usaha masyarakat Kalurahan Pondokrejo.
                    </p>
                </div>

                {/* Quick Economic Portals */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <Card className="border-border">
                        <CardHeader className="pb-2">
                            <CardTitle className="text-base flex items-center gap-2 text-primary">
                                <Store className="h-5 w-5" />
                                Unit Layanan & Niaga
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="text-sm text-muted-foreground">
                            Pengelolaan unit usaha desa, fasilitasi pemasaran produk warga, dan layanan pembayaran
                            masyarakat.
                        </CardContent>
                    </Card>

                    <Link href="/lapak-digital" className="block group">
                        <Card className="h-full border-border hover:border-primary/50 transition-colors">
                            <CardHeader className="pb-2">
                                <CardTitle className="text-base flex items-center justify-between text-primary">
                                    <span className="flex items-center gap-2">
                                        <ShoppingBag className="h-5 w-5" />
                                        Lapak UMKM Digital
                                    </span>
                                    <ChevronRight className="h-4 w-4" />
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="text-sm text-muted-foreground">
                                Katalog produk UMKM aktif langsung dari sistem OpenSID Kalurahan Pondokrejo.
                            </CardContent>
                        </Card>
                    </Link>

                    <Link href="/keuangan" className="block group">
                        <Card className="h-full border-border hover:border-primary/50 transition-colors">
                            <CardHeader className="pb-2">
                                <CardTitle className="text-base flex items-center justify-between text-primary">
                                    <span className="flex items-center gap-2">
                                        <DollarSign className="h-5 w-5" />
                                        Transparansi APBKal
                                    </span>
                                    <ChevronRight className="h-4 w-4" />
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="text-sm text-muted-foreground">
                                Pantau realisasi anggaran pendapatan, pembiayaan, dan dukungan ekonomi kalurahan.
                            </CardContent>
                        </Card>
                    </Link>
                </div>

                {/* Live Lapak UMKM Products */}
                <Card className="border-border">
                    <CardHeader className="flex flex-row items-center justify-between gap-2">
                        <CardTitle className="text-xl text-primary flex items-center gap-2">
                            <ShoppingBag className="h-5 w-5" />
                            Produk UMKM Pondokrejo Terbaru
                        </CardTitle>
                        <Link href="/lapak-digital">
                            <Button variant="outline" size="sm" className="gap-1">
                                <span>Semua Produk</span>
                                <ChevronRight className="h-4 w-4" />
                            </Button>
                        </Link>
                    </CardHeader>
                    <CardContent>
                        {loading ? (
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                {[1, 2, 3].map((i) => (
                                    <div key={i} className="rounded-lg border border-border overflow-hidden">
                                        <div className="aspect-video bg-muted animate-pulse" />
                                        <div className="p-4 space-y-2">
                                            <div className="h-5 bg-muted animate-pulse rounded w-3/4" />
                                            <div className="h-4 bg-muted animate-pulse rounded w-1/2" />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : products.length === 0 ? (
                            <p className="text-sm text-muted-foreground py-6 text-center">
                                Katalog produk UMKM tersedia pada halaman Lapak Digital.
                            </p>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                {products.map((prod) => (
                                    <Card
                                        key={prod.id}
                                        className="overflow-hidden border-border flex flex-col justify-between py-0 gap-0"
                                    >
                                        <div>
                                            <div className="aspect-video relative bg-muted overflow-hidden">
                                                <ImageFallback
                                                    src={prod.photos?.[0] || "/images/home-desktop.png"}
                                                    alt={prod.name}
                                                    fill
                                                    sizes="(max-width: 768px) 100vw, 33vw"
                                                    className="object-cover"
                                                />
                                                {prod.category && (
                                                    <div className="absolute top-3 left-3">
                                                        <Badge variant="secondary">{prod.category}</Badge>
                                                    </div>
                                                )}
                                            </div>
                                            <div className="p-4 space-y-1.5">
                                                <h2 className="font-semibold text-base text-foreground line-clamp-1">
                                                    {prod.name}
                                                </h2>
                                                <p className="text-sm font-bold text-primary">
                                                    {formatRupiah(prod.price)}
                                                </p>
                                                {prod.sellerName && (
                                                    <p className="text-xs text-muted-foreground">
                                                        Penjual: {prod.sellerName}
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                        <div className="px-4 pb-4 flex items-center justify-between gap-2">
                                            <Link
                                                href={`/lapak-digital`}
                                                className="text-xs font-medium text-primary hover:underline"
                                            >
                                                Lihat di Lapak Digital
                                            </Link>
                                            {prod.waUrl && (
                                                <a
                                                    href={prod.waUrl}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-primary"
                                                >
                                                    <span>Hubungi</span>
                                                    <ExternalLink className="h-3 w-3" />
                                                </a>
                                            )}
                                        </div>
                                    </Card>
                                ))}
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}

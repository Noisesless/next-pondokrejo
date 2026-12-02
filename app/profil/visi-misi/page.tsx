"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Target, ArrowLeft, ExternalLink, RefreshCw } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

interface VisiMisiResponse {
    id: string;
    judul: string;
    isiHtml: string;
    updatedAt: string | null;
    sourceUrl: string;
}

export default function VisiMisiPage() {
    const [data, setData] = useState<VisiMisiResponse | null>(null);
    const [loading, setLoading] = useState(true);
    const [refreshKey, setRefreshKey] = useState(0);

    useEffect(() => {
        let active = true;
        fetch(`/api/profil?id=14&_t=${Date.now()}`, { cache: "no-store" })
            .then((res) => (res.ok ? res.json() : null))
            .then((json) => {
                if (active && json?.success && json.data) {
                    setData(json.data);
                }
            })
            .catch(() => {
                // Keep null fallback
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

    return (
        <div className="min-h-screen bg-background py-8">
            <div className="container mx-auto px-4 max-w-4xl space-y-6">
                <div className="flex items-center justify-between gap-3">
                    <Link href="/profil">
                        <Button variant="ghost" className="gap-2">
                            <ArrowLeft className="h-4 w-4" />
                            <span>Kembali ke Profil Kalurahan</span>
                        </Button>
                    </Link>
                    <Button variant="outline" size="sm" onClick={handleRefresh} disabled={loading} className="gap-2">
                        <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
                        <span>Segarkan</span>
                    </Button>
                </div>

                {/* Page Title */}
                <div className="text-center space-y-3">
                    <div className="inline-flex items-center justify-center w-16 h-16 bg-primary/10 rounded-full">
                        <Target className="h-8 w-8 text-primary" />
                    </div>
                    <h1 className="text-3xl md:text-4xl font-bold text-primary">
                        {data?.judul || "Visi dan Misi Kalurahan Pondokrejo"}
                    </h1>
                    <p className="text-muted-foreground max-w-2xl mx-auto">
                        Arah pembangunan dan tujuan strategis resmi Pemerintah Kalurahan Pondokrejo.
                    </p>
                </div>

                <Card className="border-border">
                    <CardHeader>
                        <CardTitle className="flex items-center justify-between gap-2 text-lg">
                            <span>Dokumen Resmi OpenSID</span>
                            {data?.sourceUrl && (
                                <a
                                    href={data.sourceUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                                >
                                    <span>Sumber Asli</span>
                                    <ExternalLink className="h-3.5 w-3.5" />
                                </a>
                            )}
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        {loading ? (
                            <div className="space-y-3 py-4">
                                <div className="h-6 bg-muted animate-pulse rounded w-1/3 mx-auto" />
                                <div className="h-4 bg-muted animate-pulse rounded w-full" />
                                <div className="h-4 bg-muted animate-pulse rounded w-5/6" />
                                <div className="h-4 bg-muted animate-pulse rounded w-4/5" />
                            </div>
                        ) : data?.isiHtml ? (
                            <div
                                className="prose prose-sm md:prose-base max-w-none text-foreground"
                                dangerouslySetInnerHTML={{ __html: data.isiHtml }}
                            />
                        ) : (
                            <div className="text-center py-8 space-y-3">
                                <p className="text-sm text-muted-foreground">
                                    Data Visi dan Misi sementara tidak dapat dimuat dari server OpenSID.
                                </p>
                                <a
                                    href="https://pondokrejo.sleman-desa.id/artikel/2025/02/16/visi-misi"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >
                                    <Button variant="outline" size="sm" className="gap-2">
                                        <span>Buka di Website OpenSID</span>
                                        <ExternalLink className="h-4 w-4" />
                                    </Button>
                                </a>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}

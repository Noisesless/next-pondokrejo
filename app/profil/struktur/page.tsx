"use client";

import Link from "next/link";
import { Users, ArrowLeft, Calendar, Building, MapPin } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import ImageFallback from "@/components/ui/custom/ImageFallback";
import { PegawaiDisplay } from "@/components/ui/custom/PegawaiDisplay";

export default function StrukturPage() {
    const lurah = {
        nama: "R. Widayatma, SE",
        jabatan: "Lurah / Kepala Kalurahan Pondokrejo",
        periode: "2021-2026",
        foto: "/uploads/perangkat-desa/lurah.jpg",
    };

    return (
        <div className="min-h-screen bg-background py-8">
            <div className="container mx-auto px-4 space-y-6">
                {/* Back button */}
                <Link href="/profil">
                    <Button variant="ghost" className="gap-2">
                        <ArrowLeft className="h-4 w-4" />
                        <span>Kembali ke Profil Kalurahan</span>
                    </Button>
                </Link>

                {/* Page Title */}
                <div className="text-center space-y-3">
                    <div className="inline-flex items-center justify-center w-16 h-16 bg-primary/10 rounded-full">
                        <Users className="h-8 w-8 text-primary" />
                    </div>
                    <h1 className="text-3xl md:text-4xl font-bold text-primary">
                        Struktur Organisasi Kalurahan Pondokrejo
                    </h1>
                    <p className="text-muted-foreground max-w-2xl mx-auto">
                        Susunan pimpinan dan perangkat Kalurahan Pondokrejo yang tersinkronisasi langsung dengan data
                        OpenSID.
                    </p>
                </div>

                {/* Lurah Card */}
                <Card className="border-border">
                    <CardHeader>
                        <CardTitle className="text-xl text-center">Pimpinan Kalurahan</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="max-w-2xl mx-auto bg-primary/5 p-6 rounded-lg">
                            <div className="flex flex-col md:flex-row items-center gap-6">
                                <div className="relative w-40 h-40 shrink-0 rounded-lg overflow-hidden bg-muted">
                                    <ImageFallback
                                        src={lurah.foto}
                                        alt={lurah.nama}
                                        fill
                                        className="object-cover"
                                        sizes="(max-width: 768px) 160px, 160px"
                                    />
                                </div>
                                <div className="flex-1 text-center md:text-left space-y-2">
                                    <h2 className="text-2xl font-bold text-foreground">{lurah.nama}</h2>
                                    <p className="text-base text-muted-foreground">{lurah.jabatan}</p>
                                    <div className="inline-flex items-center gap-2 bg-card px-3 py-1.5 rounded-full border border-border text-sm font-medium">
                                        <Calendar className="h-4 w-4 text-primary" />
                                        <span>Periode {lurah.periode}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Quick Navigation */}
                <div className="grid sm:grid-cols-2 gap-4">
                    <Link href="/wilayah-administratif" className="block">
                        <Card className="border-border hover:border-primary/50 transition-colors">
                            <CardContent className="p-4 flex items-center gap-3">
                                <div className="p-2.5 rounded-lg bg-primary/10 text-primary">
                                    <MapPin className="h-5 w-5" />
                                </div>
                                <div>
                                    <h3 className="font-semibold text-foreground">Wilayah Administratif</h3>
                                    <p className="text-xs text-muted-foreground">
                                        Data padukuhan, RW, dan RT di Kalurahan Pondokrejo
                                    </p>
                                </div>
                            </CardContent>
                        </Card>
                    </Link>
                    <Link href="/pemerintahan" className="block">
                        <Card className="border-border hover:border-primary/50 transition-colors">
                            <CardContent className="p-4 flex items-center gap-3">
                                <div className="p-2.5 rounded-lg bg-primary/10 text-primary">
                                    <Building className="h-5 w-5" />
                                </div>
                                <div>
                                    <h3 className="font-semibold text-foreground">Portal Pemerintahan</h3>
                                    <p className="text-xs text-muted-foreground">
                                        Akses APBKal, pembangunan, dan dokumen publik
                                    </p>
                                </div>
                            </CardContent>
                        </Card>
                    </Link>
                </div>

                {/* Live Pegawai / Pamong List from OpenSID */}
                <PegawaiDisplay />
            </div>
        </div>
    );
}

"use client";

import Link from "next/link";
import { Building, Users, DollarSign, Hammer, Map, BookCheck, ChevronRight } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { PegawaiDisplay } from "@/components/ui/custom/PegawaiDisplay";

const governanceLinks = [
    {
        href: "/profil",
        title: "Profil Kalurahan",
        description: "Data wilayah, geografi, dan pimpinan kalurahan",
        icon: Building,
    },
    {
        href: "/profil/struktur",
        title: "Struktur Organisasi",
        description: "Susunan lengkap perangkat Kalurahan Pondokrejo",
        icon: Users,
    },
    {
        href: "/wilayah-administratif",
        title: "Wilayah Administratif",
        description: "Data padukuhan, RW, dan RT Pondokrejo",
        icon: Map,
    },
    {
        href: "/keuangan",
        title: "Keuangan APBKal",
        description: "Transparansi anggaran pendapatan dan belanja",
        icon: DollarSign,
    },
    {
        href: "/pembangunan",
        title: "Pembangunan",
        description: "Daftar proyek infrastruktur dan realisasi fisik",
        icon: Hammer,
    },
    {
        href: "/ppid",
        title: "Dokumen Publik PPID",
        description: "Katalog informasi dan regulasi kalurahan",
        icon: BookCheck,
    },
];

export default function PemerintahanPage() {
    return (
        <div className="min-h-screen bg-background py-8">
            <div className="container mx-auto px-4 space-y-8">
                {/* Page Header */}
                <div className="text-center space-y-3">
                    <div className="inline-flex items-center justify-center w-16 h-16 bg-primary/10 rounded-full">
                        <Building className="h-8 w-8 text-primary" />
                    </div>
                    <h1 className="text-3xl md:text-4xl font-bold text-primary">
                        Pemerintahan Kalurahan Pondokrejo
                    </h1>
                    <p className="text-muted-foreground max-w-2xl mx-auto">
                        Direktori perangkat kalurahan, tata kelola pemerintahan, dan transparansi publik Kalurahan
                        Pondokrejo.
                    </p>
                </div>

                {/* Governance Modules */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {governanceLinks.map((item) => {
                        const Icon = item.icon;
                        return (
                            <Link key={item.href} href={item.href} className="block group">
                                <Card className="h-full border-border hover:border-primary/50 transition-colors">
                                    <CardContent className="p-5 flex items-start justify-between gap-3">
                                        <div className="flex items-start gap-3">
                                            <div className="p-2.5 rounded-lg bg-primary/10 text-primary shrink-0">
                                                <Icon className="h-5 w-5" />
                                            </div>
                                            <div>
                                                <h2 className="font-semibold text-foreground group-hover:text-primary transition-colors">
                                                    {item.title}
                                                </h2>
                                                <p className="text-xs text-muted-foreground mt-1">{item.description}</p>
                                            </div>
                                        </div>
                                        <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:text-primary shrink-0 mt-1" />
                                    </CardContent>
                                </Card>
                            </Link>
                        );
                    })}
                </div>

                {/* Live Perangkat / Pamong Kalurahan from OpenSID */}
                <PegawaiDisplay />
            </div>
        </div>
    );
}

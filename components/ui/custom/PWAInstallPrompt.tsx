"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { X, Download, Share, PlusSquare } from "lucide-react";
import { Button } from "@/components/ui/button";

interface BeforeInstallPromptEvent extends Event {
    readonly platforms: string[];
    readonly userChoice: Promise<{
        outcome: "accepted" | "dismissed";
        platform: string;
    }>;
    prompt(): Promise<void>;
}

const DISMISS_STORAGE_KEY = "pwa-install-dismissed";

export function PWAInstallPrompt() {
    const [showInstallPrompt, setShowInstallPrompt] = useState(false);
    const [isIOS, setIsIOS] = useState(false);
    const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);

    useEffect(() => {
        const standalone =
            window.matchMedia("(display-mode: standalone)").matches ||
            Boolean((window.navigator as { standalone?: boolean }).standalone) ||
            document.referrer.includes("android-app://");

        const dismissed = localStorage.getItem(DISMISS_STORAGE_KEY) === "true";

        if (standalone || dismissed) {
            return;
        }

        const iosDevice =
            /iPad|iPhone|iPod/.test(navigator.userAgent) && !(window as { MSStream?: unknown }).MSStream;

        const handleBeforeInstallPrompt = (e: Event) => {
            e.preventDefault();
            if (localStorage.getItem(DISMISS_STORAGE_KEY) === "true") {
                return;
            }
            setDeferredPrompt(e as BeforeInstallPromptEvent);
            setIsIOS(false);
            setShowInstallPrompt(true);
        };

        const handleAppInstalled = () => {
            setShowInstallPrompt(false);
            setDeferredPrompt(null);
        };

        window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
        window.addEventListener("appinstalled", handleAppInstalled);

        let iosTimer: ReturnType<typeof setTimeout> | undefined;
        if (iosDevice) {
            iosTimer = setTimeout(() => {
                if (localStorage.getItem(DISMISS_STORAGE_KEY) !== "true") {
                    setIsIOS(true);
                    setShowInstallPrompt(true);
                }
            }, 5000);
        }

        return () => {
            window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
            window.removeEventListener("appinstalled", handleAppInstalled);
            if (iosTimer) {
                clearTimeout(iosTimer);
            }
        };
    }, []);

    const handleInstallClick = async () => {
        if (deferredPrompt && !isIOS) {
            await deferredPrompt.prompt();
            const { outcome } = await deferredPrompt.userChoice;

            if (outcome === "accepted") {
                setDeferredPrompt(null);
                setShowInstallPrompt(false);
            }
        } else {
            setShowInstallPrompt(false);
        }
    };

    const handleDismiss = () => {
        setShowInstallPrompt(false);
        localStorage.setItem(DISMISS_STORAGE_KEY, "true");
    };

    if (!showInstallPrompt) {
        return null;
    }

    return (
        <aside
            role="region"
            aria-label="Pasang aplikasi Portal Pondokrejo"
            className="fixed bottom-20 left-4 right-4 z-50 md:bottom-6 md:left-auto md:right-6 md:w-[400px] animate-in fade-in slide-in-from-bottom-4 duration-300"
        >
            <div className="overflow-hidden rounded-xl bg-card/95 backdrop-blur-md text-card-foreground ring-1 ring-border/80 shadow-[0_16px_40px_-12px_rgba(10,70,97,0.24)]">
                <div className="h-1 w-full bg-gradient-to-r from-accent via-primary to-secondary" aria-hidden="true" />

                <div className="p-4">
                    <div className="flex items-start gap-3.5">
                        <Image
                            src="/images/logo.png"
                            alt="Logo Kalurahan Pondokrejo"
                            width={44}
                            height={44}
                            className="h-11 w-11 shrink-0 object-contain"
                            priority
                        />

                        <div className="min-w-0 flex-1">
                            <div className="flex items-start justify-between gap-2">
                                <h3 className="text-sm font-semibold leading-snug text-foreground">
                                    Pasang Portal Pondokrejo
                                </h3>
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon-sm"
                                    onClick={handleDismiss}
                                    aria-label="Tutup notifikasi pasang aplikasi"
                                    className="-mr-1.5 -mt-1.5 h-7 w-7 shrink-0 rounded-full text-muted-foreground hover:bg-input hover:text-foreground"
                                >
                                    <X className="size-4" />
                                </Button>
                            </div>

                            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                                {isIOS ? (
                                    <>
                                        Ketuk{" "}
                                        <span className="inline-flex items-center gap-1 font-medium text-foreground">
                                            Bagikan
                                            <Share className="size-3.5 text-primary" aria-hidden="true" />
                                        </span>{" "}
                                        lalu pilih{" "}
                                        <span className="inline-flex items-center gap-1 font-medium text-foreground">
                                            Tambah ke Layar Utama
                                            <PlusSquare className="size-3.5 text-primary" aria-hidden="true" />
                                        </span>
                                        .
                                    </>
                                ) : (
                                    "Akses cepat layanan kalurahan dari layar utama."
                                )}
                            </p>

                            <div className="mt-3 flex items-center gap-2">
                                {!isIOS && (
                                    <Button
                                        type="button"
                                        size="sm"
                                        onClick={handleInstallClick}
                                        className="h-8 rounded-lg bg-accent px-3.5 text-xs font-medium text-accent-foreground hover:bg-primary hover:text-primary-foreground"
                                    >
                                        <Download className="size-3.5" />
                                        Pasang Aplikasi
                                    </Button>
                                )}
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    onClick={handleDismiss}
                                    className="h-8 rounded-lg px-3 text-xs font-medium text-muted-foreground hover:bg-input hover:text-foreground"
                                >
                                    Nanti
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </aside>
    );
}

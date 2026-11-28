import type { ImageProps } from "next/image";
import Image from "next/image";
import { useState } from "react";
import { ImageOff } from "lucide-react";

interface ImageFallbackProps extends Omit<ImageProps, "src"> {
    src?: string | null;
    _fallbackSrc?: string;
    iconSize?: number;
}

function normalizeSrc(url: string | null | undefined, defaultFallback?: string, iconSize = 48): string | null {
    if (!url || typeof url !== "string") {
        return iconSize > 20 && defaultFallback ? defaultFallback : null;
    }
    const trimmed = url.trim();
    if (!trimmed || trimmed.startsWith("data:image/svg+xml")) {
        return iconSize > 20 && defaultFallback ? defaultFallback : null;
    }
    if (trimmed === "/images/default-avatar.png" || trimmed === "/images/placeholder-news.jpg") {
        return iconSize <= 24 ? "/images/logo.png" : defaultFallback || "/images/home-desktop.png";
    }
    if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return trimmed;
    if (trimmed.startsWith("//")) return `https:${trimmed}`;
    if (trimmed.startsWith("http://")) return trimmed.replace(/^http:\/\//i, "https://");
    if (trimmed.startsWith("https://")) return trimmed;
    return iconSize > 20 && defaultFallback ? defaultFallback : null;
}

export default function ImageFallback({
    src,
    _fallbackSrc = "/images/home-desktop.png",
    iconSize = 48,
    alt = "",
    className = "",
    unoptimized,
    ...props
}: ImageFallbackProps) {
    const normalized = normalizeSrc(src, _fallbackSrc, iconSize);
    const [fallbackTriggeredFor, setFallbackTriggeredFor] = useState<string | null>(null);
    const [failedSrc, setFailedSrc] = useState<string | null>(null);

    const activeSrc =
        normalized && fallbackTriggeredFor === normalized && _fallbackSrc && normalized !== _fallbackSrc && iconSize > 20
            ? _fallbackSrc
            : normalized;

    const hasError = !activeSrc || failedSrc === activeSrc;

    const handleError = () => {
        if (
            normalized &&
            fallbackTriggeredFor !== normalized &&
            _fallbackSrc &&
            activeSrc !== _fallbackSrc &&
            iconSize > 20
        ) {
            setFallbackTriggeredFor(normalized);
            return;
        }
        if (activeSrc) {
            setFailedSrc(activeSrc);
        }
    };

    if (hasError || !activeSrc) {
        return (
            <div
                className={`flex items-center justify-center bg-[#1f2b44] text-green-100 ${className}`}
                style={props.style}
            >
                <ImageOff size={iconSize} />
            </div>
        );
    }

    const shouldUnoptimize =
        unoptimized ??
        (activeSrc.includes("slemankab.go.id") || activeSrc.includes("www.pondokrejo.sleman-desa.id"));

    return (
        <Image
            src={activeSrc}
            alt={alt}
            className={className}
            unoptimized={shouldUnoptimize}
            onError={handleError}
            {...props}
        />
    );
}

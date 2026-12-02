"use client";

import { useSyncExternalStore } from "react";

const SEEN_NOTIF_KEY = "pondokrejo_seen_notifications_v1";
const SEEN_NOTIF_EVENT = "pondokrejo-seen-notifications-change";

let cachedRaw: string | null = null;
let cachedParsed: string[] = [];

function getSeenSnapshot(): string[] {
    if (typeof window === "undefined") return cachedParsed;
    try {
        const raw = localStorage.getItem(SEEN_NOTIF_KEY);
        if (raw !== cachedRaw) {
            cachedRaw = raw;
            const parsed = raw ? JSON.parse(raw) : [];
            cachedParsed = Array.isArray(parsed)
                ? parsed.filter((id): id is string => typeof id === "string")
                : [];
        }
    } catch {
        // Keep last valid snapshot
    }
    return cachedParsed;
}

const EMPTY_SERVER_SNAPSHOT: string[] = [];

function getServerSeenSnapshot(): string[] {
    return EMPTY_SERVER_SNAPSHOT;
}

function subscribeSeenNotifications(onStoreChange: () => void): () => void {
    const handleStorage = (e: StorageEvent) => {
        if (!e.key || e.key === SEEN_NOTIF_KEY) {
            onStoreChange();
        }
    };
    window.addEventListener("storage", handleStorage);
    window.addEventListener(SEEN_NOTIF_EVENT, onStoreChange);
    return () => {
        window.removeEventListener("storage", handleStorage);
        window.removeEventListener(SEEN_NOTIF_EVENT, onStoreChange);
    };
}

export function useSeenNotifications(): [string[], (ids: string[]) => void] {
    const seenIds = useSyncExternalStore(
        subscribeSeenNotifications,
        getSeenSnapshot,
        getServerSeenSnapshot
    );

    const markAsSeen = (ids: string[]) => {
        if (typeof window === "undefined" || ids.length === 0) return;
        const next = Array.from(new Set([...getSeenSnapshot(), ...ids])).slice(-100);
        try {
            const serialized = JSON.stringify(next);
            localStorage.setItem(SEEN_NOTIF_KEY, serialized);
            cachedRaw = serialized;
            cachedParsed = next;
            window.dispatchEvent(new Event(SEEN_NOTIF_EVENT));
        } catch {
            // Ignore storage errors
        }
    };

    return [seenIds, markAsSeen];
}

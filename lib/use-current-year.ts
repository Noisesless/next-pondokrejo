"use client";

import { useSyncExternalStore } from "react";

const noopSubscribe = () => () => {};
const getServerYear = () => 2026;
const getClientYear = () => Math.max(2026, new Date().getFullYear());

/**
 * Returns the current calendar year on the client while staying deterministic during SSR/prerender.
 */
export function useCurrentYear(): number {
    return useSyncExternalStore(noopSubscribe, getClientYear, getServerYear);
}

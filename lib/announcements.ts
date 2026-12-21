import type { Announcement } from "@/lib/api";

export const DISMISSED_ANNOUNCEMENTS_KEY = "sangam.dismissedAnnouncements";

/** Dispatched on window after an admin change, so this tab's bar refreshes without waiting for the next poll. */
export const ANNOUNCEMENTS_CHANGED_EVENT = "sangam:announcements-changed";

/** Scroll speed of the marquee, in CSS pixels per second. */
const MARQUEE_SPEED = 60;

/** Reads the dismissed-ID list from sessionStorage; anything malformed counts as empty. */
export function parseDismissed(raw: string | null): Set<string> {
    if (!raw) return new Set();
    try {
        const value: unknown = JSON.parse(raw);
        return new Set(Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : []);
    } catch {
        return new Set();
    }
}

export function visibleAnnouncements(announcements: readonly Announcement[], dismissed: ReadonlySet<string>): Announcement[] {
    return announcements.filter((item) => !dismissed.has(item.id));
}

/**
 * The dismissed IDs to store after dismissing `shown`. IDs of announcements the
 * server no longer returns are dropped so the list cannot grow without bound.
 */
export function dismissAll(
    dismissed: ReadonlySet<string>,
    shown: readonly Announcement[],
    current: readonly Announcement[],
): Set<string> {
    const live = new Set(current.map((item) => item.id));
    const next = new Set([...dismissed].filter((id) => live.has(id)));
    for (const item of shown) next.add(item.id);
    return next;
}

/** Seconds for one loop, so the text moves at the same speed whatever its length. */
export function marqueeDurationSeconds(loopWidthPx: number): number {
    if (!Number.isFinite(loopWidthPx) || loopWidthPx <= 0) return 20;
    return Math.min(180, Math.max(12, Math.round(loopWidthPx / MARQUEE_SPEED)));
}

/**
 * Converts a `datetime-local` value (the admin's local time) to an ISO timestamp.
 * Returns null for an empty value and undefined when it cannot be read.
 */
export function localInputToIso(value: string): string | null | undefined {
    if (!value.trim()) return null;
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? undefined : date.toISOString();
}

// Registration event options, derived from the shared Sangam event list in
// lib/data/events. Only events on the current list are offered; past-only
// events (e.g. carrom, TODO(confirm) for 2027) are left out until confirmed.

import { currentEvents, classesSummary } from "@/lib/data";

export interface RegisterEventOption {
    id: string;
    name: string;
    /** Short note on who the event is for, shown under the checkbox. */
    note?: string;
    /** True for team events. */
    team?: boolean;
}

export const FALLBACK_EVENTS: RegisterEventOption[] = currentEvents.map((e) => ({
    id: e.id,
    name: e.name,
    note: classesSummary(e) || undefined,
    team: e.teamEvent || undefined,
}));

/**
 * The options the form offers: only events the API reports as published, in the site's
 * order and with the site's notes. A published event the site does not describe keeps its API name.
 */
export function publishedEventOptions(published: { key: string; displayName: string }[]): RegisterEventOption[] {
    const keys = new Set(published.map((event) => event.key));
    const known = FALLBACK_EVENTS.filter((option) => keys.has(option.id));
    const extra = published
        .filter((event) => !FALLBACK_EVENTS.some((option) => option.id === event.key))
        .map((event) => ({ id: event.key, name: event.displayName }));
    return [...known, ...extra];
}

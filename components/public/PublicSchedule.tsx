"use client";

import { useEffect, useState } from "react";
import EditionPicker, { useEditionId } from "@/components/public/EditionPicker";
import { fetchPublicFixtures, fetchPublicSchedules, type FixtureItem, type ScheduleItem } from "@/lib/competition";

function formatWhen(value: string | null): string {
    if (!value) return "Time to be confirmed";
    return new Date(value).toLocaleString();
}

export default function PublicSchedule() {
    const { editionId, setEditionId } = useEditionId();
    // Tagged with the edition it was loaded for; a different edition counts as still loading.
    const [loaded, setLoaded] = useState<{
        editionId: string;
        schedules: ScheduleItem[];
        fixtures: FixtureItem[];
        error: string | null;
    } | null>(null);
    const current = editionId && loaded?.editionId === editionId ? loaded : null;
    const loading = !!editionId && !current;
    const schedules = current?.schedules ?? [];
    const fixtures = current?.fixtures ?? [];
    const error = current?.error ?? null;

    useEffect(() => {
        if (!editionId) return;
        let cancelled = false;
        void Promise.all([fetchPublicSchedules(editionId), fetchPublicFixtures(editionId)])
            .then(([nextSchedules, nextFixtures]) => {
                if (!cancelled) setLoaded({ editionId, schedules: nextSchedules, fixtures: nextFixtures, error: null });
            })
            .catch((err: unknown) => {
                if (cancelled) return;
                setLoaded({
                    editionId,
                    schedules: [],
                    fixtures: [],
                    error: err instanceof Error ? err.message : "Could not load the schedule.",
                });
            });
        return () => {
            cancelled = true;
        };
    }, [editionId]);

    return (
        <>
            <EditionPicker editionId={editionId} onChange={setEditionId} />
            {!editionId && <p>Enter an edition ID to load the published schedule.</p>}
            {error && (
                <div role="alert" className="mb-6 rounded-xl border-2 border-red-400 bg-red-950/60 p-4">
                    {error}
                </div>
            )}
            {loading && <p role="status">Loading schedule…</p>}
            {editionId && !loading && !error && schedules.length === 0 && fixtures.length === 0 && (
                <p>No published schedule or fixtures yet.</p>
            )}
            {schedules.length > 0 && (
                <section className="mb-10" aria-labelledby="sessions-heading">
                    <h2 id="sessions-heading" className="mb-4 font-ethnocentric text-2xl">
                        Sessions
                    </h2>
                    <ul className="space-y-3">
                        {schedules.map((item) => (
                            <li key={item.scheduleId} className="rounded-xl border border-white/10 p-4">
                                <p className="font-semibold">{item.title}</p>
                                <p className="text-sm text-gray-300">
                                    {item.eventKey} · {formatWhen(item.startsAt)} – {formatWhen(item.endsAt)}
                                    {item.venue ? ` · ${item.venue.displayName}` : ""}
                                </p>
                            </li>
                        ))}
                    </ul>
                </section>
            )}
            {fixtures.length > 0 && (
                <section aria-labelledby="fixtures-heading">
                    <h2 id="fixtures-heading" className="mb-4 font-ethnocentric text-2xl">
                        Fixtures
                    </h2>
                    <ul className="space-y-3">
                        {fixtures.map((item) => (
                            <li key={item.fixtureId} className="rounded-xl border border-white/10 p-4">
                                <p className="font-semibold">
                                    {item.sideAName} vs {item.sideBName}
                                </p>
                                <p className="text-sm text-gray-300">
                                    {item.eventKey} · {item.roundLabel} · Match {item.matchNumber} · {item.status}
                                    {item.scoreA !== null && item.scoreB !== null ? ` · ${item.scoreA}–${item.scoreB}` : ""}
                                </p>
                            </li>
                        ))}
                    </ul>
                </section>
            )}
        </>
    );
}

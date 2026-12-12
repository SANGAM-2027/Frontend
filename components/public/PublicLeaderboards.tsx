"use client";

import { useEffect, useState } from "react";
import EditionPicker, { useEditionId } from "@/components/public/EditionPicker";
import { SelectField, TextField } from "@/components/register/FormFields";
import {
    fetchEditionLeaderboard,
    fetchEventLeaderboard,
    fetchPublicFixtures,
    fetchSportLeaderboard,
    type RankedStanding,
} from "@/lib/competition";

const SPORTS = [
    { value: "athletics", label: "Athletics" },
    { value: "cricket", label: "Cricket" },
    { value: "badminton", label: "Badminton" },
    { value: "table-tennis", label: "Table tennis" },
    { value: "chess", label: "Chess" },
    { value: "basketball", label: "Basketball" },
];

export default function PublicLeaderboards() {
    const { editionId, setEditionId } = useEditionId();
    const [view, setView] = useState<"edition" | "sport" | "event">("edition");
    const [sportKey, setSportKey] = useState("cricket");
    const [eventId, setEventId] = useState("");
    const [eventOptions, setEventOptions] = useState<{ value: string; label: string }[]>([]);
    const [rankings, setRankings] = useState<RankedStanding[]>([]);
    const [error, setError] = useState<string | null>(null);
    const [updatedAt, setUpdatedAt] = useState<string | null>(null);

    useEffect(() => {
        if (!editionId) return;
        void fetchPublicFixtures(editionId)
            .then((fixtures) => {
                const unique = new Map<string, string>();
                for (const fixture of fixtures) unique.set(fixture.eventId, fixture.eventKey);
                setEventOptions([...unique.entries()].map(([value, label]) => ({ value, label })));
            })
            .catch(() => {
                setEventOptions([]);
            });
    }, [editionId]);

    useEffect(() => {
        if (!editionId) return;
        let cancelled = false;

        async function load() {
            if (view === "event" && !eventId) {
                if (!cancelled) {
                    setRankings([]);
                    setError(null);
                    setUpdatedAt(null);
                }
                return;
            }
            try {
                let next: RankedStanding[] = [];
                if (view === "edition") next = await fetchEditionLeaderboard(editionId);
                else if (view === "sport") next = (await fetchSportLeaderboard(editionId, sportKey)).rankings;
                else next = (await fetchEventLeaderboard(editionId, eventId)).rankings;
                if (cancelled) return;
                setRankings(next);
                setError(null);
                setUpdatedAt(new Date().toLocaleTimeString());
            } catch (err) {
                if (!cancelled) setError(err instanceof Error ? err.message : "Could not load the leaderboard.");
            }
        }

        void load();
        const timer = window.setInterval(() => void load(), 15000);
        return () => {
            cancelled = true;
            window.clearInterval(timer);
        };
    }, [editionId, eventId, sportKey, view]);

    return (
        <>
            <EditionPicker editionId={editionId} onChange={setEditionId} />
            <div className="mb-6 grid gap-4 md:grid-cols-3">
                <SelectField
                    id="board-view"
                    label="Leaderboard"
                    value={view}
                    onChange={(value) => setView(value as typeof view)}
                    options={[
                        { value: "edition", label: "Institution tally" },
                        { value: "sport", label: "Per sport" },
                        { value: "event", label: "Per event" },
                    ]}
                />
                {view === "sport" && (
                    <SelectField id="sport-key" label="Sport" value={sportKey} onChange={setSportKey} options={SPORTS} />
                )}
                {view === "event" &&
                    (eventOptions.length > 0 ? (
                        <SelectField
                            id="event-id"
                            label="Event"
                            value={eventId}
                            onChange={setEventId}
                            options={eventOptions}
                            placeholder="Choose an event"
                        />
                    ) : (
                        <TextField
                            id="event-id"
                            label="Event ID"
                            value={eventId}
                            onChange={setEventId}
                            hint="Paste the published event UUID."
                        />
                    ))}
            </div>
            {updatedAt && (
                <p className="mb-4 text-sm text-gray-300" role="status">
                    Last updated {updatedAt}. This board refreshes every 15 seconds.
                </p>
            )}
            {error && (
                <div role="alert" className="mb-6 rounded-xl border-2 border-red-400 bg-red-950/60 p-4">
                    {error}
                </div>
            )}
            {!editionId && <p>Enter an edition ID to load live rankings.</p>}
            {editionId && rankings.length === 0 && !error && <p>No finalized results yet.</p>}
            {rankings.length > 0 && (
                <div className="overflow-x-auto">
                    <table className="min-w-full border-collapse text-left">
                        <caption className="sr-only">Institution rankings</caption>
                        <thead>
                            <tr className="border-b border-white/20 text-sm text-gray-300">
                                <th className="px-3 py-2">Rank</th>
                                <th className="px-3 py-2">Institution</th>
                                <th className="px-3 py-2">Played</th>
                                <th className="px-3 py-2">Wins</th>
                                <th className="px-3 py-2">Draws</th>
                                <th className="px-3 py-2">Losses</th>
                                <th className="px-3 py-2">Points</th>
                                <th className="px-3 py-2">Diff</th>
                            </tr>
                        </thead>
                        <tbody>
                            {rankings.map((row) => (
                                <tr key={row.institutionKey} className="border-b border-white/10">
                                    <td className="px-3 py-2">{row.rank}</td>
                                    <td className="px-3 py-2">{row.institutionName}</td>
                                    <td className="px-3 py-2">{row.played}</td>
                                    <td className="px-3 py-2">{row.wins}</td>
                                    <td className="px-3 py-2">{row.draws}</td>
                                    <td className="px-3 py-2">{row.losses}</td>
                                    <td className="px-3 py-2">{row.points}</td>
                                    <td className="px-3 py-2">{row.scoreDifference}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </>
    );
}

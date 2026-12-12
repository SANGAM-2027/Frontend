"use client";

import { useEffect, useState } from "react";
import OpsShell, { OpsAlert, OpsPanel } from "@/components/ops/OpsShell";
import { listOwnAssignments } from "@/lib/staff";

export default function VolunteerPage() {
    return (
        <OpsShell title="Volunteer" allowedRoles={["volunteer"]}>
            <VolunteerAssignments />
        </OpsShell>
    );
}

function VolunteerAssignments() {
    const [rows, setRows] = useState<Awaited<ReturnType<typeof listOwnAssignments>>["data"]>([]);
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        void listOwnAssignments()
            .then((result) => setRows(result.data))
            .catch((err: unknown) => setError(err instanceof Error ? err.message : "Could not load assignments."))
            .finally(() => setLoading(false));
    }, []);

    return (
        <OpsPanel title="Your assignments">
            {error && <OpsAlert tone="error">{error}</OpsAlert>}
            {loading && <p role="status">Loading assignments…</p>}
            {!loading && rows.length === 0 && !error && <p>No active assignments yet.</p>}
            <ul className="space-y-3">
                {rows.map((row) => (
                    <li key={row.assignmentId} className="rounded-xl border border-white/10 p-4">
                        <p className="font-semibold">{row.assignmentType.replaceAll("_", " ")}</p>
                        <p className="text-sm text-gray-300">
                            {row.station?.displayName ?? "No station"} · {row.mealService?.mealPeriod ?? "Identity check"}
                        </p>
                    </li>
                ))}
            </ul>
        </OpsPanel>
    );
}

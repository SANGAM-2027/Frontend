"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import OpsShell, { OpsAlert, OpsPanel } from "@/components/ops/OpsShell";
import { PrimaryButton, SecondaryButton, SelectField, TextField } from "@/components/register/FormFields";
import {
    createEdition,
    decideEligibility,
    inviteStaff,
    listAllEligibility,
    type EligibilityRow,
} from "@/lib/staff";

const EDITION_STORAGE = "sangam.admin.editionId";

export default function AdminPage() {
    return (
        <OpsShell title="Administrator" allowedRoles={["system_administrator"]}>
            <AdminConsole />
        </OpsShell>
    );
}

function AdminConsole() {
    const [editionId, setEditionId] = useState("");
    const [editionKey, setEditionKey] = useState("sangam-2026");
    const [displayName, setDisplayName] = useState("Sangam 2026");
    const [inviteEmail, setInviteEmail] = useState("");
    const [inviteLink, setInviteLink] = useState<string | null>(null);
    const [eligibility, setEligibility] = useState("");
    const [search, setSearch] = useState("");
    const [rows, setRows] = useState<EligibilityRow[]>([]);
    const [loaded, setLoaded] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [status, setStatus] = useState<string | null>(null);
    const [busy, setBusy] = useState(false);

    useEffect(() => {
        const saved = sessionStorage.getItem(EDITION_STORAGE);
        if (saved) setEditionId(saved);
    }, []);

    function rememberEdition(id: string) {
        setEditionId(id);
        sessionStorage.setItem(EDITION_STORAGE, id);
    }

    const loadQueue = useCallback(async (id: string) => {
        if (!id) return;
        setLoading(true);
        setError(null);
        try {
            setRows(await listAllEligibility(id));
            setLoaded(true);
        } catch (err) {
            setError(err instanceof Error ? err.message : "Could not load registrations.");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        if (/^[0-9a-f-]{36}$/i.test(editionId)) void loadQueue(editionId);
    }, [editionId, loadQueue]);

    const visibleRows = useMemo(() => {
        const term = search.trim().toLowerCase();
        return rows.filter(
            (row) =>
                (!eligibility || row.eligibility === eligibility) &&
                (!term ||
                    row.displayName.toLowerCase().includes(term) ||
                    row.registrationReference.toLowerCase().includes(term) ||
                    (row.sangamId ?? "").toLowerCase().includes(term)),
        );
    }, [rows, eligibility, search]);

    async function onCreateEdition() {
        setBusy(true);
        setError(null);
        try {
            const edition = await createEdition({
                editionKey,
                displayName,
                timeZone: "Asia/Kolkata",
            });
            rememberEdition(edition.id);
            setStatus(`Created edition ${edition.displayName}.`);
        } catch (err) {
            setError(err instanceof Error ? err.message : "Could not create the edition.");
        } finally {
            setBusy(false);
        }
    }

    async function onInvite() {
        setBusy(true);
        setError(null);
        try {
            const result = await inviteStaff({ email: inviteEmail, role: "organizer", editionId });
            const link = `${window.location.origin}/sign-in#invitation=${encodeURIComponent(result.data.invitationToken)}`;
            setInviteLink(link);
            setStatus("Organizer invitation created. Copy the link once; it is not stored.");
        } catch (err) {
            setError(err instanceof Error ? err.message : "Could not create the invitation.");
        } finally {
            setBusy(false);
        }
    }

    async function onDecide(row: EligibilityRow, decision: "eligible" | "denied") {
        setBusy(true);
        setError(null);
        try {
            const result = await decideEligibility(row.registrationId, row.participantId, {
                decision,
                expectedStatus: row.eligibility,
                reasonCode: decision === "eligible" ? "admin_review" : "not_eligible",
            });
            setRows((current) =>
                current.map((item) =>
                    item.registrationId === row.registrationId && item.participantId === row.participantId
                        ? {
                              ...item,
                              eligibility: result.data.eligibility,
                              sangamId: result.data.sangamId,
                              qrCredentialStatus: result.data.qrCredentialStatus,
                              decidedAt: result.data.decidedAt,
                          }
                        : item,
                ),
            );
            setStatus(
                result.data.sangamId
                    ? `${row.displayName} is ${result.data.eligibility}. Sangam ID ${result.data.sangamId}.`
                    : `${row.displayName} is ${result.data.eligibility}.`,
            );
        } catch (err) {
            setError(err instanceof Error ? err.message : "Could not record the eligibility decision.");
        } finally {
            setBusy(false);
        }
    }

    return (
        <>
            {error && <OpsAlert tone="error">{error}</OpsAlert>}
            {status && <OpsAlert tone="status">{status}</OpsAlert>}

            <OpsPanel title="Edition">
                <div className="grid gap-4 md:grid-cols-2">
                    <TextField id="edition-key" label="Edition key" value={editionKey} onChange={setEditionKey} />
                    <TextField id="edition-name" label="Display name" value={displayName} onChange={setDisplayName} />
                    <TextField
                        id="admin-edition-id"
                        label="Edition ID"
                        value={editionId}
                        onChange={rememberEdition}
                        hint="Created editions fill this automatically."
                    />
                </div>
                <div className="mt-4 flex flex-col gap-3 sm:flex-row">
                    <PrimaryButton type="button" disabled={busy} onClick={() => void onCreateEdition()}>
                        Create edition
                    </PrimaryButton>
                    <SecondaryButton
                        type="button"
                        disabled={busy || loading || !editionId}
                        onClick={() => void loadQueue(editionId)}
                    >
                        {loading ? "Loading registrations…" : "Reload registrations"}
                    </SecondaryButton>
                </div>
            </OpsPanel>

            <OpsPanel title="Invite organizer">
                <TextField id="invite-email" label="Organizer Google email" type="email" value={inviteEmail} onChange={setInviteEmail} />
                <div className="mt-4">
                    <PrimaryButton type="button" disabled={busy || !editionId || !inviteEmail} onClick={() => void onInvite()}>
                        Create invitation
                    </PrimaryButton>
                </div>
                {inviteLink && (
                    <p className="mt-4 break-all text-sm text-gray-200">
                        Invitation link: <span className="font-mono">{inviteLink}</span>
                    </p>
                )}
            </OpsPanel>

            <OpsPanel title={loaded ? `All registrations (${rows.length})` : "All registrations"}>
                <div className="grid gap-4 md:grid-cols-2">
                    <SelectField
                        id="eligibility-filter"
                        label="Eligibility"
                        optional
                        value={eligibility}
                        onChange={setEligibility}
                        options={[
                            { value: "pending", label: "Pending" },
                            { value: "eligible", label: "Eligible" },
                            { value: "denied", label: "Denied" },
                        ]}
                        placeholder="All statuses"
                    />
                    <TextField
                        id="registration-search"
                        label="Search"
                        value={search}
                        onChange={setSearch}
                        hint="Name, registration reference, or Sangam ID."
                    />
                </div>
                <p className="mt-4 text-sm text-gray-300" aria-live="polite">
                    {loading
                        ? "Loading every registration…"
                        : loaded
                          ? `Showing ${visibleRows.length} of ${rows.length} registration${rows.length === 1 ? "" : "s"}.`
                          : "Enter an edition ID to load registrations."}
                </p>
                <div className="mt-4 overflow-x-auto">
                    <table className="min-w-full text-left">
                        <caption className="sr-only">All registrations and their eligibility decisions</caption>
                        <thead>
                            <tr className="border-b border-white/20 text-sm text-gray-300">
                                <th className="px-3 py-2">Name</th>
                                <th className="px-3 py-2">Reference</th>
                                <th className="px-3 py-2">Status</th>
                                <th className="px-3 py-2">Sangam ID</th>
                                <th className="px-3 py-2">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {visibleRows.map((row) => (
                                <tr key={`${row.registrationId}-${row.participantId}`} className="border-b border-white/10">
                                    <td className="px-3 py-3">{row.displayName}</td>
                                    <td className="px-3 py-3 font-mono text-sm">{row.registrationReference}</td>
                                    <td className="px-3 py-3">{row.eligibility}</td>
                                    <td className="px-3 py-3 font-mono">{row.sangamId ?? "—"}</td>
                                    <td className="px-3 py-3">
                                        <div className="flex flex-wrap gap-2">
                                            <PrimaryButton
                                                type="button"
                                                disabled={busy || row.eligibility === "eligible"}
                                                onClick={() => void onDecide(row, "eligible")}
                                            >
                                                Mark eligible
                                            </PrimaryButton>
                                            <SecondaryButton
                                                type="button"
                                                disabled={busy || row.eligibility === "denied"}
                                                onClick={() => void onDecide(row, "denied")}
                                            >
                                                Deny
                                            </SecondaryButton>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    {loaded && visibleRows.length === 0 && (
                        <p className="mt-4 text-gray-300">
                            {rows.length === 0 ? "No registrations yet." : "No registrations match the filters."}
                        </p>
                    )}
                </div>
            </OpsPanel>
        </>
    );
}

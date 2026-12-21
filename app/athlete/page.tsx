"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import OpsShell, { OpsAlert, OpsPanel } from "@/components/ops/OpsShell";
import { SelectField } from "@/components/register/FormFields";
import { useAuth } from "@/components/auth/AuthProvider";
import RegistrationTypeBadge from "@/components/auth/RegistrationTypeBadge";
import { ApiError } from "@/lib/api";
import { apiRequest } from "@/lib/api";
import { fetchCurrentQr } from "@/lib/auth";

export default function AthletePage() {
    return (
        <OpsShell title="Athlete portal" allowedRoles={["participant"]}>
            <AthletePortal />
        </OpsShell>
    );
}

function AthletePortal() {
    const { account } = useAuth();
    const links = account?.participantLinks ?? [];
    const [participantId, setParticipantId] = useState(links[0]?.participantId ?? "");
    // Tagged with the participant it was loaded for, so a stale result is never shown for another profile.
    const [lookup, setLookup] = useState<{
        participantId: string;
        status: string;
        sangamHint?: string;
        error?: string;
    } | null>(null);

    const selected = links.find((link) => link.participantId === participantId) ?? links[0];
    const selectedId = selected?.participantId;
    const current = lookup && lookup.participantId === selectedId ? lookup : null;
    const status = !selected
        ? "No linked registration yet. Sign in with the email used on the registration form."
        : (current?.status ?? "Checking eligibility…");
    const sangamHint = current?.sangamHint ?? "Assigned after an administrator marks you eligible.";
    const error = current?.error ?? null;

    useEffect(() => {
        if (!selectedId) return;
        let cancelled = false;
        const settle = (next: { status: string; sangamHint?: string; error?: string }) => {
            if (!cancelled) setLookup({ participantId: selectedId, ...next });
        };
        const query = links.length > 1 ? { participantId: selectedId } : undefined;
        void fetchCurrentQr(query)
            .then(async () => {
                if (cancelled) return;
                const eligible = "Eligible. Your QR credential is active.";
                settle({ status: eligible });
                try {
                    const idBody = await apiRequest<{ data?: { sangamId?: string | null } }>("/api/v1/participants/me/id", {
                        query,
                    });
                    if (idBody.data?.sangamId) {
                        settle({ status: eligible, sangamHint: idBody.data.sangamId });
                        return;
                    }
                } catch {
                    // The current backend issues the ID at eligibility; this self-read may be absent.
                }
                settle({
                    status: eligible,
                    sangamHint:
                        "Assigned. Open the QR page for your credential. Ask the help desk if you need the printed SGM-2026-XXXX ID.",
                });
            })
            .catch((err: unknown) => {
                if (err instanceof ApiError && err.code === "NOT_ELIGIBLE") {
                    settle({
                        status: "Registration received. Eligibility is still pending.",
                        sangamHint: "A Sangam ID is issued only after an administrator marks you eligible.",
                    });
                    return;
                }
                if (err instanceof ApiError && err.code === "PARTICIPANT_LINK_REQUIRED") {
                    settle({ status: "This account is not linked to a participant registration." });
                    return;
                }
                settle({
                    status: "Checking eligibility…",
                    error: err instanceof Error ? err.message : "Could not load your registration status.",
                });
            });
        return () => {
            cancelled = true;
        };
    }, [links.length, selectedId]);

    return (
        <>
            {error && <OpsAlert tone="error">{error}</OpsAlert>}
            <OpsPanel title="Registration status">
                {links.length > 1 && (
                    <SelectField
                        id="athlete-profile"
                        label="Participant profile"
                        value={selected?.participantId ?? ""}
                        onChange={setParticipantId}
                        options={links.map((link) => ({
                            value: link.participantId,
                            label: `${link.displayName}${link.registrationReference ? ` (${link.registrationReference})` : ""}`,
                        }))}
                    />
                )}
                {selected ? (
                    <div>
                        <div className="mt-4 flex flex-wrap items-center gap-3">
                            <p className="text-2xl font-semibold">{selected.displayName}</p>
                            <RegistrationTypeBadge type={selected.registrationType} teamName={selected.teamName} />
                        </div>
                        <dl className="mt-4 grid gap-4 sm:grid-cols-2">
                            <div>
                                <dt className="text-sm text-gray-400">Registration reference</dt>
                                <dd className="font-mono text-lg">{selected.registrationReference ?? "Not linked"}</dd>
                            </div>
                            <div>
                                <dt className="text-sm text-gray-400">Status</dt>
                                <dd>{status}</dd>
                            </div>
                            <div>
                                <dt className="text-sm text-gray-400">Sangam ID</dt>
                                <dd>{sangamHint}</dd>
                            </div>
                        </dl>
                    </div>
                ) : (
                    <div className="space-y-3">
                        <RegistrationTypeBadge type={null} />
                        <p>{status}</p>
                    </div>
                )}
                <p className="mt-6">
                    <Link
                        href={selected ? `/athlete/qr?participantId=${selected.participantId}` : "/athlete/qr"}
                        className="inline-flex min-h-12 items-center rounded-full bg-[#4ceaee] px-6 py-3 font-bold text-black"
                    >
                        Show QR credential
                    </Link>
                </p>
            </OpsPanel>
        </>
    );
}

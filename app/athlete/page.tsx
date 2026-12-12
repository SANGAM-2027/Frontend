"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import OpsShell, { OpsAlert, OpsPanel } from "@/components/ops/OpsShell";
import { SelectField } from "@/components/register/FormFields";
import { useAuth } from "@/components/auth/AuthProvider";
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
    const [status, setStatus] = useState("Checking eligibility…");
    const [sangamHint, setSangamHint] = useState("Assigned after an administrator marks you eligible.");
    const [error, setError] = useState<string | null>(null);

    const selected = links.find((link) => link.participantId === participantId) ?? links[0];

    useEffect(() => {
        if (!selected) {
            setStatus("No linked registration yet. Sign in with the email used on the registration form.");
            return;
        }
        let cancelled = false;
        setError(null);
        setStatus("Checking eligibility…");
        const query = links.length > 1 ? { participantId: selected.participantId } : undefined;
        void fetchCurrentQr(query)
            .then(async () => {
                if (cancelled) return;
                setStatus("Eligible. Your QR credential is active.");
                try {
                    const idBody = await apiRequest<{ data?: { sangamId?: string | null } }>("/api/v1/participants/me/id", {
                        query,
                    });
                    if (!cancelled && idBody.data?.sangamId) {
                        setSangamHint(idBody.data.sangamId);
                        return;
                    }
                } catch {
                    // The current backend issues the ID at eligibility; this self-read may be absent.
                }
                if (!cancelled) {
                    setSangamHint("Assigned. Open the QR page for your credential. Ask the help desk if you need the printed SGM-2026-XXXX ID.");
                }
            })
            .catch((err: unknown) => {
                if (cancelled) return;
                if (err instanceof ApiError && err.code === "NOT_ELIGIBLE") {
                    setStatus("Registration received. Eligibility is still pending.");
                    setSangamHint("A Sangam ID is issued only after an administrator marks you eligible.");
                    return;
                }
                if (err instanceof ApiError && err.code === "PARTICIPANT_LINK_REQUIRED") {
                    setStatus("This account is not linked to a participant registration.");
                    return;
                }
                setError(err instanceof Error ? err.message : "Could not load your registration status.");
            });
        return () => {
            cancelled = true;
        };
    }, [links.length, selected]);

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
                    <dl className="mt-4 grid gap-4 sm:grid-cols-2">
                        <div>
                            <dt className="text-sm text-gray-400">Name</dt>
                            <dd className="text-lg">{selected.displayName}</dd>
                        </div>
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
                ) : (
                    <p>{status}</p>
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

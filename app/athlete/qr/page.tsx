"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import OpsShell, { OpsAlert, OpsPanel } from "@/components/ops/OpsShell";
import QrCanvas from "@/components/ops/QrCanvas";
import { ApiError } from "@/lib/api";
import { fetchCurrentQr, type CurrentQrCredential } from "@/lib/auth";

export default function AthleteQrPage() {
    return (
        <OpsShell title="QR credential" allowedRoles={["participant"]}>
            <Suspense fallback={<p role="status">Loading QR…</p>}>
                <QrScreen />
            </Suspense>
        </OpsShell>
    );
}

function QrScreen() {
    const searchParams = useSearchParams();
    const participantId = searchParams.get("participantId") ?? undefined;
    const editionId = searchParams.get("editionId") ?? undefined;
    const requestKey = `${participantId ?? ""}|${editionId ?? ""}`;
    // Tagged with the request it answers, so changing the query never shows the previous code.
    const [loaded, setLoaded] = useState<{
        key: string;
        credential: CurrentQrCredential | null;
        error: string | null;
    } | null>(null);
    const current = loaded?.key === requestKey ? loaded : null;
    const credential = current?.credential ?? null;
    const error = current?.error ?? null;

    useEffect(() => {
        let cancelled = false;
        void fetchCurrentQr({ participantId, editionId })
            .then((value) => {
                if (!cancelled) setLoaded({ key: requestKey, credential: value, error: null });
            })
            .catch((err: unknown) => {
                if (cancelled) return;
                const message =
                    err instanceof ApiError && err.code === "NOT_ELIGIBLE"
                        ? "Your QR code will be available after an administrator marks you eligible."
                        : err instanceof Error
                          ? err.message
                          : "Could not load the QR credential.";
                setLoaded({ key: requestKey, credential: null, error: message });
            });
        return () => {
            cancelled = true;
        };
    }, [editionId, participantId, requestKey]);

    return (
        <OpsPanel title="Static QR">
            {error && <OpsAlert tone="error">{error}</OpsAlert>}
            {!error && !credential && <p role="status">Loading your QR credential…</p>}
            {credential && (
                <div className="mx-auto max-w-xl">
                    <div className="mb-6 rounded-xl border border-white/15 bg-white/5 p-5 text-left">
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
                            <div>
                                <p className="text-xs uppercase tracking-widest text-gray-400">Participant</p>
                                <p className="mt-1 text-xl font-bold text-white">{credential.displayName}</p>
                            </div>
                            <span className="rounded-full border border-[#4ceaee]/40 bg-[#4ceaee]/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-[#4ceaee]">
                                Status: Active
                            </span>
                        </div>

                        <dl className="mt-4 grid gap-4 sm:grid-cols-2">
                            <div>
                                <dt className="text-xs uppercase tracking-wider text-gray-400">Sangam ID</dt>
                                <dd className="mt-1 font-mono text-base font-semibold text-[#4ceaee]">
                                    {credential.sangamId ?? "Assigned"}
                                </dd>
                            </div>
                            <div>
                                <dt className="text-xs uppercase tracking-wider text-gray-400">Registration Ref</dt>
                                <dd className="mt-1 font-mono text-base text-white">
                                    {credential.registrationReference ?? "—"}
                                </dd>
                            </div>
                        </dl>

                        <div className="mt-4 border-t border-white/10 pt-3">
                            <p className="text-xs uppercase tracking-wider text-gray-400">Enrolled Events</p>
                            {credential.events.length > 0 ? (
                                <ul className="mt-2 flex flex-wrap gap-2">
                                    {credential.events.map((eventName) => (
                                        <li
                                            key={eventName}
                                            className="rounded-full border border-white/20 bg-black/50 px-3 py-1 text-sm font-medium text-white"
                                        >
                                            {eventName}
                                        </li>
                                    ))}
                                </ul>
                            ) : (
                                <p className="mt-1 text-sm text-gray-300">No enrolled events recorded.</p>
                            )}
                        </div>
                    </div>

                    <div className="text-center">
                        <QrCanvas payload={credential.qrPayload} />
                        <p className="mx-auto mt-6 max-w-xl text-sm text-gray-300">
                            This code stays the same until the credential is reissued. If a volunteer cannot scan it,
                            they can type your Sangam ID or registration reference. Reloading this page shows the same
                            code.
                        </p>
                    </div>
                </div>
            )}

        </OpsPanel>
    );
}

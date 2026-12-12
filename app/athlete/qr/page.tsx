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
                <div className="text-center">
                    <p className="mb-4 text-lg">Status: Active</p>
                    <QrCanvas payload={credential.qrPayload} />
                    <p className="mx-auto mt-6 max-w-xl text-sm text-gray-300">
                        This code stays the same until the credential is reissued. If a volunteer cannot scan it, they
                        can type your Sangam ID or registration reference. Reloading this page shows the same code.
                    </p>
                </div>
            )}
        </OpsPanel>
    );
}

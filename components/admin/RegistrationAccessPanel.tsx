"use client";

import { useEffect, useState } from "react";
import { OpsAlert, OpsPanel } from "@/components/ops/OpsShell";
import { PrimaryButton, SecondaryButton } from "@/components/register/FormFields";
import { REGISTRATION_TYPES } from "@/components/register/registration-model";
import {
    getAdminRegistrationAccess,
    updateRegistrationAccess,
    type AdminRegistrationAccess,
    type AdminRegistrationTypeAccess,
    type RegistrationAccessChange,
} from "@/lib/api";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const dateFormat = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short" });

function formatDate(iso: string | null): string {
    return iso ? dateFormat.format(new Date(iso)) : "Not set";
}

function typeLabel(row: AdminRegistrationTypeAccess): string {
    return REGISTRATION_TYPES.find((t) => t.value === row.registrationType)?.label ?? row.registrationType;
}

export default function RegistrationAccessPanel({ editionId }: { editionId: string }) {
    const validId = UUID_RE.test(editionId.trim()) ? editionId.trim() : "";
    const [access, setAccess] = useState<AdminRegistrationAccess | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [status, setStatus] = useState<string | null>(null);
    const [busy, setBusy] = useState(false);

    useEffect(() => {
        if (!validId) return;
        let cancelled = false;
        getAdminRegistrationAccess(validId)
            .then((result) => {
                if (cancelled) return;
                setAccess(result);
                setError(null);
            })
            .catch((err: unknown) => {
                if (cancelled) return;
                setAccess(null);
                setError(err instanceof Error ? err.message : "Could not load registration access.");
            });
        return () => {
            cancelled = true;
        };
    }, [validId]);

    async function apply(change: RegistrationAccessChange, done: string) {
        if (!validId) return;
        setBusy(true);
        setError(null);
        setStatus(null);
        try {
            setAccess(await updateRegistrationAccess(validId, change));
            setStatus(done);
        } catch (err) {
            setError(err instanceof Error ? err.message : "Could not change registration access.");
        } finally {
            setBusy(false);
        }
    }

    const shown = validId && access?.editionId === validId ? access : null;
    const allOpen = shown?.types.every((t) => t.isOpen) ?? false;
    const allClosed = shown?.types.every((t) => !t.isOpen) ?? false;

    return (
        <OpsPanel title="Registration access">
            {error && <OpsAlert tone="error">{error}</OpsAlert>}
            {status && <OpsAlert tone="status">{status}</OpsAlert>}

            {!validId && <p className="text-gray-300">Enter or create an edition above to manage who can register.</p>}

            {shown && (
                <>
                    <p className="text-gray-200">
                        {shown.editionName}: registration window {formatDate(shown.registrationOpensAt)} to{" "}
                        {formatDate(shown.registrationClosesAt)}.
                    </p>
                    {!shown.publicRegistrationEnabled && (
                        <p className="mt-3 rounded-lg border border-purple-400 p-3 text-purple-200">
                            Online registration is switched off on the server (PUBLIC_REGISTRATION_ENABLED). Nobody can
                            register until it is switched on, whatever is set below.
                        </p>
                    )}
                    {shown.publicRegistrationEnabled && !shown.windowOpen && (
                        <p className="mt-3 rounded-lg border border-purple-400 p-3 text-purple-200">
                            The edition is not inside its registration window, so nobody can register yet. Organizers set
                            the window; the switches below apply once it opens.
                        </p>
                    )}

                    <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                        <PrimaryButton
                            type="button"
                            disabled={busy || allOpen}
                            onClick={() => void apply({ all: true }, "Registration is open for every type.")}
                        >
                            Open all
                        </PrimaryButton>
                        <SecondaryButton
                            type="button"
                            disabled={busy || allClosed}
                            onClick={() => {
                                if (!window.confirm("Close registration for every type? New registrations will be refused.")) return;
                                void apply({ all: false }, "Registration is closed for every type.");
                            }}
                        >
                            Close all
                        </SecondaryButton>
                    </div>

                    <div className="mt-6 overflow-x-auto">
                        <table className="min-w-full text-left">
                            <caption className="sr-only">Open or closed status of each registration type</caption>
                            <thead>
                                <tr className="border-b border-white/20 text-sm text-gray-300">
                                    <th className="px-3 py-2">Registration type</th>
                                    <th className="px-3 py-2">Status</th>
                                    <th className="px-3 py-2">Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {shown.types.map((row) => {
                                    const label = typeLabel(row);
                                    return (
                                        <tr key={row.registrationType} className="border-b border-white/10 align-top">
                                            <td className="px-3 py-3">{label}</td>
                                            <td className="px-3 py-3">
                                                <span
                                                    className={`inline-block rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-wider ${
                                                        row.isOpen ? "border-cyan-400 text-cyan-300" : "border-white/30 text-gray-300"
                                                    }`}
                                                >
                                                    {row.isOpen ? "Open" : "Closed"}
                                                </span>
                                                {row.isDefault && <p className="mt-1 text-xs text-gray-400">Default, not yet changed</p>}
                                            </td>
                                            <td className="px-3 py-3">
                                                <SecondaryButton
                                                    type="button"
                                                    disabled={busy}
                                                    aria-pressed={row.isOpen}
                                                    onClick={() =>
                                                        void apply(
                                                            { types: { [row.registrationType]: !row.isOpen } },
                                                            `${label}: registration ${row.isOpen ? "closed" : "opened"}.`,
                                                        )
                                                    }
                                                >
                                                    {row.isOpen ? "Close" : "Open"}
                                                    <span className="sr-only">: {label}</span>
                                                </SecondaryButton>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </>
            )}
        </OpsPanel>
    );
}

"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { OpsAlert, OpsPanel } from "@/components/ops/OpsShell";
import {
    FieldError,
    PrimaryButton,
    SecondaryButton,
    TextField,
    describedBy,
    errorId,
    hintId,
    inputClass,
} from "@/components/register/FormFields";
import {
    ANNOUNCEMENT_MAX_LENGTH,
    createAnnouncement,
    deleteAnnouncement,
    listAdminAnnouncements,
    updateAnnouncement,
    type AdminAnnouncement,
    type AnnouncementStatus,
} from "@/lib/api";
import { ANNOUNCEMENTS_CHANGED_EVENT, localInputToIso } from "@/lib/announcements";

const STATUS_LABEL: Record<AnnouncementStatus, string> = {
    active: "Active",
    inactive: "Inactive",
    expired: "Expired",
};

const STATUS_CLASS: Record<AnnouncementStatus, string> = {
    active: "border-cyan-400 text-cyan-300",
    inactive: "border-white/30 text-gray-300",
    expired: "border-purple-400 text-purple-300",
};

const dateFormat = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short" });

function formatDate(iso: string | null): string {
    return iso ? dateFormat.format(new Date(iso)) : "Never";
}

function notifyBar() {
    window.dispatchEvent(new Event(ANNOUNCEMENTS_CHANGED_EVENT));
}

export default function AnnouncementsPanel() {
    const [rows, setRows] = useState<AdminAnnouncement[]>([]);
    const [loaded, setLoaded] = useState(false);
    const [message, setMessage] = useState("");
    const [expiresAt, setExpiresAt] = useState("");
    const [messageError, setMessageError] = useState<string | undefined>();
    const [expiryError, setExpiryError] = useState<string | undefined>();
    const [error, setError] = useState<string | null>(null);
    const [status, setStatus] = useState<string | null>(null);
    const [busy, setBusy] = useState(false);

    const load = useCallback(async () => {
        try {
            setRows(await listAdminAnnouncements());
            setLoaded(true);
        } catch (err) {
            setError(err instanceof Error ? err.message : "Could not load announcements.");
        }
    }, []);

    useEffect(() => {
        void load();
    }, [load]);

    async function run(action: () => Promise<void>, fallback: string) {
        setBusy(true);
        setError(null);
        setStatus(null);
        try {
            await action();
            await load();
            notifyBar();
        } catch (err) {
            setError(err instanceof Error ? err.message : fallback);
        } finally {
            setBusy(false);
        }
    }

    async function onPost(event: FormEvent) {
        event.preventDefault();
        const text = message.replace(/\s+/g, " ").trim();
        const expiry = localInputToIso(expiresAt);
        const nextMessageError = !text
            ? "Enter the announcement."
            : text.length > ANNOUNCEMENT_MAX_LENGTH
              ? `Keep it to ${ANNOUNCEMENT_MAX_LENGTH} characters or fewer.`
              : undefined;
        const nextExpiryError =
            expiry === undefined
                ? "Enter a valid date and time."
                : expiry !== null && new Date(expiry).getTime() <= Date.now()
                  ? "Choose a time in the future."
                  : undefined;
        setMessageError(nextMessageError);
        setExpiryError(nextExpiryError);
        if (nextMessageError || nextExpiryError) return;

        await run(async () => {
            await createAnnouncement({ message: text, expiresAt: expiry ?? null });
            setMessage("");
            setExpiresAt("");
            setStatus("Announcement posted. It now shows in the bar for every visitor.");
        }, "Could not post the announcement.");
    }

    function onToggle(row: AdminAnnouncement) {
        void run(async () => {
            const updated = await updateAnnouncement(row.id, { isActive: !row.isActive });
            setStatus(updated.isActive ? "Announcement switched on." : "Announcement switched off.");
        }, "Could not change the announcement.");
    }

    function onDelete(row: AdminAnnouncement) {
        if (!window.confirm(`Delete this announcement?\n\n${row.message}`)) return;
        void run(async () => {
            await deleteAnnouncement(row.id);
            setStatus("Announcement deleted.");
        }, "Could not delete the announcement.");
    }

    const remaining = ANNOUNCEMENT_MAX_LENGTH - message.replace(/\s+/g, " ").trim().length;

    return (
        <OpsPanel title="Announcements">
            {error && <OpsAlert tone="error">{error}</OpsAlert>}
            {status && <OpsAlert tone="status">{status}</OpsAlert>}

            <form onSubmit={(event) => void onPost(event)} noValidate className="grid gap-4 md:grid-cols-[2fr_1fr]">
                <TextField
                    id="announcement-message"
                    label="Message"
                    multiline
                    rows={2}
                    value={message}
                    onChange={setMessage}
                    maxLength={ANNOUNCEMENT_MAX_LENGTH + 20}
                    error={messageError}
                    hint={
                        remaining >= 0
                            ? `Shown on one line in the bar at the top of every page. ${remaining} characters left.`
                            : `Shown on one line in the bar at the top of every page. ${-remaining} characters over.`
                    }
                />
                <div>
                    <label htmlFor="announcement-expiry" className="mb-2 block text-base font-semibold text-white">
                        Expires
                        <span className="ml-2 text-sm font-normal text-gray-400">(optional)</span>
                    </label>
                    <p id={hintId("announcement-expiry")} className="-mt-1 mb-2 text-sm text-gray-300">
                        Your local time. Leave empty to keep it until you switch it off.
                    </p>
                    <input
                        id="announcement-expiry"
                        name="announcement-expiry"
                        type="datetime-local"
                        value={expiresAt}
                        onChange={(event) => setExpiresAt(event.target.value)}
                        aria-invalid={expiryError ? true : undefined}
                        aria-describedby={describedBy(hintId("announcement-expiry"), expiryError && errorId("announcement-expiry"))}
                        className={inputClass(!!expiryError, "[color-scheme:dark]")}
                    />
                    <FieldError id={errorId("announcement-expiry")} message={expiryError} />
                </div>
                <div className="md:col-span-2">
                    <PrimaryButton type="submit" disabled={busy}>
                        Post announcement
                    </PrimaryButton>
                </div>
            </form>

            <div className="mt-8 overflow-x-auto">
                <table className="min-w-full text-left">
                    <caption className="sr-only">Posted announcements, newest first</caption>
                    <thead>
                        <tr className="border-b border-white/20 text-sm text-gray-300">
                            <th className="px-3 py-2">Message</th>
                            <th className="px-3 py-2">Status</th>
                            <th className="px-3 py-2">Expires</th>
                            <th className="px-3 py-2">Posted</th>
                            <th className="px-3 py-2">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {rows.map((row) => (
                            <tr key={row.id} className="border-b border-white/10 align-top">
                                <td className="max-w-md px-3 py-3 break-words">{row.message}</td>
                                <td className="px-3 py-3">
                                    <span
                                        className={`inline-block rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-wider ${STATUS_CLASS[row.status]}`}
                                    >
                                        {STATUS_LABEL[row.status]}
                                    </span>
                                </td>
                                <td className="whitespace-nowrap px-3 py-3 text-sm">{formatDate(row.expiresAt)}</td>
                                <td className="whitespace-nowrap px-3 py-3 text-sm">{formatDate(row.createdAt)}</td>
                                <td className="px-3 py-3">
                                    <div className="flex flex-wrap gap-2">
                                        <SecondaryButton type="button" disabled={busy} onClick={() => onToggle(row)}>
                                            {row.isActive ? "Switch off" : "Switch on"}
                                            <span className="sr-only">: {row.message}</span>
                                        </SecondaryButton>
                                        <SecondaryButton
                                            type="button"
                                            disabled={busy}
                                            onClick={() => onDelete(row)}
                                            className="border-red-400/60 hover:bg-red-950/60"
                                        >
                                            Delete
                                            <span className="sr-only">: {row.message}</span>
                                        </SecondaryButton>
                                    </div>
                                    {row.status === "expired" && row.isActive && (
                                        <p className="mt-2 text-xs text-gray-300">Past its expiry, so hidden from the bar.</p>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {loaded && rows.length === 0 && <p className="mt-4 text-gray-300">No announcements yet.</p>}
            </div>
        </OpsPanel>
    );
}

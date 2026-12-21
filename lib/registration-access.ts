import type { RegistrationAccess, RegistrationType } from "@/lib/api";

const dateFormat = new Intl.DateTimeFormat("en-IN", { dateStyle: "long", timeStyle: "short", timeZone: "Asia/Kolkata" });

/**
 * Types the form should refuse before submit. Empty while the status is unknown (still loading
 * or failed to load): the server checks again on submit.
 */
export function closedRegistrationTypes(access: RegistrationAccess | null): ReadonlySet<RegistrationType> {
    if (!access) return new Set();
    return new Set(access.types.filter((t) => !t.open).map((t) => t.registrationType));
}

/** Page-level notice when no type can be submitted, or null when at least one is open. */
export function registrationAccessNotice(access: RegistrationAccess | null, now = new Date()): string | null {
    if (!access) return null;
    if (access.state === "unavailable") {
        return "Online registration is temporarily unavailable. Please check back later, or contact the Sangam team.";
    }
    if (access.state === "closed") {
        const opens = access.registrationOpensAt ? new Date(access.registrationOpensAt) : null;
        return opens && opens > now
            ? `Registration has not opened yet. It opens on ${dateFormat.format(opens)} (India time).`
            : "Registration is closed right now. Please check back later, or contact the Sangam team.";
    }
    if (access.types.every((t) => !t.open)) {
        return "Registration has not opened for any type yet. Please check back later, or contact the Sangam team.";
    }
    return null;
}

export function closedTypeMessage(label: string): string {
    return `Registration as ${label.toLowerCase()} is not open yet. Choose another type, or check back later.`;
}

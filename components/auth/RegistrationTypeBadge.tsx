import { registrationTypeLabel } from "@/lib/registration-type";

export default function RegistrationTypeBadge({
    type,
    teamName,
    fallback = "Not registered yet",
}: {
    type: string | null | undefined;
    teamName?: string | null;
    /** Shown when there is no registration; pass null to render nothing. */
    fallback?: string | null;
}) {
    const label = registrationTypeLabel(type, teamName);
    if (!label && !fallback) return null;
    return (
        <span
            className={`registration-badge inline-flex max-w-full items-center rounded-full border-2 px-3 py-1 text-sm font-semibold break-words ${
                label ? "border-cyan-300 bg-cyan-300/10 text-cyan-100" : "border-dashed border-gray-400 text-gray-200"
            }`}
        >
            <span className="sr-only">Registration type: </span>
            {label ?? fallback}
        </span>
    );
}

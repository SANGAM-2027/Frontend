const LABELS: Record<string, string> = {
    individual: "Participant",
    team: "Team",
    official: "Referee (Official)",
    escort: "Escort",
    volunteer: "Volunteer",
};

/**
 * Display label for a registration type from `/api/v1/auth/me`. Returns null when the
 * account has no registration (or the backend predates the field), so callers can fall back.
 */
export function registrationTypeLabel(type: string | null | undefined, teamName?: string | null): string | null {
    if (!type) return null;
    const label = LABELS[type] ?? type.charAt(0).toUpperCase() + type.slice(1);
    const team = teamName?.trim();
    return type === "team" && team ? `${label}: ${team}` : label;
}

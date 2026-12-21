import { apiRequest, setCsrfToken } from "@/lib/api";



export type RoleKey = "participant" | "volunteer" | "organizer" | "system_administrator";

export interface AccountRole {
    key: RoleKey | string;
    editionId: string | null;
}

export interface ParticipantLink {
    participantId: string;
    displayName: string;
    registrationReference: string | null;
    /** individual | team | official | escort | volunteer; null or absent when not registered. */
    registrationType?: string | null;
    teamName?: string | null;
    relationship: string;
}

export interface Account {
    userId: string;
    status: string;
    verifiedIdentifiers: { email: boolean };
    roles: AccountRole[];
    participantLinks: ParticipantLink[];
}

export interface CurrentQrCredential {
    credentialId: string;
    status: "active";
    qrPayload: string;
    issuedAt: string;
    displayName: string;
    sangamId: string | null;
    registrationReference: string | null;
    events: string[];
}


export function roleKeys(account: Account | null): string[] {
    return account?.roles.map((role) => role.key) ?? [];
}

export function hasRole(account: Account | null, role: RoleKey): boolean {
    return roleKeys(account).includes(role);
}

export function homePathFor(account: Account): string {
    if (hasRole(account, "system_administrator")) return "/admin";
    if (hasRole(account, "organizer")) return "/organizer";
    if (hasRole(account, "volunteer")) return "/volunteer";
    if (hasRole(account, "participant")) return "/athlete";
    return "/account";
}

export function editionIdsFor(account: Account, role?: RoleKey): string[] {
    const ids = account.roles
        .filter((item) => (role ? item.key === role : true) && item.editionId)
        .map((item) => item.editionId as string);
    return [...new Set(ids)];
}

export async function fetchAccount(): Promise<Account> {
    const body = await apiRequest<{ data: Account; csrfToken?: string }>("/api/v1/auth/me");
    if (body.csrfToken) setCsrfToken(body.csrfToken);
    return body.data;
}

export async function signInWithGoogleToken(idToken: string, invitationToken?: string): Promise<Account> {
    const body = await apiRequest<{ data: Account; csrfToken?: string }>("/api/v1/auth/google", {
        method: "POST",
        body: invitationToken ? { idToken, invitationToken } : { idToken },
        csrf: false,
    });
    if (body.csrfToken) setCsrfToken(body.csrfToken);
    return body.data;
}


export async function claimBootstrap(idToken: string, bootstrapToken: string): Promise<Account> {
    const base = (await import("@/lib/api-config")).requireApiBaseUrl();
    const response = await fetch(`${base}/api/v1/auth/bootstrap`, {
        method: "POST",
        credentials: "include",
        cache: "no-store",
        headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
            "X-Bootstrap-Token": bootstrapToken,
        },
        body: JSON.stringify({ idToken }),
    });
    const data = (await response.json().catch(() => null)) as { data?: Account; detail?: string; message?: string } | null;
    if (!response.ok || !data?.data) {
        throw new Error(data?.detail || data?.message || "Bootstrap sign-in failed.");
    }
    return data.data;
}

export async function logout(): Promise<void> {
    await apiRequest<void>("/api/v1/auth/sessions/current", { method: "DELETE" });
}

export async function fetchCurrentQr(query?: { participantId?: string; editionId?: string }): Promise<CurrentQrCredential> {
    const body = await apiRequest<{ data: CurrentQrCredential }>("/api/v1/participants/me/qr-credentials/current", {
        query,
    });
    return body.data;
}

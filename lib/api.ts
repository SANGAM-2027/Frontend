/**
 * Client-side API helpers for the Sangam website.
 *
 * Calls the NestJS API with session cookies (`credentials: "include"`).
 * Missing configuration or a failed request never returns mock success.
 */

import { requireApiBaseUrl } from "@/lib/api-config";

export type RegistrationType =
    | "individual"
    | "team"
    | "escort"
    | "official"
    | "volunteer";

export type DisabilityCategory =
    | "locomotor"
    | "visual"
    | "hearing-speech"
    | "intellectual-developmental"
    | "multiple"
    | "other";

export type AccessibilityNeed =
    | "wheelchair-access"
    | "sign-language-interpreter"
    | "screen-reader-material"
    | "accessible-accommodation"
    | "escort-required";

export interface TeamMember {
    name: string;
    age: number | null;
    disabilityCategory: DisabilityCategory | "";
}

export interface RegistrationPayload {
    registrationType: RegistrationType;
    personal: {
        fullName: string;
        email: string;
        phone: string;
        institution: string;
        city: string;
        gender?: string;
        age: number;
    };
    /** Not collected for volunteers / officials unless they choose to share it. */
    disability?: {
        category: DisabilityCategory;
        categoryOther?: string;
        udidNumber?: string;
        assistiveDevices?: string;
    };
    accessibility: {
        needs: AccessibilityNeed[];
        notes?: string;
    };
    /** Event ids the participant / team wants to take part in. */
    events: string[];
    team?: {
        name: string;
        members: TeamMember[];
    };
    /** For escorts / companions: the participant they accompany. */
    accompanying?: string;
    emergencyContact: {
        name: string;
        relation: string;
        phone: string;
    };
    consent: {
        informationAccurate: boolean;
        medicalFitness: boolean;
        mediaConsent: boolean;
        dataProcessing: boolean;
    };
}

export interface RegistrationResponse {
    ok: true;
    /** Registration reference id from the backend. */
    id: string;
}

export type ContactMode = "email" | "phone" | "whatsapp" | "sign-language-video";

export interface ContactPayload {
    name: string;
    email: string;
    subject: string;
    message: string;
    preferredContactMode: ContactMode;
    phone?: string;
}

export interface ContactResponse {
    ok: true;
    id: string;
}

export interface FieldProblem {
    field: string;
    code: string;
    message: string;
}

export class ApiError extends Error {
    status: number;
    code?: string;
    retryAfterSeconds?: number;
    retryable: boolean;
    errors: FieldProblem[];

    constructor(
        message: string,
        status: number,
        extras?: {
            code?: string;
            retryAfterSeconds?: number;
            retryable?: boolean;
            errors?: FieldProblem[];
        },
    ) {
        super(message);
        this.name = "ApiError";
        this.status = status;
        this.code = extras?.code;
        this.retryAfterSeconds = extras?.retryAfterSeconds;
        this.retryable = extras?.retryable ?? false;
        this.errors = extras?.errors ?? [];
    }
}

const CSRF_COOKIE = "sangam_csrf";
let memoryCsrfToken: string | undefined;

export function setCsrfToken(token: string | undefined): void {
    memoryCsrfToken = token;
    if (typeof window === "undefined") return;
    try {
        if (token) window.sessionStorage.setItem(CSRF_COOKIE, token);
        else window.sessionStorage.removeItem(CSRF_COOKIE);
    } catch {
        // Ignore storage errors
    }
}

export function newIdempotencyKey(): string {
    return crypto.randomUUID();
}

export function readCsrfToken(): string | undefined {
    if (typeof document !== "undefined" && typeof document.cookie === "string") {
        for (const part of document.cookie.split(";")) {
            const separator = part.indexOf("=");
            if (separator === -1) continue;
            const key = part.slice(0, separator).trim();
            if (key !== CSRF_COOKIE) continue;
            try {
                return decodeURIComponent(part.slice(separator + 1).trim());
            } catch {
                return undefined;
            }
        }
    }
    if (memoryCsrfToken) return memoryCsrfToken;
    if (typeof window !== "undefined") {
        try {
            return window.sessionStorage.getItem(CSRF_COOKIE) ?? undefined;
        } catch {
            return undefined;
        }
    }
    return undefined;
}


function retryAfterSeconds(response: Response): number | undefined {
    const raw = response.headers.get("Retry-After");
    if (!raw) return undefined;
    const seconds = Number(raw);
    return Number.isFinite(seconds) && seconds >= 0 ? seconds : undefined;
}

function messageFromBody(data: unknown, fallback: string): {
    message: string;
    code?: string;
    retryable?: boolean;
    errors?: FieldProblem[];
} {
    if (!data || typeof data !== "object") return { message: fallback };
    const body = data as Record<string, unknown>;
    if (typeof body.detail === "string" && body.detail.trim()) {
        return {
            message: body.detail,
            code: typeof body.code === "string" ? body.code : undefined,
            retryable: body.retryable === true,
            errors: Array.isArray(body.errors) ? (body.errors as FieldProblem[]) : undefined,
        };
    }
    if ("message" in body) {
        const value = body.message;
        const message = Array.isArray(value) ? value.map(String).join(", ") : String(value);
        return { message };
    }
    return { message: fallback };
}

export interface RequestOptions {
    method?: string;
    body?: unknown;
    idempotencyKey?: string;
    csrf?: boolean;
    query?: Record<string, string | number | undefined | null>;
}

function withQuery(path: string, query?: RequestOptions["query"]): string {
    if (!query) return path;
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(query)) {
        if (value === undefined || value === null || value === "") continue;
        params.set(key, String(value));
    }
    const encoded = params.toString();
    return encoded ? `${path}?${encoded}` : path;
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
    const base = requireApiBaseUrl();
    const method = (options.method ?? "GET").toUpperCase();
    const headers: Record<string, string> = { Accept: "application/json" };
    if (options.body !== undefined) headers["Content-Type"] = "application/json";
    if (options.idempotencyKey) headers["Idempotency-Key"] = options.idempotencyKey;
    const needsCsrf = options.csrf ?? !["GET", "HEAD"].includes(method);
    if (needsCsrf) {
        const csrf = readCsrfToken();
        if (csrf) headers["X-CSRF-Token"] = csrf;
    }

    let response: Response;
    try {
        response = await fetch(`${base}${withQuery(path, options.query)}`, {
            method,
            headers,
            credentials: "include",
            cache: "no-store",
            body: options.body === undefined ? undefined : JSON.stringify(options.body),
        });
    } catch {
        throw new ApiError("The server could not be reached. Check your connection and try again.", 0, {
            retryable: true,
        });
    }

    if (response.status === 204) return undefined as T;

    let data: unknown = null;
    const text = await response.text();
    if (text) {
        try {
            data = JSON.parse(text) as unknown;
        } catch {
            data = null;
        }
    }

    if (!response.ok) {
        const parsed = messageFromBody(data, `Request failed (${response.status})`);
        const wait = retryAfterSeconds(response);
        let message = parsed.message;
        if (response.status === 429) {
            message = wait
                ? `${parsed.message} Try again in ${wait} second${wait === 1 ? "" : "s"}.`
                : parsed.message;
        }
        throw new ApiError(message, response.status, {
            code: parsed.code,
            retryAfterSeconds: wait,
            retryable: parsed.retryable ?? (response.status === 429 || response.status >= 500),
            errors: parsed.errors,
        });
    }

    return data as T;
}

export async function submitRegistration(
    data: RegistrationPayload,
    idempotencyKey: string,
): Promise<RegistrationResponse> {
    const result = await apiRequest<RegistrationResponse>("/registrations", {
        method: "POST",
        body: data,
        idempotencyKey,
        csrf: false,
    });
    if (!result || result.ok !== true || typeof result.id !== "string" || !result.id) {
        throw new ApiError("Registration is temporarily unavailable.", 503, { retryable: true });
    }
    return { ok: true, id: result.id };
}

/**
 * `open`: registration is inside its window. `closed`: not yet open, or already closed.
 * `unavailable`: online registration is switched off on the server.
 */
export type RegistrationAccessState = "open" | "closed" | "unavailable";

export interface RegistrationAccess {
    state: RegistrationAccessState;
    registrationOpensAt: string | null;
    registrationClosesAt: string | null;
    /** `open` is true only when a submission of that type would be accepted now. */
    types: { registrationType: RegistrationType; open: boolean }[];
}

export interface AdminRegistrationTypeAccess {
    registrationType: RegistrationType;
    isOpen: boolean;
    /** No switch saved yet; the default applies (only individual open). */
    isDefault: boolean;
    updatedAt: string | null;
    updatedByUserId: string | null;
}

export interface AdminRegistrationAccess {
    editionId: string;
    editionName: string;
    editionStatus: string;
    registrationOpensAt: string | null;
    registrationClosesAt: string | null;
    /** The edition is active and inside its registration window. */
    windowOpen: boolean;
    /** Online registration is switched on on the server. */
    publicRegistrationEnabled: boolean;
    types: AdminRegistrationTypeAccess[];
}

export type RegistrationAccessChange =
    | { all: boolean }
    | { types: Partial<Record<RegistrationType, boolean>> };

/** Public: which registration types the form can submit right now. */
export async function fetchRegistrationAccess(): Promise<RegistrationAccess> {
    const result = await apiRequest<{ data: RegistrationAccess }>("/api/v1/registration-access", { csrf: false });
    return result.data;
}

export async function getAdminRegistrationAccess(editionId: string): Promise<AdminRegistrationAccess> {
    const result = await apiRequest<{ data: AdminRegistrationAccess }>(
        `/api/v1/admin/editions/${encodeURIComponent(editionId)}/registration-access`,
    );
    return result.data;
}

export async function updateRegistrationAccess(
    editionId: string,
    change: RegistrationAccessChange,
): Promise<AdminRegistrationAccess> {
    const result = await apiRequest<{ data: AdminRegistrationAccess }>(
        `/api/v1/admin/editions/${encodeURIComponent(editionId)}/registration-access`,
        { method: "PATCH", body: change },
    );
    return result.data;
}

export const ANNOUNCEMENT_MAX_LENGTH = 280;

export interface Announcement {
    id: string;
    message: string;
    /** ISO timestamp, or null when the announcement does not expire. */
    expiresAt: string | null;
    createdAt: string;
}

export type AnnouncementStatus = "active" | "inactive" | "expired";

export interface AdminAnnouncement extends Announcement {
    isActive: boolean;
    status: AnnouncementStatus;
    createdByUserId: string | null;
    updatedAt: string;
}

export interface AnnouncementInput {
    message: string;
    isActive?: boolean;
    /** ISO timestamp with offset; must be in the future. */
    expiresAt?: string | null;
}

/** Public: what the marquee shows right now, newest first. */
export async function fetchActiveAnnouncements(): Promise<Announcement[]> {
    const result = await apiRequest<{ data: Announcement[] }>("/api/v1/announcements/active", { csrf: false });
    return Array.isArray(result?.data) ? result.data : [];
}

export async function listAdminAnnouncements(): Promise<AdminAnnouncement[]> {
    const result = await apiRequest<{ data: AdminAnnouncement[] }>("/api/v1/admin/announcements");
    return result.data;
}

export async function createAnnouncement(input: AnnouncementInput): Promise<AdminAnnouncement> {
    const result = await apiRequest<{ data: AdminAnnouncement }>("/api/v1/admin/announcements", {
        method: "POST",
        body: input,
    });
    return result.data;
}

export async function updateAnnouncement(
    id: string,
    changes: Partial<AnnouncementInput>,
): Promise<AdminAnnouncement> {
    const result = await apiRequest<{ data: AdminAnnouncement }>(
        `/api/v1/admin/announcements/${encodeURIComponent(id)}`,
        { method: "PATCH", body: changes },
    );
    return result.data;
}

export async function deleteAnnouncement(id: string): Promise<void> {
    await apiRequest<void>(`/api/v1/admin/announcements/${encodeURIComponent(id)}`, { method: "DELETE" });
}

export async function submitContact(data: ContactPayload): Promise<ContactResponse> {
    const result = await apiRequest<ContactResponse>("/contact", {
        method: "POST",
        body: data,
        csrf: false,
    });
    if (!result || result.ok !== true || typeof result.id !== "string" || !result.id) {
        throw new ApiError("The contact form is temporarily unavailable.", 503, { retryable: true });
    }
    return { ok: true, id: result.id };
}

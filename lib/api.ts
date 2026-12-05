/**
 * Client-side API helpers for the Sangam website.
 *
 * The backend (NestJS + Postgres on Neon) is not live yet. When
 * NEXT_PUBLIC_API_URL is set, these helpers POST to it; otherwise they log a
 * warning and resolve with a mock success so the UI can be built and tested.
 */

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
    | "escort-required"
    | "dietary-needs";

export type FoodPreference = "veg" | "non-veg" | "jain" | "other";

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
    food: {
        preference: FoodPreference;
        other?: string;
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
    /** Registration reference id from the backend (mocked when no backend). */
    id: string;
    mock?: boolean;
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
    mock?: boolean;
}

export class ApiError extends Error {
    status: number;
    constructor(message: string, status: number) {
        super(message);
        this.name = "ApiError";
        this.status = status;
    }
}

const API_URL = process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "");

function mockId(prefix: string): string {
    return `${prefix}-${Date.now().toString(36).toUpperCase()}`;
}

async function postJson<T>(path: string, body: unknown): Promise<T> {
    const res = await fetch(`${API_URL}${path}`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(body),
    });
    if (!res.ok) {
        let message = `Request failed (${res.status})`;
        try {
            const data: unknown = await res.json();
            if (data && typeof data === "object" && "message" in data) {
                const m = (data as { message: unknown }).message;
                message = Array.isArray(m) ? m.join(", ") : String(m);
            }
        } catch {
            // ignore non-JSON error bodies
        }
        throw new ApiError(message, res.status);
    }
    return (await res.json()) as T;
}

export async function submitRegistration(
    data: RegistrationPayload,
): Promise<RegistrationResponse> {
    if (!API_URL) {
        console.warn(
            "[sangam] NEXT_PUBLIC_API_URL is not set; registration was not sent. Returning a mock success.",
            data,
        );
        await new Promise((r) => setTimeout(r, 600));
        return { ok: true, id: mockId("SANGAM"), mock: true };
    }
    return postJson<RegistrationResponse>("/registrations", data);
}

export async function submitContact(data: ContactPayload): Promise<ContactResponse> {
    if (!API_URL) {
        console.warn(
            "[sangam] NEXT_PUBLIC_API_URL is not set; contact message was not sent. Returning a mock success.",
            data,
        );
        await new Promise((r) => setTimeout(r, 600));
        return { ok: true, id: mockId("MSG"), mock: true };
    }
    return postJson<ContactResponse>("/contact", data);
}

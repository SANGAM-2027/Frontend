/**
 * Browser API origin for the NestJS backend.
 *
 * Next.js inlines NEXT_PUBLIC_* at build time. VITE_API_BASE_URL is copied onto
 * NEXT_PUBLIC_API_URL in next.config.ts so either name works.
 *
 * Local default is the backend's PORT default (3001). Override with
 * NEXT_PUBLIC_API_URL when the API listens elsewhere, including port 3000.
 */

const DEFAULT_DEV_API_URL = "http://localhost:3001";

function trimSlash(value: string): string {
    return value.replace(/\/+$/, "");
}

export function apiBaseUrl(): string {
    const configured =
        process.env.NEXT_PUBLIC_API_URL ||
        process.env.NEXT_PUBLIC_API_BASE_URL ||
        process.env.VITE_API_BASE_URL ||
        "";
    if (configured.trim()) return trimSlash(configured.trim());
    if (process.env.NODE_ENV !== "production") return DEFAULT_DEV_API_URL;
    return "";
}

export function requireApiBaseUrl(): string {
    const base = apiBaseUrl();
    if (!base) {
        throw new Error("The registration server is not configured.");
    }
    return base;
}

export function publicEditionId(): string {
    return (process.env.NEXT_PUBLIC_EDITION_ID || "").trim();
}

export function googleClientId(): string {
    return (process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || "").trim();
}

export function isDevLoginEnabled(): boolean {
    return process.env.NODE_ENV !== "production" || process.env.NEXT_PUBLIC_ENABLE_DEV_LOGIN === "true";
}

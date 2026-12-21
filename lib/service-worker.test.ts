import { readFileSync } from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { describe, expect, it, vi } from "vitest";

const ORIGIN = "https://sangam-iitd.com";
const SW_SOURCE = readFileSync(path.join(__dirname, "..", "public", "sw.js"), "utf8");

type FetchListener = (event: { request: FakeRequest; respondWith: (r: unknown) => void }) => void;
type FakeRequest = { url: string; method: string; mode: string };

function loadWorker() {
    const listeners: Record<string, FetchListener> = {};
    const cache = { match: vi.fn(), put: vi.fn(), keys: vi.fn(async () => []), addAll: vi.fn() };
    const self = {
        location: new URL(ORIGIN),
        addEventListener: (type: string, listener: FetchListener) => {
            listeners[type] = listener;
        },
        skipWaiting: vi.fn(),
        clients: { claim: vi.fn() },
    };
    const caches = { open: vi.fn(async () => cache), match: vi.fn(), keys: vi.fn(async () => []), delete: vi.fn() };
    const fetch = vi.fn(async () => ({ ok: true, type: "basic", clone: () => ({}) }));
    vm.runInNewContext(SW_SOURCE, { self, caches, fetch, URL, Request, Promise });

    function dispatch(url: string, init: Partial<FakeRequest> = {}) {
        const respondWith = vi.fn();
        listeners.fetch({
            request: { url: new URL(url, ORIGIN).href, method: "GET", mode: "cors", ...init },
            respondWith,
        });
        return respondWith.mock.calls.length > 0;
    }

    return { dispatch, cache, fetch };
}

describe("public/sw.js", () => {
    it.each([
        "/api/v1/announcements/active",
        "/api/v1/participants/me/qr-credentials/current",
        "/api/v1/auth/me",
        "/api/dev-login",
        "/auth/google/callback",
        "/auth",
        "https://api.sangam-iitd.com/api/v1/registration-access",
        "https://api.sangam-iitd.com/auth/session",
    ])("never intercepts %s (network-only)", (url) => {
        const { dispatch } = loadWorker();
        expect(dispatch(url)).toBe(false);
        expect(dispatch(url, { mode: "navigate" })).toBe(false);
    });

    it("never intercepts non-GET requests", () => {
        const { dispatch } = loadWorker();
        expect(dispatch("/register", { method: "POST", mode: "navigate" })).toBe(false);
        expect(dispatch("/_next/static/chunks/app.js", { method: "POST" })).toBe(false);
    });

    it("never intercepts cross-origin requests", () => {
        const { dispatch } = loadWorker();
        expect(dispatch("https://accounts.google.com/gsi/client")).toBe(false);
        expect(dispatch("https://fonts.gstatic.com/s/geist.woff2")).toBe(false);
    });

    it("does not cache same-origin data or page requests", () => {
        const { dispatch } = loadWorker();
        expect(dispatch("/athlete?_rsc=abc")).toBe(false);
        expect(dispatch("/logos/sangam_hero_logo_27.png")).toBe(false);
        expect(dispatch("/manifest.webmanifest")).toBe(false);
    });

    it("handles navigations network-first with an offline fallback", async () => {
        const { dispatch, fetch } = loadWorker();
        expect(dispatch("/athlete/qr", { mode: "navigate" })).toBe(true);
        await Promise.resolve();
        expect(fetch).toHaveBeenCalledTimes(1);
    });

    it("caches content-hashed build assets and PWA icons", () => {
        const { dispatch } = loadWorker();
        expect(dispatch("/_next/static/chunks/app-123abc.js")).toBe(true);
        expect(dispatch("/icons/pwa/icon-192.png")).toBe(true);
    });
});

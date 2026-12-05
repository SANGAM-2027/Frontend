"use client";

import { useSyncExternalStore } from "react";
import {
    type A11ySettings,
    DEFAULT_SETTINGS,
    DEFAULT_TEXT_SIZE,
    SETTING_CLASSES,
    TEXT_SIZES,
    TEXT_SIZE_ATTR,
    STORAGE_KEY,
    LETTER_SPACINGS,
    LINE_HEIGHTS,
    LETTER_SPACING_ATTR,
    LINE_HEIGHT_ATTR,
} from "./constants";

export { type A11ySettings, DEFAULT_SETTINGS, DEFAULT_TEXT_SIZE, TEXT_SIZES, LETTER_SPACINGS, LINE_HEIGHTS } from "./constants";

/**
 * Accessibility preferences shared by the AccessibilityToolbar and any
 * component that needs to react to them (e.g. to skip heavy animations).
 *
 * The preferences are applied as classes / data attributes on <html> so the
 * CSS in app/globals.css can do most of the work, and persisted in
 * localStorage (every access wrapped in try/catch: storage may be blocked).
 */

function sanitize(raw: unknown): A11ySettings {
    if (!raw || typeof raw !== "object") return DEFAULT_SETTINGS;
    const r = raw as Record<string, unknown>;
    const step = (v: unknown, length: number, fallback: number) =>
        typeof v === "number" && Number.isInteger(v) ? Math.min(Math.max(v, 0), length - 1) : fallback;
    return {
        textSize: step(r.textSize, TEXT_SIZES.length, DEFAULT_TEXT_SIZE),
        letterSpacing: step(r.letterSpacing, LETTER_SPACINGS.length, 0),
        lineHeight: step(r.lineHeight, LINE_HEIGHTS.length, 0),
        grayscale: r.grayscale === true,
        negativeContrast: r.negativeContrast === true,
        lightBackground: r.lightBackground === true,
        bigCursor: r.bigCursor === true,
        readingMask: r.readingMask === true,
        readingGuide: r.readingGuide === true,
        highContrast: r.highContrast === true,
        readableFont: r.readableFont === true,
        underlineLinks: r.underlineLinks === true,
        reduceMotion: r.reduceMotion === true,
    };
}

function readStorage(): A11ySettings {
    try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        return raw ? sanitize(JSON.parse(raw)) : DEFAULT_SETTINGS;
    } catch {
        return DEFAULT_SETTINGS;
    }
}

export function applyToDocument(s: A11ySettings) {
    const el = document.documentElement;
    (Object.keys(SETTING_CLASSES) as (keyof typeof SETTING_CLASSES)[]).forEach((key) => {
        el.classList.toggle(SETTING_CLASSES[key], s[key]);
    });
    el.setAttribute(TEXT_SIZE_ATTR, String(s.textSize));
    el.setAttribute(LETTER_SPACING_ATTR, String(s.letterSpacing));
    el.setAttribute(LINE_HEIGHT_ATTR, String(s.lineHeight));
}

let current: A11ySettings | null = null;
const listeners = new Set<() => void>();

function getSnapshot(): A11ySettings {
    if (current === null) current = readStorage();
    return current;
}

function getServerSnapshot(): A11ySettings {
    return DEFAULT_SETTINGS;
}

function subscribe(listener: () => void) {
    listeners.add(listener);
    return () => {
        listeners.delete(listener);
    };
}

export function updateSettings(patch: Partial<A11ySettings>) {
    const next = sanitize({ ...getSnapshot(), ...patch });
    current = next;
    try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
        // Storage unavailable (private mode, blocked): keep the in-memory value.
    }
    applyToDocument(next);
    listeners.forEach((l) => l());
}

export function resetSettings() {
    current = DEFAULT_SETTINGS;
    try {
        window.localStorage.removeItem(STORAGE_KEY);
    } catch {
        // ignore
    }
    applyToDocument(DEFAULT_SETTINGS);
    listeners.forEach((l) => l());
}

export function useA11ySettings(): A11ySettings {
    return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

function subscribeReducedMotion(listener: () => void) {
    if (typeof window === "undefined" || !window.matchMedia) return () => {};
    const mq = window.matchMedia(REDUCED_MOTION_QUERY);
    mq.addEventListener("change", listener);
    return () => mq.removeEventListener("change", listener);
}

function getReducedMotionSnapshot() {
    return typeof window !== "undefined" && !!window.matchMedia && window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

/** True when the OS asks for reduced motion. */
export function usePrefersReducedMotion(): boolean {
    return useSyncExternalStore(subscribeReducedMotion, getReducedMotionSnapshot, () => false);
}

/**
 * True when motion should be reduced, either because of the OS setting or the
 * toolbar's "Reduce motion" toggle. Components use this to skip loaders,
 * particles, shooting stars and WebGL effects and render static fallbacks.
 */
export function useReduceMotion(): boolean {
    const settings = useA11ySettings();
    const prefers = usePrefersReducedMotion();
    return settings.reduceMotion || prefers;
}

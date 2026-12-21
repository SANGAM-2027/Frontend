"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Accessibility, X, RotateCcw } from "lucide-react";
import ReadingAids from "@/components/a11y/ReadingAids";
import {
    A11ySettings,
    DEFAULT_TEXT_SIZE,
    TEXT_SIZES,
    LETTER_SPACINGS,
    LINE_HEIGHTS,
    resetSettings,
    updateSettings,
    useA11ySettings,
} from "@/components/a11y/settings";

type ToggleKey = Exclude<keyof A11ySettings, "textSize" | "letterSpacing" | "lineHeight">;
type Toggle = { key: ToggleKey; label: string; description: string };

const GROUPS: { title: string; toggles: Toggle[] }[] = [
    {
        title: "Visual options",
        toggles: [
            { key: "highContrast", label: "High contrast", description: "Black background, white text, yellow links" },
            { key: "lightBackground", label: "Light background", description: "White background with dark text" },
            { key: "negativeContrast", label: "Negative contrast", description: "Invert all colours" },
            { key: "grayscale", label: "Grayscale", description: "Show everything in shades of grey" },
        ],
    },
    {
        title: "Reading aids",
        toggles: [
            { key: "readableFont", label: "Readable font", description: "Dyslexia-friendly font with wider spacing" },
            { key: "underlineLinks", label: "Underline links", description: "Make every link underlined" },
            { key: "bigCursor", label: "Big cursor", description: "Larger mouse pointer" },
            { key: "readingMask", label: "Reading mask", description: "Dim the page except where you are reading" },
            { key: "readingGuide", label: "Reading guide", description: "A line that follows your pointer or focus" },
            { key: "reduceMotion", label: "Reduce motion", description: "Stop animations, particles and the intro loader" },
        ],
    },
];

/** Turning one of these on turns the other off: they set conflicting colours. */
const EXCLUSIVE: Partial<Record<ToggleKey, ToggleKey>> = {
    highContrast: "lightBackground",
    lightBackground: "highContrast",
};

function Slider({ label, value, max, text, onChange }: { label: string; value: number; max: number; text: string; onChange: (v: number) => void }) {
    return (
        <label className="mb-3 block text-sm font-semibold">
            <span className="flex justify-between">
                {label}
                <span aria-hidden="true" className="font-normal text-neutral-300">{text}</span>
            </span>
            <input
                type="range"
                min={0}
                max={max}
                step={1}
                value={value}
                aria-valuetext={text}
                onChange={(e) => onChange(Number(e.target.value))}
                className="mt-1 w-full accent-blue-500"
            />
        </label>
    );
}

export default function AccessibilityToolbar() {
    const settings = useA11ySettings();
    const [open, setOpen] = useState(false);
    const buttonRef = useRef<HTMLButtonElement>(null);
    const panelRef = useRef<HTMLDivElement>(null);
    const headingId = "a11y-panel-heading";
    const panelId = "a11y-panel";
    const textSizeLabelId = "a11y-text-size-label";

    const close = useCallback((returnFocus: boolean) => {
        setOpen(false);
        if (returnFocus) buttonRef.current?.focus();
    }, []);

    // Move focus into the panel when it opens.
    useEffect(() => {
        if (open) {
            const first = panelRef.current?.querySelector<HTMLElement>("button:not([disabled])");
            first?.focus();
        }
    }, [open]);

    // Esc closes (focus returns to the trigger); clicking outside closes.
    useEffect(() => {
        if (!open) return;
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape") {
                e.preventDefault();
                close(true);
            }
        };
        const onPointerDown = (e: PointerEvent) => {
            const target = e.target as Node;
            if (panelRef.current?.contains(target) || buttonRef.current?.contains(target)) return;
            close(false);
        };
        document.addEventListener("keydown", onKeyDown);
        document.addEventListener("pointerdown", onPointerDown);
        return () => {
            document.removeEventListener("keydown", onKeyDown);
            document.removeEventListener("pointerdown", onPointerDown);
        };
    }, [open, close]);

    const setTextSize = (size: number) => updateSettings({ textSize: size });
    const toggle = (key: ToggleKey) => {
        const patch: Partial<A11ySettings> = { [key]: !settings[key] };
        const other = EXCLUSIVE[key];
        if (other && !settings[key]) patch[other] = false;
        updateSettings(patch);
    };
    const percent = TEXT_SIZES[settings.textSize];

    return (
        <>
        <ReadingAids mask={settings.readingMask} guide={settings.readingGuide} />
        <div className="a11y-toolbar fixed bottom-[calc(5.25rem+env(safe-area-inset-bottom))] md:bottom-4 left-4 z-[70] font-sans" data-a11y-toolbar>
            <button
                ref={buttonRef}
                type="button"
                onClick={() => setOpen((o) => !o)}
                aria-expanded={open}
                aria-controls={panelId}
                aria-label="Accessibility options"
                title="Accessibility options"
                className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-white bg-blue-700 text-white shadow-lg shadow-black/50 hover:bg-blue-600"
            >
                <Accessibility className="h-7 w-7" aria-hidden="true" />
            </button>

            <div
                ref={panelRef}
                id={panelId}
                role="dialog"
                aria-modal="false"
                aria-labelledby={headingId}
                hidden={!open}
                className="absolute bottom-16 left-0 w-[min(20rem,calc(100vw-2rem))] max-h-[calc(100dvh-var(--announcement-h,0px)-11rem-env(safe-area-inset-bottom))] md:max-h-[calc(100vh-6rem)] overflow-y-auto rounded-2xl border border-white/30 bg-neutral-950 p-4 text-white shadow-2xl shadow-black/70"
            >
                <div className="mb-3 flex items-center justify-between">
                    <h2 id={headingId} className="text-base font-bold">
                        Accessibility
                    </h2>
                    <button
                        type="button"
                        onClick={() => close(true)}
                        aria-label="Close accessibility options"
                        className="rounded-full p-1 text-white hover:bg-white/10"
                    >
                        <X className="h-5 w-5" aria-hidden="true" />
                    </button>
                </div>

                <div role="group" aria-labelledby={textSizeLabelId} className="mb-4">
                    <p id={textSizeLabelId} className="mb-2 text-sm font-semibold">
                        Text size <span className="font-normal text-neutral-300" aria-live="polite">({percent}%)</span>
                    </p>
                    <div className="grid grid-cols-3 gap-2">
                        <button
                            type="button"
                            onClick={() => setTextSize(settings.textSize - 1)}
                            disabled={settings.textSize <= 0}
                            aria-label="Decrease text size"
                            className="a11y-option rounded-lg border border-white/30 py-2 text-sm font-bold hover:bg-white/10 disabled:opacity-40"
                        >
                            A-
                        </button>
                        <button
                            type="button"
                            onClick={() => setTextSize(DEFAULT_TEXT_SIZE)}
                            aria-label="Default text size"
                            aria-pressed={settings.textSize === DEFAULT_TEXT_SIZE}
                            className="a11y-option rounded-lg border border-white/30 py-2 text-base font-bold hover:bg-white/10 aria-pressed:bg-blue-700"
                        >
                            A
                        </button>
                        <button
                            type="button"
                            onClick={() => setTextSize(settings.textSize + 1)}
                            disabled={settings.textSize >= TEXT_SIZES.length - 1}
                            aria-label="Increase text size"
                            className="a11y-option rounded-lg border border-white/30 py-2 text-lg font-bold hover:bg-white/10 disabled:opacity-40"
                        >
                            A+
                        </button>
                    </div>
                </div>

                <Slider
                    label="Letter spacing"
                    value={settings.letterSpacing}
                    max={LETTER_SPACINGS.length - 1}
                    text={`${LETTER_SPACINGS[settings.letterSpacing]}px`}
                    onChange={(v) => updateSettings({ letterSpacing: v })}
                />
                <Slider
                    label="Line height"
                    value={settings.lineHeight}
                    max={LINE_HEIGHTS.length - 1}
                    text={LINE_HEIGHTS[settings.lineHeight] ? `${LINE_HEIGHTS[settings.lineHeight]}x` : "Default"}
                    onChange={(v) => updateSettings({ lineHeight: v })}
                />

                {GROUPS.map(({ title, toggles }) => (
                    <div key={title}>
                        <h3 className="mb-2 mt-4 text-sm font-bold text-blue-300">{title}</h3>
                    <ul className="space-y-2">
                        {toggles.map(({ key, label, description }) => {
                            const on = settings[key];
                            return (
                                <li key={key}>
                                    <button
                                        type="button"
                                        role="switch"
                                        aria-checked={on}
                                        onClick={() => toggle(key)}
                                        className="a11y-option flex w-full items-center justify-between gap-3 rounded-lg border border-white/30 px-3 py-2 text-left hover:bg-white/10"
                                    >
                                        <span>
                                            <span className="block text-sm font-semibold">{label}</span>
                                            <span className="block text-xs text-neutral-300">{description}</span>
                                        </span>
                                        <span
                                            aria-hidden="true"
                                            className={`relative h-6 w-11 shrink-0 rounded-full border-2 border-white ${on ? "bg-blue-600" : "bg-neutral-700"}`}
                                        >
                                            <span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white ${on ? "left-[1.375rem]" : "left-0.5"}`} />
                                        </span>
                                    </button>
                                </li>
                            );
                        })}
                    </ul>
                    </div>
                ))}

                <button
                    type="button"
                    onClick={resetSettings}
                    className="a11y-option mt-4 flex w-full items-center justify-center gap-2 rounded-lg border border-white/30 py-2 text-sm font-semibold hover:bg-white/10"
                >
                    <RotateCcw className="h-4 w-4" aria-hidden="true" />
                    Reset all settings
                </button>
                <Link
                    href="/screen-reader"
                    onClick={() => close(false)}
                    className="mt-3 block text-center text-sm text-blue-300 underline underline-offset-4"
                >
                    Screen reader access
                </Link>
            </div>
        </div>
        </>
    );
}

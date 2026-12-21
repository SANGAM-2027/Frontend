"use client";

import { Megaphone, Pause, X } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { fetchActiveAnnouncements, type Announcement } from "@/lib/api";
import {
    ANNOUNCEMENTS_CHANGED_EVENT,
    DISMISSED_ANNOUNCEMENTS_KEY,
    dismissAll,
    marqueeDurationSeconds,
    parseDismissed,
    visibleAnnouncements,
} from "@/lib/announcements";

const POLL_INTERVAL_MS = 60_000;
/** Set on <html> while the bar is shown; the navbar and #main-content move down by it. */
const HEIGHT_VARIABLE = "--announcement-h";

function readDismissed(): Set<string> {
    if (typeof window === "undefined") return new Set();
    try {
        return parseDismissed(window.sessionStorage.getItem(DISMISSED_ANNOUNCEMENTS_KEY));
    } catch {
        // Storage can be blocked; dismissals then last until the page reloads.
        return new Set();
    }
}

/**
 * Site-wide announcement bar, fixed above the navbar. Renders nothing when there
 * is nothing to show. With reduced motion (OS setting or the toolbar toggle) the
 * messages are listed statically instead of scrolling; see globals.css.
 */
export default function AnnouncementMarquee() {
    const [announcements, setAnnouncements] = useState<Announcement[]>([]);
    // Nothing renders until the first fetch returns, so reading storage here cannot cause a hydration mismatch.
    const [dismissed, setDismissed] = useState<Set<string>>(readDismissed);
    const [paused, setPaused] = useState(false);
    const [duration, setDuration] = useState(20);
    const barRef = useRef<HTMLDivElement>(null);
    const copyRef = useRef<HTMLSpanElement>(null);

    useEffect(() => {
        let cancelled = false;
        async function load() {
            if (document.visibilityState === "hidden") return;
            try {
                const rows = await fetchActiveAnnouncements();
                if (!cancelled) setAnnouncements(rows);
            } catch {
                // Keep the last list; the bar must never break the page.
            }
        }
        void load();
        const timer = window.setInterval(() => void load(), POLL_INTERVAL_MS);
        const onVisibility = () => {
            if (document.visibilityState === "visible") void load();
        };
        const onChanged = () => void load();
        document.addEventListener("visibilitychange", onVisibility);
        window.addEventListener(ANNOUNCEMENTS_CHANGED_EVENT, onChanged);
        return () => {
            cancelled = true;
            window.clearInterval(timer);
            document.removeEventListener("visibilitychange", onVisibility);
            window.removeEventListener(ANNOUNCEMENTS_CHANGED_EVENT, onChanged);
        };
    }, []);

    const visible = visibleAnnouncements(announcements, dismissed);
    const shown = visible.length > 0;
    const contentKey = visible.map((item) => `${item.id}:${item.message}`).join("|");

    useLayoutEffect(() => {
        const root = document.documentElement;
        const bar = barRef.current;
        if (!shown || !bar) {
            root.style.removeProperty(HEIGHT_VARIABLE);
            return;
        }
        const update = () => {
            root.style.setProperty(HEIGHT_VARIABLE, `${bar.offsetHeight}px`);
            if (copyRef.current) setDuration(marqueeDurationSeconds(copyRef.current.offsetWidth));
        };
        update();
        const observer = new ResizeObserver(update);
        observer.observe(bar);
        if (copyRef.current) observer.observe(copyRef.current);
        return () => {
            observer.disconnect();
            root.style.removeProperty(HEIGHT_VARIABLE);
        };
    }, [shown, contentKey]);

    if (!shown) return null;

    function dismiss() {
        const next = dismissAll(dismissed, visible, announcements);
        try {
            window.sessionStorage.setItem(DISMISSED_ANNOUNCEMENTS_KEY, JSON.stringify([...next]));
        } catch {
            // Ignore storage errors
        }
        setDismissed(next);
    }

    return (
        <div
            ref={barRef}
            role="region"
            aria-label="Announcements"
            data-paused={paused ? "true" : undefined}
            className="announcement-bar fixed inset-x-0 top-0 z-[60] flex items-center gap-2 border-b border-cyan-400/40 bg-black px-3 py-1 md:py-1.5 text-sm text-white sm:gap-3 sm:px-4"
        >
            <span
                aria-hidden="true"
                className="a11y-decor pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-cyan-400 via-purple-500 to-cyan-400"
            />
            <Megaphone className="h-4 w-4 shrink-0 text-cyan-400" aria-hidden="true" />

            <div className="relative min-w-0 flex-1 overflow-hidden py-0.5 md:py-1">
                <ul className="announcement-static">
                    {visible.map((item) => (
                        <li key={item.id}>{item.message}</li>
                    ))}
                </ul>
                <div className="announcement-marquee" aria-hidden="true">
                    <div className="announcement-track" style={{ animationDuration: `${duration}s` }}>
                        {[0, 1].map((copy) => (
                            <span key={copy} ref={copy === 0 ? copyRef : undefined} className="announcement-copy">
                                {visible.map((item) => (
                                    <span key={item.id} className="inline-flex items-center">
                                        <span className="font-medium tracking-wide">{item.message}</span>
                                        <span className="mx-6 text-purple-400">◆</span>
                                    </span>
                                ))}
                            </span>
                        ))}
                    </div>
                </div>
            </div>

            <button
                type="button"
                onClick={() => setPaused((value) => !value)}
                aria-pressed={paused}
                aria-label="Pause announcements"
                className="announcement-pause inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/20 bg-white/5 text-white hover:border-[#4ceaee] hover:text-[#4ceaee] aria-pressed:border-[#4ceaee] aria-pressed:text-[#4ceaee]"
            >
                <Pause className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
                type="button"
                onClick={dismiss}
                aria-label={visible.length === 1 ? "Dismiss announcement" : "Dismiss announcements"}
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/20 bg-white/5 text-white hover:border-[#4ceaee] hover:text-[#4ceaee]"
            >
                <X className="h-4 w-4" aria-hidden="true" />
            </button>
        </div>
    );
}

"use client";

import { useEffect, useState } from "react";

const MASK_HALF = 70;

/**
 * Reading mask and reading guide. Both follow the pointer or finger, and keyboard
 * focus, so they also work without a mouse. They never intercept clicks.
 */
export default function ReadingAids({ mask, guide }: { mask: boolean; guide: boolean }) {
    const [y, setY] = useState(300);

    useEffect(() => {
        if (!mask && !guide) return;
        const onPointer = (e: PointerEvent) => setY(e.clientY);
        const onFocus = (e: FocusEvent) => {
            const rect = (e.target as HTMLElement).getBoundingClientRect?.();
            if (rect) setY(rect.top + rect.height / 2);
        };
        window.addEventListener("pointermove", onPointer);
        window.addEventListener("pointerdown", onPointer);
        document.addEventListener("focusin", onFocus);
        return () => {
            window.removeEventListener("pointermove", onPointer);
            window.removeEventListener("pointerdown", onPointer);
            document.removeEventListener("focusin", onFocus);
        };
    }, [mask, guide]);

    if (!mask && !guide) return null;

    return (
        <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[65]">
            {mask && (
                <>
                    <div className="absolute inset-x-0 top-0 bg-black/70" style={{ height: Math.max(y - MASK_HALF, 0) }} />
                    <div className="absolute inset-x-0 bottom-0 bg-black/70" style={{ top: y + MASK_HALF }} />
                </>
            )}
            {guide && (
                <div className="absolute inset-x-0 h-2 border-y-2 border-black bg-yellow-300" style={{ top: y + 12 }} />
            )}
        </div>
    );
}

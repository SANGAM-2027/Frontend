"use client";

import { AlertTriangle, CheckCircle2, CircleHelp, XCircle } from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";
import type { ScanParticipant, ScanTone } from "@/lib/scanner";

const TONE_STYLES: Record<ScanTone, { panel: string; icon: string; label: string }> = {
    success: { panel: "border-green-400 bg-green-950/70", icon: "text-green-300", label: "Accepted" },
    warning: { panel: "border-amber-400 bg-amber-950/70", icon: "text-amber-300", label: "Stop and check" },
    danger: { panel: "border-red-400 bg-red-950/70", icon: "text-red-300", label: "Not accepted" },
    unconfirmed: { panel: "border-white/50 bg-gray-900", icon: "text-gray-200", label: "Not confirmed" },
};

function ToneIcon({ tone }: { tone: ScanTone }) {
    const className = `h-12 w-12 shrink-0 ${TONE_STYLES[tone].icon}`;
    if (tone === "success") return <CheckCircle2 className={className} aria-hidden="true" />;
    if (tone === "warning") return <AlertTriangle className={className} aria-hidden="true" />;
    if (tone === "danger") return <XCircle className={className} aria-hidden="true" />;
    return <CircleHelp className={className} aria-hidden="true" />;
}

export interface ResultDetail {
    label: string;
    value: string;
}

export default function ScanResultPanel({
    tone,
    heading,
    message,
    participant,
    details = [],
    notice,
    children,
}: {
    tone: ScanTone;
    heading: string;
    message: string;
    participant?: ScanParticipant | null;
    details?: ResultDetail[];
    notice?: ReactNode;
    children?: ReactNode;
}) {
    const headingRef = useRef<HTMLHeadingElement>(null);

    useEffect(() => {
        headingRef.current?.focus();
    }, [heading, message]);

    const style = TONE_STYLES[tone];
    return (
        <section
            aria-labelledby="scan-result-heading"
            data-tone={tone}
            className={`rounded-2xl border-4 p-5 sm:p-6 ${style.panel}`}
        >
            <div className="flex items-start gap-4">
                <ToneIcon tone={tone} />
                <div className="min-w-0">
                    <p className="text-sm font-semibold uppercase tracking-widest text-white/90">{style.label}</p>
                    <h3
                        id="scan-result-heading"
                        ref={headingRef}
                        tabIndex={-1}
                        className="mt-1 text-2xl font-bold text-white focus:outline-none sm:text-3xl"
                    >
                        {heading}
                    </h3>
                    <p className="mt-2 text-base text-white">{message}</p>
                </div>
            </div>

            {participant && (
                <dl className="mt-5 rounded-xl border border-white/20 bg-black/60 p-4">
                    <dt className="text-sm text-gray-300">Name</dt>
                    <dd className="break-words text-2xl font-bold text-white sm:text-3xl">{participant.displayName}</dd>
                    <dt className="mt-3 text-sm text-gray-300">Sangam ID</dt>
                    <dd className="font-mono text-xl font-semibold tracking-wide text-white">
                        {participant.sangamId ?? "Not assigned"}
                    </dd>
                </dl>
            )}

            {details.length > 0 && (
                <dl className="mt-4 grid gap-x-6 gap-y-2 text-base sm:grid-cols-2">
                    {details.map((item) => (
                        <div key={item.label}>
                            <dt className="text-sm text-gray-300">{item.label}</dt>
                            <dd className="font-semibold text-white">{item.value}</dd>
                        </div>
                    ))}
                </dl>
            )}

            {notice && <div className="mt-4 rounded-xl border border-white/30 bg-black/50 p-4 text-base">{notice}</div>}

            {children && <div className="mt-5 flex flex-col gap-3 sm:flex-row">{children}</div>}
        </section>
    );
}

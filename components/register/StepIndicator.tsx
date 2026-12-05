"use client";

import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

interface Step {
    id: string;
    title: string;
}

interface StepIndicatorProps {
    steps: readonly Step[];
    currentIndex: number;
    /** Called when the user chooses to go back to a completed step. */
    onSelect: (index: number) => void;
}

/**
 * Progress through the form. The current step has aria-current="step"; each
 * step's state is given in text (not only colour), and completed steps can be
 * revisited.
 */
export default function StepIndicator({ steps, currentIndex, onSelect }: StepIndicatorProps) {
    return (
        <nav aria-label="Registration progress" className="mb-10">
            <p className="mb-4 text-center text-sm text-gray-300">
                Step {currentIndex + 1} of {steps.length}
            </p>
            <ol className="grid gap-2 sm:gap-3" style={{ gridTemplateColumns: `repeat(${steps.length}, minmax(0, 1fr))` }}>
                {steps.map((step, i) => {
                    const done = i < currentIndex;
                    const current = i === currentIndex;
                    const status = done ? "completed" : current ? "current" : "not started";
                    const content = (
                        <>
                            <span
                                aria-hidden="true"
                                className={cn(
                                    "flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 text-base font-bold",
                                    done && "border-[#4ceaee] bg-[#4ceaee] text-black",
                                    current && "border-[#4ceaee] bg-black text-[#4ceaee] ring-4 ring-cyan-400/30",
                                    !done && !current && "border-dashed border-white/40 text-gray-300",
                                )}
                            >
                                {done ? <Check className="h-5 w-5" strokeWidth={3} /> : i + 1}
                            </span>
                            <span
                                className={cn(
                                    "hidden text-center text-xs leading-tight md:block",
                                    current ? "font-bold text-white underline underline-offset-4" : "text-gray-300",
                                )}
                            >
                                {step.title}
                            </span>
                            <span className="sr-only">
                                Step {i + 1}: {step.title} ({status})
                            </span>
                        </>
                    );
                    return (
                        <li key={step.id} aria-current={current ? "step" : undefined} className="flex justify-center">
                            {done ? (
                                <button
                                    type="button"
                                    onClick={() => onSelect(i)}
                                    className="flex min-h-11 min-w-11 flex-col items-center gap-2 rounded-lg p-1 hover:bg-white/5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4ceaee]"
                                >
                                    {content}
                                </button>
                            ) : (
                                <div className="flex min-h-11 min-w-11 flex-col items-center gap-2 p-1">{content}</div>
                            )}
                        </li>
                    );
                })}
            </ol>
            <p className="mt-4 text-center font-ethnocentric text-base tracking-wide text-[#4ceaee] md:hidden" aria-hidden="true">
                {steps[currentIndex]?.title}
            </p>
        </nav>
    );
}

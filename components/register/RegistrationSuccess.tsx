"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { CheckCircle2, Mail, QrCode, Smartphone, CalendarDays } from "lucide-react";

interface RegistrationSuccessProps {
    name: string;
    email: string;
    referenceId: string;
    mock?: boolean;
    onRegisterAnother: () => void;
}

export default function RegistrationSuccess({
    name,
    email,
    referenceId,
    mock,
    onRegisterAnother,
}: RegistrationSuccessProps) {
    const headingRef = useRef<HTMLHeadingElement>(null);

    useEffect(() => {
        headingRef.current?.focus();
    }, []);

    const steps = [
        {
            icon: <Mail className="h-6 w-6 text-[#4ceaee]" aria-hidden="true" />,
            title: "Confirmation email",
            text: (
                <>
                    You will receive a confirmation email at <strong className="text-white">{email}</strong> with
                    a summary of your registration. Check your spam folder if it does not arrive within a day.
                </>
            ),
        },
        {
            icon: <Smartphone className="h-6 w-6 text-[#4ceaee]" aria-hidden="true" />,
            title: "Install the Sangam app",
            text: "You will receive a link to the Sangam app, which has the schedule, venue navigation, food and live scores.",
        },
        {
            icon: <QrCode className="h-6 w-6 text-[#4ceaee]" aria-hidden="true" />,
            title: "Your QR ID",
            text: "You will receive your personal QR ID through the Sangam app. Show it at the venue for entry, meals and event check-in.",
        },
        {
            icon: <CalendarDays className="h-6 w-6 text-[#4ceaee]" aria-hidden="true" />,
            title: "Accessibility follow-up",
            text: "If you asked for accessibility support, the Office of Accessible Education (OAE) team will contact you before the fest to confirm the arrangements.",
        },
    ];

    return (
        <section aria-labelledby="success-heading" className="text-center">
            <CheckCircle2 className="mx-auto mb-6 h-16 w-16 text-[#4ceaee]" aria-hidden="true" />
            <h2
                id="success-heading"
                ref={headingRef}
                tabIndex={-1}
                className="font-ethnocentric text-2xl tracking-wide text-white focus:outline-none md:text-3xl"
            >
                Registration <span className="text-[#4ceaee]">received</span>
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-lg text-gray-200">
                Thank you, {name}. Your registration for Sangam has been submitted.
            </p>
            <p className="mt-4 inline-block rounded-full border border-white/20 bg-white/5 px-5 py-2 text-base text-gray-200">
                Reference: <span className="font-mono font-bold text-white">{referenceId}</span>
            </p>
            {mock && (
                <p className="mx-auto mt-3 max-w-xl text-sm text-yellow-200">
                    Preview mode: the registration server is not connected yet, so this registration was not saved.
                </p>
            )}

            <h3 className="mt-12 mb-6 font-ethnocentric text-lg tracking-wide text-white">What happens next</h3>
            <ol className="mx-auto grid max-w-3xl gap-4 text-left sm:grid-cols-2">
                {steps.map((s, i) => (
                    <li key={s.title} className="flex gap-4 rounded-xl border border-white/10 bg-black/40 p-5">
                        <span className="shrink-0">{s.icon}</span>
                        <span>
                            <span className="block font-semibold text-white">
                                <span className="sr-only">Step {i + 1}: </span>
                                {s.title}
                            </span>
                            <span className="mt-1 block text-sm leading-relaxed text-gray-300">{s.text}</span>
                        </span>
                    </li>
                ))}
            </ol>

            <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
                <Link
                    href="/events"
                    className="inline-flex min-h-12 items-center justify-center rounded-full bg-[#4ceaee] px-6 py-3 font-bold text-black hover:bg-cyan-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black"
                >
                    Explore events
                </Link>
                <button
                    type="button"
                    onClick={onRegisterAnother}
                    className="inline-flex min-h-12 items-center justify-center rounded-full border border-white/40 bg-white/5 px-6 py-3 font-semibold text-white hover:bg-white/15 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4ceaee]"
                >
                    Register someone else
                </button>
                <Link
                    href="/contact"
                    className="inline-flex min-h-12 items-center justify-center px-4 py-3 text-[#4ceaee] underline underline-offset-4 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4ceaee]"
                >
                    Questions? Contact us
                </Link>
            </div>
        </section>
    );
}

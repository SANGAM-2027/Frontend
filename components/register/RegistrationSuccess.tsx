"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { CheckCircle2, LogIn, QrCode, ShieldCheck } from "lucide-react";

interface RegistrationSuccessProps {
    name: string;
    email: string;
    referenceId: string;
    onRegisterAnother: () => void;
}

export default function RegistrationSuccess({
    name,
    email,
    referenceId,
    onRegisterAnother,
}: RegistrationSuccessProps) {
    const headingRef = useRef<HTMLHeadingElement>(null);

    useEffect(() => {
        headingRef.current?.focus();
    }, []);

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
            <p className="mx-auto mt-6 max-w-xl text-base text-gray-200">
                Registration received. Reference: {referenceId}. Sign in with Google using the email entered on this
                form ({email}) to view your registration. Your digital Sangam ID and QR will be available after an
                administrator marks you eligible.
            </p>

            <ol className="mx-auto mt-10 grid max-w-3xl gap-4 text-left sm:grid-cols-2">
                <li className="flex gap-4 rounded-xl border border-white/10 bg-black/40 p-5">
                    <LogIn className="h-6 w-6 shrink-0 text-[#4ceaee]" aria-hidden="true" />
                    <span>
                        <span className="block font-semibold text-white">Sign in with Google</span>
                        <span className="mt-1 block text-sm leading-relaxed text-gray-300">
                            Use the same email you entered on this form. That links this registration to your account.
                        </span>
                    </span>
                </li>
                <li className="flex gap-4 rounded-xl border border-white/10 bg-black/40 p-5">
                    <QrCode className="h-6 w-6 shrink-0 text-[#4ceaee]" aria-hidden="true" />
                    <span>
                        <span className="block font-semibold text-white">Sangam ID and QR</span>
                        <span className="mt-1 block text-sm leading-relaxed text-gray-300">
                            After eligibility is recorded, your athlete portal shows your Sangam ID status and static QR
                            credential.
                        </span>
                    </span>
                </li>
                <li className="flex gap-4 rounded-xl border border-white/10 bg-black/40 p-5 sm:col-span-2">
                    <ShieldCheck className="h-6 w-6 shrink-0 text-[#4ceaee]" aria-hidden="true" />
                    <span>
                        <span className="block font-semibold text-white">Accessibility support</span>
                        <span className="mt-1 block text-sm leading-relaxed text-gray-300">
                            If you need any support during the fest, contact the Office of Accessible Education (OAE)
                            team through the Contact page before the event so they can arrange it.
                        </span>
                    </span>
                </li>
            </ol>

            <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
                <Link
                    href="/sign-in"
                    className="inline-flex min-h-12 items-center justify-center rounded-full bg-[#4ceaee] px-6 py-3 font-bold text-black hover:bg-cyan-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black"
                >
                    Sign in with Google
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

import type { Metadata } from "next";
import { Suspense } from "react";
import SignInForm from "@/components/auth/SignInForm";

export const metadata: Metadata = {
    title: "Sign in",
    description: "Sign in to Sangam with Google to view your registration, QR credential, or staff tools.",
};

export default function SignInPage() {
    return (
        <div className="min-h-screen bg-black px-4 pt-28 pb-16 text-white">
            <div className="mx-auto max-w-xl rounded-2xl border border-white/10 bg-black p-6 sm:p-8">
                <h1 className="font-ethnocentric text-3xl tracking-wide">
                    Sign <span className="text-[#4ceaee]">in</span>
                </h1>
                <p className="mt-4 text-base text-gray-200">
                    Use the Google account whose verified email matches your registration. Staff and volunteers also
                    paste the invitation token they were given.
                </p>
                <Suspense fallback={<p className="mt-8" role="status">Loading sign-in…</p>}>
                    <SignInForm />
                </Suspense>
            </div>
        </div>
    );
}

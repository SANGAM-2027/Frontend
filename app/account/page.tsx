"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAuth } from "@/components/auth/AuthProvider";
import RegistrationTypeBadge from "@/components/auth/RegistrationTypeBadge";
import { PrimaryButton, SecondaryButton } from "@/components/register/FormFields";
import { hasRole, homePathFor } from "@/lib/auth";

export default function AccountPage() {
    const { account, loading, logout } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (!loading && !account) router.replace("/sign-in?returnTo=/account");
    }, [account, loading, router]);

    if (loading || !account) {
        return (
            <div className="bg-black px-4 pt-28 pb-16 text-white">
                <p role="status">Checking your session…</p>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-black px-4 pt-28 pb-16 text-white">
            <div className="mx-auto max-w-3xl rounded-2xl border border-white/10 p-6">
                <h1 className="font-ethnocentric text-3xl tracking-wide">Your account</h1>
                <p className="mt-4 text-gray-200">Signed in. Roles decide which screens you can open.</p>
                <ul className="mt-6 space-y-2">
                    {account.roles.map((role) => (
                        <li key={`${role.key}-${role.editionId ?? "all"}`} className="rounded-lg border border-white/10 px-4 py-3">
                            <span className="font-semibold">{role.key.replaceAll("_", " ")}</span>
                            {role.editionId ? <span className="ml-2 text-sm text-gray-300">Edition {role.editionId}</span> : null}
                        </li>
                    ))}
                </ul>
                {account.participantLinks.length === 0 && hasRole(account, "participant") && (
                    <p className="mt-6">
                        <RegistrationTypeBadge type={null} />
                    </p>
                )}
                {account.participantLinks.length > 0 && (
                    <div className="mt-6">
                        <h2 className="text-lg font-semibold">Linked registrations</h2>
                        <ul className="mt-3 space-y-2">
                            {account.participantLinks.map((link) => (
                                <li key={link.participantId} className="flex flex-wrap items-center gap-3">
                                    <span>
                                        {link.displayName}
                                        {link.registrationReference ? ` · ${link.registrationReference}` : ""}
                                    </span>
                                    <RegistrationTypeBadge type={link.registrationType} teamName={link.teamName} />
                                </li>
                            ))}
                        </ul>
                    </div>
                )}
                <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                    <PrimaryButton type="button" onClick={() => router.push(homePathFor(account))}>
                        Continue
                    </PrimaryButton>
                    <SecondaryButton
                        type="button"
                        onClick={() => {
                            void logout().then(() => router.push("/"));
                        }}
                    >
                        Sign out
                    </SecondaryButton>
                    <Link href="/" className="inline-flex min-h-12 items-center text-cyan-300 underline underline-offset-4">
                        Back to the website
                    </Link>
                </div>
            </div>
        </div>
    );
}

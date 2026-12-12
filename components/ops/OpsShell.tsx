"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { useAuth } from "@/components/auth/AuthProvider";
import { hasRole, type RoleKey } from "@/lib/auth";

export default function OpsShell({
    title,
    allowedRoles,
    children,
}: {
    title: string;
    allowedRoles: RoleKey[];
    children: ReactNode;
}) {
    const { account, loading } = useAuth();
    const router = useRouter();
    const pathname = usePathname();

    useEffect(() => {
        if (loading) return;
        if (!account) {
            router.replace(`/sign-in?returnTo=${encodeURIComponent(pathname)}`);
            return;
        }
        if (!allowedRoles.some((role) => hasRole(account, role))) {
            router.replace("/account");
        }
    }, [account, allowedRoles, loading, pathname, router]);

    if (loading || !account || !allowedRoles.some((role) => hasRole(account, role))) {
        return (
            <div className="bg-black px-4 pt-28 pb-16 text-white">
                <p className="text-center text-gray-200" role="status">
                    Checking your session…
                </p>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-black px-4 pt-28 pb-16 text-white">
            <div className="mx-auto max-w-6xl">
                <header className="mb-8">
                    <p className="text-sm uppercase tracking-widest text-cyan-300">Sangam operations</p>
                    <h1 className="mt-2 font-ethnocentric text-3xl tracking-wide text-white md:text-4xl">{title}</h1>
                    <nav aria-label="Operations" className="mt-4 flex flex-wrap gap-3 text-sm">
                        <Link className="text-cyan-300 underline underline-offset-4 hover:text-white" href="/account">
                            Account
                        </Link>
                        {hasRole(account, "participant") && (
                            <Link className="text-cyan-300 underline underline-offset-4 hover:text-white" href="/athlete">
                                Athlete portal
                            </Link>
                        )}
                        {hasRole(account, "volunteer") && (
                            <Link className="text-cyan-300 underline underline-offset-4 hover:text-white" href="/volunteer">
                                Volunteer
                            </Link>
                        )}
                        {hasRole(account, "organizer") && (
                            <Link className="text-cyan-300 underline underline-offset-4 hover:text-white" href="/organizer">
                                Organizer
                            </Link>
                        )}
                        {hasRole(account, "system_administrator") && (
                            <Link className="text-cyan-300 underline underline-offset-4 hover:text-white" href="/admin">
                                Admin
                            </Link>
                        )}
                    </nav>
                </header>
                {children}
            </div>
        </div>
    );
}

export function OpsPanel({ title, children }: { title: string; children: ReactNode }) {
    return (
        <section className="mb-8 rounded-2xl border border-white/10 bg-black p-5 sm:p-6">
            <h2 className="mb-4 font-ethnocentric text-xl tracking-wide text-white">{title}</h2>
            {children}
        </section>
    );
}

export function OpsAlert({
    tone,
    children,
}: {
    tone: "error" | "status" | "success";
    children: ReactNode;
}) {
    const classes =
        tone === "error"
            ? "border-red-400 bg-red-950/60 text-white"
            : tone === "success"
              ? "border-white/30 bg-white/5 text-white"
              : "border-white/20 bg-white/5 text-gray-100";
    return (
        <div
            role={tone === "error" ? "alert" : "status"}
            className={`mb-4 rounded-xl border-2 p-4 ${classes}`}
        >
            {children}
        </div>
    );
}

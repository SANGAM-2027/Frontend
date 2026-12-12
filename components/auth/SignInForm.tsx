"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useId, useState } from "react";
import { useAuth } from "@/components/auth/AuthProvider";
import { PrimaryButton, SecondaryButton, TextField } from "@/components/register/FormFields";
import { googleClientId, isDevLoginEnabled } from "@/lib/api-config";
import { claimBootstrap, homePathFor, signInWithGoogleToken } from "@/lib/auth";

declare global {
    interface Window {
        google?: {
            accounts: {
                id: {
                    initialize: (config: { client_id: string; callback: (response: { credential: string }) => void }) => void;
                    renderButton: (element: HTMLElement, options: { theme: string; size: string; text: string; width: number }) => void;
                };
            };
        };
    }
}

function safeReturnTo(value: string | null): string | null {
    if (!value || !value.startsWith("/") || value.startsWith("//")) return null;
    return value;
}

export default function SignInForm() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const { account, setAccount, refresh } = useAuth();
    const googleButtonId = useId();
    const [invitationToken, setInvitationToken] = useState("");
    const [error, setError] = useState<string | null>(null);
    const [busy, setBusy] = useState(false);
    const [devEmail, setDevEmail] = useState("athlete@example.org");
    const [devSub, setDevSub] = useState("dev-athlete-1");
    const [bootstrapToken, setBootstrapToken] = useState("");
    const clientId = googleClientId();
    const showDev = isDevLoginEnabled();

    useEffect(() => {
        if (account) router.replace(safeReturnTo(searchParams.get("returnTo")) ?? homePathFor(account));
    }, [account, router, searchParams]);

    useEffect(() => {
        const hash = window.location.hash;
        if (!hash.startsWith("#invitation=")) return;
        setInvitationToken(decodeURIComponent(hash.slice("#invitation=".length)));
        window.history.replaceState(null, "", `${window.location.pathname}${window.location.search}`);
    }, []);

    useEffect(() => {
        if (!clientId) return;
        const script = document.createElement("script");
        script.src = "https://accounts.google.com/gsi/client";
        script.async = true;
        script.onload = () => {
            const host = document.getElementById(googleButtonId);
            if (!host || !window.google) return;
            window.google.accounts.id.initialize({
                client_id: clientId,
                callback: (response) => {
                    void completeGoogle(response.credential);
                },
            });
            window.google.accounts.id.renderButton(host, {
                theme: "filled_black",
                size: "large",
                text: "signin_with",
                width: 320,
            });
        };
        document.body.appendChild(script);
        return () => {
            script.remove();
        };
        // completeGoogle closes over invitationToken; re-bind when it changes.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [clientId, googleButtonId, invitationToken]);

    async function finish(nextAccount: Awaited<ReturnType<typeof signInWithGoogleToken>>) {
        setAccount(nextAccount);
        await refresh();
        router.replace(safeReturnTo(searchParams.get("returnTo")) ?? homePathFor(nextAccount));
    }

    async function completeGoogle(idToken: string) {
        setBusy(true);
        setError(null);
        try {
            const next = await signInWithGoogleToken(idToken, invitationToken.trim() || undefined);
            await finish(next);
        } catch (err) {
            setError(err instanceof Error ? err.message : "Sign-in failed.");
        } finally {
            setBusy(false);
        }
    }

    async function localLogin(kind: "google" | "bootstrap") {
        setBusy(true);
        setError(null);
        try {
            const minted = await fetch("/api/dev-login", {
                method: "POST",
                headers: { "Content-Type": "application/json", Accept: "application/json" },
                body: JSON.stringify({ email: devEmail, sub: devSub }),
            });
            const payload = (await minted.json()) as { idToken?: string; message?: string };
            if (!minted.ok || !payload.idToken) {
                throw new Error(payload.message || "Could not create a local development token.");
            }
            if (kind === "bootstrap") {
                if (!bootstrapToken.trim()) throw new Error("Enter the bootstrap token.");
                const next = await claimBootstrap(payload.idToken, bootstrapToken.trim());
                await finish(next);
                return;
            }
            const next = await signInWithGoogleToken(payload.idToken, invitationToken.trim() || undefined);
            await finish(next);
        } catch (err) {
            setError(err instanceof Error ? err.message : "Local sign-in failed.");
        } finally {
            setBusy(false);
        }
    }

    return (
        <div className="mt-8 space-y-6">
            {error && (
                <div role="alert" className="rounded-xl border-2 border-red-400 bg-red-950/60 p-4">
                    {error}
                </div>
            )}

            <TextField
                id="invitation-token"
                label="Invitation token"
                optional
                value={invitationToken}
                onChange={setInvitationToken}
                hint="Required for organizer and volunteer invitations. Leave blank for athletes."
            />

            {clientId ? (
                <div>
                    <p className="mb-3 text-sm text-gray-300">Sign in with Google</p>
                    <div id={googleButtonId} />
                </div>
            ) : (
                <p className="text-sm text-gray-300">
                    Google Sign-In is not configured in this environment. Use the local development helper below, or set
                    NEXT_PUBLIC_GOOGLE_CLIENT_ID.
                </p>
            )}

            {showDev && (
                <section className="rounded-xl border border-white/15 p-4" aria-labelledby="dev-login-heading">
                    <h2 id="dev-login-heading" className="text-lg font-semibold">
                        Local development login
                    </h2>
                    <p className="mt-2 text-sm text-gray-300">
                        This helper signs a local ID token for the backend&apos;s development verifier. It is hidden in
                        production.
                    </p>
                    <div className="mt-4 space-y-4">
                        <TextField id="dev-email" label="Verified email" type="email" value={devEmail} onChange={setDevEmail} />
                        <TextField
                            id="dev-sub"
                            label="Google subject"
                            value={devSub}
                            onChange={setDevSub}
                            hint="Must match BOOTSTRAP_ALLOWLISTED_GOOGLE_SUBJECT when claiming the first administrator."
                        />
                        <TextField
                            id="bootstrap-token"
                            label="Bootstrap token"
                            optional
                            value={bootstrapToken}
                            onChange={setBootstrapToken}
                        />
                        <div className="flex flex-col gap-3 sm:flex-row">
                            <PrimaryButton type="button" disabled={busy} onClick={() => void localLogin("google")}>
                                {busy ? "Signing in…" : "Sign in locally"}
                            </PrimaryButton>
                            <SecondaryButton type="button" disabled={busy} onClick={() => void localLogin("bootstrap")}>
                                Claim first administrator
                            </SecondaryButton>
                        </div>
                    </div>
                </section>
            )}
        </div>
    );
}

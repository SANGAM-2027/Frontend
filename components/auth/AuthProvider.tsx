"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { ApiError } from "@/lib/api";
import { fetchAccount, logout as apiLogout, type Account } from "@/lib/auth";

interface AuthState {
    account: Account | null;
    loading: boolean;
    error: string | null;
    refresh: () => Promise<Account | null>;
    setAccount: (account: Account | null) => void;
    logout: () => Promise<void>;
}

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [account, setAccount] = useState<Account | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const refresh = useCallback(async () => {
        try {
            const next = await fetchAccount();
            setAccount(next);
            setError(null);
            return next;
        } catch (err) {
            setAccount(null);
            if (err instanceof ApiError && (err.status === 401 || err.status === 403)) {
                setError(null);
            } else if (err instanceof Error) {
                setError(err.message);
            }
            return null;
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        void refresh();
    }, [refresh]);

    const logout = useCallback(async () => {
        try {
            await apiLogout();
        } catch {
            // Session may already be gone; still clear local state.
        }
        setAccount(null);
    }, []);

    const value = useMemo(
        () => ({ account, loading, error, refresh, setAccount, logout }),
        [account, loading, error, refresh, logout],
    );

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
    const value = useContext(AuthContext);
    if (!value) throw new Error("useAuth must be used inside AuthProvider.");
    return value;
}

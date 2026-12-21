"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarDays, ClipboardPen, House, LogIn, Trophy, UserRound, type LucideIcon } from "lucide-react";
import { useAuth } from "@/components/auth/AuthProvider";
import { homePathFor } from "@/lib/auth";
import { activeMobileTab, type MobileTabKey } from "@/lib/mobile-nav";

interface Tab {
    key: MobileTabKey;
    label: string;
    href: string;
    icon: LucideIcon;
}

/**
 * App-style tab bar for phones (< 768px). The page reserves room for it with the
 * spacer in SiteChrome; the accessibility button is lifted above it.
 */
export default function MobileBottomNav() {
    const pathname = usePathname();
    const { account, loading } = useAuth();
    const active = activeMobileTab(pathname);

    // While the session loads, /account sends signed-out visitors on to /sign-in.
    const accountTab: Tab = loading
        ? { key: "account", label: "Account", href: "/account", icon: UserRound }
        : account
          ? { key: "account", label: "Account", href: homePathFor(account), icon: UserRound }
          : { key: "account", label: "Sign in", href: "/sign-in", icon: LogIn };

    const tabs: Tab[] = [
        { key: "home", label: "Home", href: "/", icon: House },
        { key: "events", label: "Events", href: "/events", icon: Trophy },
        { key: "schedule", label: "Schedule", href: "/schedule", icon: CalendarDays },
        { key: "register", label: "Register", href: "/register", icon: ClipboardPen },
        accountTab,
    ];

    return (
        <nav
            aria-label="App"
            className="mobile-tab-bar fixed inset-x-0 bottom-0 z-30 border-t border-white/10 bg-black/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-md select-none md:hidden"
        >
            <ul className="mx-auto grid h-[4.5rem] max-w-lg grid-cols-5">
                {tabs.map(({ key, label, href, icon: Icon }) => {
                    const isActive = active === key;
                    return (
                        <li key={key} className="flex">
                            <Link
                                href={href}
                                aria-label={label}
                                aria-current={isActive ? "page" : undefined}
                                className={`relative flex min-h-12 min-w-12 flex-1 flex-col items-center justify-center gap-1 text-xs font-medium tracking-wide transition-transform duration-100 active:scale-95 ${
                                    isActive ? "text-[#4ceaee]" : "text-white/80 hover:text-white"
                                }`}
                            >
                                <span
                                    aria-hidden="true"
                                    className={`absolute inset-x-4 top-0 h-0.5 rounded-full ${isActive ? "bg-[#4ceaee]" : "bg-transparent"}`}
                                />
                                <span
                                    aria-hidden="true"
                                    className={`flex h-8 w-14 items-center justify-center rounded-full transition-colors ${
                                        isActive ? "bg-[#4ceaee]/15" : ""
                                    }`}
                                >
                                    <Icon className="h-5 w-5" strokeWidth={isActive ? 2.5 : 2} />
                                </span>
                                <span className={isActive ? "font-semibold" : undefined}>{label}</span>
                            </Link>
                        </li>
                    );
                })}
            </ul>
        </nav>
    );
}

/** Signed-in areas, reached through the Account tab. */
export const ACCOUNT_PREFIXES = ["/account", "/athlete", "/volunteer", "/organizer", "/admin", "/sign-in"];

/** Screens that behave like app views on phones: no marketing footer below 768px. */
export const APP_SCREEN_PREFIXES = [...ACCOUNT_PREFIXES, "/schedule", "/register", "/leaderboards"];

export type MobileTabKey = "home" | "events" | "schedule" | "register" | "account";

export function matchesPrefix(pathname: string, prefix: string): boolean {
    return pathname === prefix || pathname.startsWith(`${prefix}/`);
}

export function isAppScreen(pathname: string): boolean {
    return APP_SCREEN_PREFIXES.some((prefix) => matchesPrefix(pathname, prefix));
}

export function activeMobileTab(pathname: string): MobileTabKey | null {
    if (pathname === "/") return "home";
    if (matchesPrefix(pathname, "/events")) return "events";
    if (matchesPrefix(pathname, "/schedule")) return "schedule";
    if (matchesPrefix(pathname, "/register")) return "register";
    if (ACCOUNT_PREFIXES.some((prefix) => matchesPrefix(pathname, prefix))) return "account";
    return null;
}

import { describe, expect, it } from "vitest";
import { activeMobileTab, isAppScreen } from "@/lib/mobile-nav";

describe("activeMobileTab", () => {
    it.each([
        ["/", "home"],
        ["/events", "events"],
        ["/schedule", "schedule"],
        ["/register", "register"],
        ["/athlete", "account"],
        ["/athlete/qr", "account"],
        ["/account", "account"],
        ["/sign-in", "account"],
        ["/volunteer", "account"],
        ["/admin", "account"],
    ])("marks %s as the %s tab", (pathname, tab) => {
        expect(activeMobileTab(pathname)).toBe(tab);
    });

    it.each(["/about", "/gallery", "/team", "/contact", "/leaderboards", "/registered", "/eventsx"])(
        "leaves every tab inactive on %s",
        (pathname) => {
            expect(activeMobileTab(pathname)).toBeNull();
        },
    );
});

describe("isAppScreen", () => {
    it.each(["/athlete", "/athlete/qr", "/account", "/schedule", "/register", "/leaderboards", "/sign-in", "/organizer"])(
        "treats %s as an app screen",
        (pathname) => {
            expect(isAppScreen(pathname)).toBe(true);
        },
    );

    it.each(["/", "/about", "/events", "/gallery", "/team", "/contact", "/screen-reader"])(
        "keeps the footer on %s",
        (pathname) => {
            expect(isAppScreen(pathname)).toBe(false);
        },
    );
});

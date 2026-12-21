import { describe, expect, it } from "vitest";
import type { Announcement } from "@/lib/api";
import {
    dismissAll,
    localInputToIso,
    marqueeDurationSeconds,
    parseDismissed,
    visibleAnnouncements,
} from "@/lib/announcements";

function announcement(id: string): Announcement {
    return { id, message: `Message ${id}`, expiresAt: null, createdAt: "2027-01-10T04:30:00.000Z" };
}

describe("parseDismissed", () => {
    it("keeps only string IDs and treats bad data as empty", () => {
        expect([...parseDismissed('["a", 2, "b"]')]).toEqual(["a", "b"]);
        expect(parseDismissed("not json").size).toBe(0);
        expect(parseDismissed('{"a":1}').size).toBe(0);
        expect(parseDismissed(null).size).toBe(0);
    });
});

describe("visibleAnnouncements and dismissAll", () => {
    it("hides dismissed IDs and shows new announcements again", () => {
        const current = [announcement("a"), announcement("b")];
        const dismissed = dismissAll(new Set(), current, current);
        expect(visibleAnnouncements(current, dismissed)).toEqual([]);
        const later = [announcement("c"), ...current];
        expect(visibleAnnouncements(later, dismissed).map((item) => item.id)).toEqual(["c"]);
    });

    it("drops IDs the server no longer returns", () => {
        const next = dismissAll(new Set(["gone", "a"]), [announcement("b")], [announcement("a"), announcement("b")]);
        expect([...next].sort()).toEqual(["a", "b"]);
    });
});

describe("marqueeDurationSeconds", () => {
    it("keeps a steady speed within sensible bounds", () => {
        expect(marqueeDurationSeconds(1200)).toBe(20);
        expect(marqueeDurationSeconds(100)).toBe(12);
        expect(marqueeDurationSeconds(1_000_000)).toBe(180);
        expect(marqueeDurationSeconds(0)).toBe(20);
        expect(marqueeDurationSeconds(Number.NaN)).toBe(20);
    });
});

describe("localInputToIso", () => {
    it("converts local input, empties to null, and rejects junk", () => {
        expect(localInputToIso("2027-02-01T18:00")).toBe(new Date("2027-02-01T18:00").toISOString());
        expect(localInputToIso("  ")).toBeNull();
        expect(localInputToIso("tomorrow")).toBeUndefined();
    });
});

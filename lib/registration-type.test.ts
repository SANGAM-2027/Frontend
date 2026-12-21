import { describe, expect, it } from "vitest";
import { registrationTypeLabel } from "./registration-type";

describe("registrationTypeLabel", () => {
    it("maps every registration type to its profile label", () => {
        expect(registrationTypeLabel("individual")).toBe("Participant");
        expect(registrationTypeLabel("team")).toBe("Team");
        expect(registrationTypeLabel("official")).toBe("Referee (Official)");
        expect(registrationTypeLabel("escort")).toBe("Escort");
        expect(registrationTypeLabel("volunteer")).toBe("Volunteer");
    });

    it("adds the team name only to team registrations", () => {
        expect(registrationTypeLabel("team", "  Thunder Wheels ")).toBe("Team: Thunder Wheels");
        expect(registrationTypeLabel("team", "   ")).toBe("Team");
        expect(registrationTypeLabel("individual", "Thunder Wheels")).toBe("Participant");
    });

    it("returns null when there is no registration", () => {
        expect(registrationTypeLabel(null)).toBeNull();
        expect(registrationTypeLabel(undefined)).toBeNull();
    });
});

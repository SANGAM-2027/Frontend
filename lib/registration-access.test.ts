import { describe, expect, it } from "vitest";
import type { RegistrationAccess, RegistrationType } from "@/lib/api";
import { FIELD_IDS, initialState, validateStep } from "@/components/register/registration-model";
import { closedRegistrationTypes, closedTypeMessage, registrationAccessNotice } from "@/lib/registration-access";

const TYPES: RegistrationType[] = ["individual", "team", "escort", "official", "volunteer"];

function access(state: RegistrationAccess["state"], open: RegistrationType[], opensAt: string | null = null): RegistrationAccess {
    return {
        state,
        registrationOpensAt: opensAt,
        registrationClosesAt: null,
        types: TYPES.map((registrationType) => ({ registrationType, open: open.includes(registrationType) })),
    };
}

describe("closedRegistrationTypes", () => {
    it("blocks nothing until the status has loaded", () => {
        expect(closedRegistrationTypes(null).size).toBe(0);
    });

    it("lists every type the server would refuse", () => {
        expect([...closedRegistrationTypes(access("open", ["individual", "team"]))]).toEqual(["escort", "official", "volunteer"]);
        expect(closedRegistrationTypes(access("closed", [])).size).toBe(5);
    });
});

describe("registrationAccessNotice", () => {
    const now = new Date("2027-01-01T00:00:00Z");

    it("stays quiet while at least one type is open", () => {
        expect(registrationAccessNotice(null, now)).toBeNull();
        expect(registrationAccessNotice(access("open", ["individual"]), now)).toBeNull();
    });

    it("explains why nobody can register", () => {
        expect(registrationAccessNotice(access("open", []), now)).toContain("not opened for any type");
        expect(registrationAccessNotice(access("unavailable", []), now)).toContain("temporarily unavailable");
        expect(registrationAccessNotice(access("closed", []), now)).toContain("closed right now");
        expect(registrationAccessNotice(access("closed", [], "2027-01-10T04:30:00Z"), now)).toBe(
            "Registration has not opened yet. It opens on 10 January 2027 at 10:00 am (India time).",
        );
    });
});

describe("validateStep with closed types", () => {
    it("stops on the type step when the chosen type is closed", () => {
        const form = { ...initialState, registrationType: "team" as const };
        expect(validateStep("type", form)).toEqual({});
        expect(validateStep("type", form, new Set<RegistrationType>(["team"]))).toEqual({
            [FIELD_IDS.registrationType]: closedTypeMessage("Team"),
        });
        expect(validateStep("type", form, new Set<RegistrationType>(["official"]))).toEqual({});
    });
});

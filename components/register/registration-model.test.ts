import { describe, expect, it } from "vitest";
import { STEPS, initialState, newMember, toPayload, validateStep, type FormState } from "./registration-model";

const filled: FormState = {
    ...initialState,
    registrationType: "team",
    fullName: "Asha Rao",
    email: "asha@example.org",
    phone: "+91 98765 43210",
    institution: "City School",
    city: "Pune",
    age: "19",
    events: ["athletics"],
    teamName: "Pune Rockets",
    members: [{ ...newMember(), name: "Kiran Shah", age: "17" }],
    emergencyName: "Ravi Rao",
    emergencyRelation: "Parent",
    emergencyPhone: "9876543210",
    consentAccurate: true,
    consentMedical: true,
    consentData: true,
};

describe("registration wizard", () => {
    it("has no disability or access-needs step", () => {
        expect(STEPS.map((s) => s.id)).toEqual(["type", "personal", "events", "final"]);
    });

    it("lets an athlete pass every step without disability details", () => {
        for (const step of STEPS) expect(validateStep(step.id, filled)).toEqual({});
    });

    it("sends no disability or accessibility fields", () => {
        const payload = toPayload(filled);
        expect(payload).not.toHaveProperty("disability");
        expect(payload).not.toHaveProperty("accessibility");
        expect(payload.team?.members).toEqual([{ name: "Kiran Shah", age: 17 }]);
    });
});

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ApiError } from "@/lib/api";
import {
    assignmentLabel,
    canPreviewIdentity,
    classifyScanError,
    isManualReference,
    listActiveAssignments,
    looksLikeCredentialToken,
    manualInput,
    qrInput,
    redemptionOutcome,
    redemptionRequest,
    scannerAssignments,
    sendRedemption,
    sendVerification,
    verificationOutcome,
    verificationRequest,
    type RedemptionResult,
    type VerificationResult,
    type VolunteerAssignment,
} from "@/lib/scanner";

const TOKEN = "v1.5b0e3c1e-8a7d-4b55-9f8e-1d2c3b4a5f60.q1w2e3r4t5y6u7i8o9p0";
const EVENT_ID = "0f8fad5b-d9cb-469f-a165-70867728950e";
const MEAL_SERVICE_ID = "7c9e6679-7425-40de-944b-e07fc1f90ae7";
const NOW = new Date("2026-12-20T07:30:00.000Z");

function assignment(overrides: Partial<VolunteerAssignment>): VolunteerAssignment {
    return {
        assignmentId: "a-1",
        editionId: "edition-1",
        assignmentType: "food_distribution",
        startsAt: null,
        endsAt: null,
        mealService: {
            id: MEAL_SERVICE_ID,
            mealPeriod: "lunch",
            serviceDate: "2026-12-20",
            status: "open",
            locationName: "Hall A",
        },
        station: { id: "s-1", displayName: "Counter A" },
        ...overrides,
    };
}

function jsonResponse(body: unknown, status = 200, headers: Record<string, string> = {}) {
    return new Response(JSON.stringify(body), {
        status,
        headers: { "Content-Type": "application/json", ...headers },
    });
}

describe("manual reference entry", () => {
    it("accepts Sangam IDs and registration references, ignoring case and spaces", () => {
        expect(manualInput("  sgm-2026-0042 ")).toEqual({
            ok: true,
            input: { entryChannel: "manual", value: "SGM-2026-0042" },
        });
        expect(manualInput("sangam-ab12cd34")).toEqual({
            ok: true,
            input: { entryChannel: "manual", value: "SANGAM-AB12CD34" },
        });
        expect(isManualReference("SGM-2026-12345")).toBe(true);
    });

    it("rejects empty, partial, and search-like input before calling the server", () => {
        expect(manualInput("").ok).toBe(false);
        expect(manualInput("SGM-2026-1").ok).toBe(false);
        expect(manualInput("Priya Sharma").ok).toBe(false);
        expect(manualInput("SANGAM-AB12").ok).toBe(false);
        expect(isManualReference("SGM-26-0001")).toBe(false);
    });
});

describe("QR token shape", () => {
    it("recognises v1.<credentialId>.<hmac> tokens", () => {
        expect(looksLikeCredentialToken(TOKEN)).toBe(true);
        expect(looksLikeCredentialToken(` ${TOKEN}\n`)).toBe(true);
    });

    it("ignores unrelated QR codes", () => {
        expect(looksLikeCredentialToken("https://example.com/menu")).toBe(false);
        expect(looksLikeCredentialToken("SGM-2026-0001")).toBe(false);
        expect(looksLikeCredentialToken("v2.abc.def")).toBe(false);
        expect(looksLikeCredentialToken(`v1.${"a".repeat(200)}.b`)).toBe(false);
    });
});

describe("scan requests", () => {
    it("builds an identity verification body for a QR scan", () => {
        const pending = verificationRequest(qrInput(TOKEN), NOW, EVENT_ID);
        expect(pending).toEqual({
            kind: "verify",
            body: {
                entryChannel: "qr",
                credentialToken: TOKEN,
                manualReference: null,
                clientEventId: EVENT_ID,
                clientScannedAt: "2026-12-20T07:30:00.000Z",
                purpose: "identity_verify",
            },
        });
    });

    it("builds a manual redemption body with the meal service and no token", () => {
        const parsed = manualInput("sgm-2026-0001");
        if (!parsed.ok) throw new Error("expected a valid reference");
        const pending = redemptionRequest(parsed.input, MEAL_SERVICE_ID, NOW, EVENT_ID);
        expect(pending.body).toEqual({
            entryChannel: "manual",
            credentialToken: null,
            manualReference: "SGM-2026-0001",
            clientEventId: EVENT_ID,
            clientScannedAt: "2026-12-20T07:30:00.000Z",
            mealServiceId: MEAL_SERVICE_ID,
        });
    });

    it("uses a fresh client event id for each new scan", () => {
        const first = verificationRequest(qrInput(TOKEN), NOW);
        const second = verificationRequest(qrInput(TOKEN), NOW);
        expect(first.body.clientEventId).not.toEqual(second.body.clientEventId);
    });
});

describe("scanner API calls", () => {
    const fetchMock = vi.fn();

    beforeEach(() => {
        vi.stubGlobal("fetch", fetchMock);
        vi.stubGlobal("document", { cookie: "theme=dark; sangam_csrf=csrf%20value" });
    });

    afterEach(() => {
        vi.unstubAllGlobals();
        fetchMock.mockReset();
    });

    it("posts verifications with cookies, CSRF, and Idempotency-Key equal to clientEventId", async () => {
        const data = {
            scanAttemptId: "scan-1",
            result: "valid",
            purpose: "identity_verify",
            entryChannel: "qr",
            participant: { displayName: "Priya Sharma", sangamId: "SGM-2026-0001" },
            checkedAt: "2026-12-20T07:30:01Z",
            serverConfirmed: true,
        };
        fetchMock.mockResolvedValueOnce(jsonResponse({ data }));
        const pending = verificationRequest(qrInput(TOKEN), NOW, EVENT_ID);
        if (pending.kind !== "verify") throw new Error("expected verify");

        await expect(sendVerification(pending)).resolves.toEqual(data);

        const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
        expect(url).toBe("http://localhost:3001/api/v1/qr/verifications");
        expect(init.method).toBe("POST");
        expect(init.credentials).toBe("include");
        expect(init.cache).toBe("no-store");
        expect(init.headers).toMatchObject({
            "Idempotency-Key": EVENT_ID,
            "X-CSRF-Token": "csrf value",
            "Content-Type": "application/json",
        });
        expect(JSON.parse(init.body as string)).toEqual(pending.body);
    });

    it("resends the identical redemption on retry after a lost response", async () => {
        const redeemed = {
            scanAttemptId: "scan-2",
            result: "redeemed",
            serverConfirmed: true,
            entryChannel: "qr",
            mealServiceId: MEAL_SERVICE_ID,
            mealPeriod: "lunch",
            redemptionId: "r-1",
            entitlementId: "e-1",
            redeemedAt: "2026-12-20T07:30:01Z",
            stationName: null,
            redeemedBySameVolunteer: null,
            participant: { displayName: "Priya Sharma", sangamId: "SGM-2026-0001" },
            checkedAt: "2026-12-20T07:30:01Z",
        };
        fetchMock.mockRejectedValueOnce(new TypeError("Failed to fetch"));
        fetchMock.mockResolvedValueOnce(jsonResponse({ data: redeemed }));
        const pending = redemptionRequest(qrInput(TOKEN), MEAL_SERVICE_ID, NOW, EVENT_ID);
        if (pending.kind !== "redeem") throw new Error("expected redeem");

        const failure = await sendRedemption(pending).catch((error: unknown) => classifyScanError(error));
        expect(failure).toMatchObject({ kind: "unconfirmed" });
        await expect(sendRedemption(pending)).resolves.toEqual(redeemed);

        const [firstUrl, first] = fetchMock.mock.calls[0] as [string, RequestInit];
        const [, second] = fetchMock.mock.calls[1] as [string, RequestInit];
        expect(firstUrl).toBe("http://localhost:3001/api/v1/food/redemptions");
        expect(second.body).toBe(first.body);
        expect(second.headers).toMatchObject({ "Idempotency-Key": EVENT_ID });
    });

    it("treats 403 ASSIGNMENT_REQUIRED as a recorded denial", async () => {
        fetchMock.mockResolvedValueOnce(
            jsonResponse(
                { code: "ASSIGNMENT_REQUIRED", detail: "You do not have an active scanner assignment for this task." },
                403,
            ),
        );
        const pending = verificationRequest(qrInput(TOKEN), NOW, EVENT_ID);
        if (pending.kind !== "verify") throw new Error("expected verify");
        const failure = await sendVerification(pending).catch((error: unknown) => classifyScanError(error));
        expect(failure).toEqual({
            kind: "denied",
            message: "You do not have an active scanner assignment for this task.",
        });
    });

    it("loads every page of assignments", async () => {
        fetchMock.mockResolvedValueOnce(
            jsonResponse({ data: [assignment({ assignmentId: "a-1" })], page: { limit: 100, nextCursor: "c2", hasMore: true } }),
        );
        fetchMock.mockResolvedValueOnce(
            jsonResponse({ data: [assignment({ assignmentId: "a-2" })], page: { limit: 100, nextCursor: null, hasMore: false } }),
        );
        const rows = await listActiveAssignments();
        expect(rows.map((row) => row.assignmentId)).toEqual(["a-1", "a-2"]);
        const [secondUrl, init] = fetchMock.mock.calls[1] as [string, RequestInit];
        expect(secondUrl).toBe("http://localhost:3001/api/v1/volunteers/me/assignments?limit=100&cursor=c2");
        expect(init.method).toBe("GET");
        expect(init.credentials).toBe("include");
    });
});

describe("error classification", () => {
    it("marks network, rate-limit, and server failures as unconfirmed", () => {
        expect(classifyScanError(new ApiError("down", 0)).kind).toBe("unconfirmed");
        expect(classifyScanError(new ApiError("busy", 503)).kind).toBe("unconfirmed");
        expect(classifyScanError(new ApiError("slow down", 429, { retryAfterSeconds: 5 }))).toMatchObject({
            kind: "unconfirmed",
            retryAfterSeconds: 5,
        });
        expect(classifyScanError(new Error("unknown")).kind).toBe("unconfirmed");
    });

    it("separates sign-out and validation errors", () => {
        expect(classifyScanError(new ApiError("no session", 401)).kind).toBe("signed_out");
        expect(classifyScanError(new ApiError("bad body", 400, { code: "VALIDATION_ERROR" }))).toEqual({
            kind: "error",
            message: "bad body",
        });
    });
});

describe("result presentation", () => {
    it("maps every verification result to a heading and tone", () => {
        const expected: Record<VerificationResult, [string, string]> = {
            valid: ["success", "Identity confirmed"],
            invalid: ["danger", "Code not accepted"],
            revoked: ["danger", "Code not accepted"],
            ineligible: ["danger", "Not accepted for this task"],
            denied: ["danger", "Not accepted for this task"],
        };
        for (const [result, [tone, heading]] of Object.entries(expected)) {
            expect(verificationOutcome(result as VerificationResult)).toMatchObject({ tone, heading });
        }
    });

    it("maps every redemption result to green, amber, or red", () => {
        const expected: Record<RedemptionResult, [string, string]> = {
            redeemed: ["success", "Meal recorded"],
            already_redeemed: ["warning", "Already redeemed"],
            service_not_open: ["warning", "Meal service not open"],
            not_entitled: ["danger", "No meal on this service"],
            ineligible: ["danger", "Not accepted for this task"],
            invalid: ["danger", "Code not accepted"],
            revoked: ["danger", "Code not accepted"],
            denied: ["danger", "Not accepted for this task"],
        };
        for (const [result, [tone, heading]] of Object.entries(expected)) {
            expect(
                redemptionOutcome({ result: result as RedemptionResult, redeemedBySameVolunteer: null }),
            ).toMatchObject({ tone, heading });
        }
    });

    it("tells the volunteer when they recorded the earlier redemption", () => {
        const own = redemptionOutcome({ result: "already_redeemed", redeemedBySameVolunteer: true });
        const other = redemptionOutcome({ result: "already_redeemed", redeemedBySameVolunteer: false });
        expect(own.message).toMatch(/You recorded this meal earlier/);
        expect(other.message).not.toMatch(/You recorded/);
        expect(own.tone).toBe("warning");
    });
});

describe("assignments", () => {
    const identity = assignment({
        assignmentId: "a-id",
        assignmentType: "identity_verify",
        mealService: null,
        station: null,
    });
    const food = assignment({ assignmentId: "a-food" });

    it("lists food counters with a station and identity checks", () => {
        const incomplete = assignment({ assignmentId: "a-no-station", station: null });
        const other = assignment({ assignmentId: "a-other", assignmentType: "event_checkin" });
        expect(scannerAssignments([food, identity, incomplete, other]).map((row) => row.assignmentId)).toEqual([
            "a-food",
            "a-id",
        ]);
    });

    it("previews identity at a food counter only with an identity assignment in the same edition", () => {
        expect(canPreviewIdentity(food, [food])).toBe(false);
        expect(canPreviewIdentity(food, [food, identity])).toBe(true);
        expect(canPreviewIdentity(food, [food, { ...identity, editionId: "edition-2" }])).toBe(false);
        expect(canPreviewIdentity(identity, [identity])).toBe(true);
    });

    it("labels assignments by meal, date, and counter", () => {
        expect(assignmentLabel(food)).toBe("Lunch · 2026-12-20 · Counter A");
        expect(assignmentLabel(identity)).toBe("Identity check");
    });
});

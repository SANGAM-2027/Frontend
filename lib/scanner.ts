import { ApiError, apiRequest, newIdempotencyKey } from "@/lib/api";
import type { PageInfo } from "@/lib/staff";

export type AssignmentType = "identity_verify" | "food_distribution" | (string & {});

export interface VolunteerAssignment {
    assignmentId: string;
    editionId: string;
    assignmentType: AssignmentType;
    startsAt: string | null;
    endsAt: string | null;
    mealService: {
        id: string;
        mealPeriod: string;
        serviceDate: string;
        status: string;
        locationName: string | null;
    } | null;
    station: { id: string; displayName: string } | null;
}

export interface ScanParticipant {
    displayName: string;
    sangamId: string | null;
}

export type VerificationResult = "valid" | "invalid" | "revoked" | "ineligible" | "denied";
export type RedemptionResult =
    | "redeemed"
    | "already_redeemed"
    | "invalid"
    | "revoked"
    | "ineligible"
    | "not_entitled"
    | "service_not_open"
    | "denied";

export interface VerificationResponse {
    scanAttemptId: string;
    result: VerificationResult;
    purpose: "identity_verify";
    entryChannel: EntryChannel;
    participant: ScanParticipant | null;
    checkedAt: string;
    serverConfirmed: true;
}

export interface RedemptionResponse {
    scanAttemptId: string;
    result: RedemptionResult;
    serverConfirmed: true;
    entryChannel: EntryChannel;
    mealServiceId: string;
    mealPeriod: string | null;
    redemptionId: string | null;
    entitlementId: string | null;
    redeemedAt: string | null;
    stationName: string | null;
    redeemedBySameVolunteer: boolean | null;
    participant: ScanParticipant | null;
    checkedAt: string;
}

export type EntryChannel = "qr" | "manual";

export interface ScanInput {
    entryChannel: EntryChannel;
    /** QR token or normalized manual reference. Held in memory only. */
    value: string;
}

/** Same rule as the API's manual-reference schema: a Sangam ID or a registration reference. */
const MANUAL_REFERENCE = /^(SGM-\d{4}-\d{4,}|SANGAM-[A-Z0-9]{8})$/;
const MAX_TOKEN_LENGTH = 200;

export function normalizeManualReference(raw: string): string {
    return raw.trim().toUpperCase();
}

export function isManualReference(raw: string): boolean {
    return MANUAL_REFERENCE.test(normalizeManualReference(raw));
}

/**
 * Whether decoded QR text is shaped like a Sangam credential (`v1.<credentialId>.<hmac>`).
 * The server still decides validity; this only keeps unrelated QR codes off the audit log.
 */
export function looksLikeCredentialToken(text: string): boolean {
    const value = text.trim();
    return value.length <= MAX_TOKEN_LENGTH && /^v1\.[^.\s]+\.[^.\s]+$/.test(value);
}

export function manualInput(raw: string): { ok: true; input: ScanInput } | { ok: false; error: string } {
    const value = normalizeManualReference(raw);
    if (!value) return { ok: false, error: "Enter the Sangam ID or registration reference." };
    if (!MANUAL_REFERENCE.test(value)) {
        return {
            ok: false,
            error: "Enter a Sangam ID like SGM-2026-0001 or a registration reference like SANGAM-AB12CD34.",
        };
    }
    return { ok: true, input: { entryChannel: "manual", value } };
}

export function qrInput(text: string): ScanInput {
    return { entryChannel: "qr", value: text.trim() };
}

interface ScanFields {
    entryChannel: EntryChannel;
    credentialToken: string | null;
    manualReference: string | null;
    clientEventId: string;
    clientScannedAt: string;
}

/**
 * One server request. A retry after a lost response resends this object unchanged, so the
 * `clientEventId` (which is also the `Idempotency-Key`) and body fingerprint stay the same.
 */
export type PendingScan =
    | { kind: "verify"; body: ScanFields & { purpose: "identity_verify" } }
    | { kind: "redeem"; body: ScanFields & { mealServiceId: string } };

function scanFields(input: ScanInput, now: Date, clientEventId: string): ScanFields {
    return {
        entryChannel: input.entryChannel,
        credentialToken: input.entryChannel === "qr" ? input.value : null,
        manualReference: input.entryChannel === "manual" ? input.value : null,
        clientEventId,
        clientScannedAt: now.toISOString(),
    };
}

export function verificationRequest(input: ScanInput, now = new Date(), clientEventId = newIdempotencyKey()): PendingScan {
    return { kind: "verify", body: { ...scanFields(input, now, clientEventId), purpose: "identity_verify" } };
}

export function redemptionRequest(
    input: ScanInput,
    mealServiceId: string,
    now = new Date(),
    clientEventId = newIdempotencyKey(),
): PendingScan {
    return { kind: "redeem", body: { ...scanFields(input, now, clientEventId), mealServiceId } };
}

export async function sendVerification(
    pending: Extract<PendingScan, { kind: "verify" }>,
): Promise<VerificationResponse> {
    const result = await apiRequest<{ data: VerificationResponse }>("/api/v1/qr/verifications", {
        method: "POST",
        body: pending.body,
        idempotencyKey: pending.body.clientEventId,
    });
    return result.data;
}

export async function sendRedemption(pending: Extract<PendingScan, { kind: "redeem" }>): Promise<RedemptionResponse> {
    const result = await apiRequest<{ data: RedemptionResponse }>("/api/v1/food/redemptions", {
        method: "POST",
        body: pending.body,
        idempotencyKey: pending.body.clientEventId,
    });
    return result.data;
}

const MAX_ASSIGNMENT_PAGES = 5;

export async function listActiveAssignments(): Promise<VolunteerAssignment[]> {
    const rows: VolunteerAssignment[] = [];
    let cursor: string | undefined;
    for (let page = 0; page < MAX_ASSIGNMENT_PAGES; page += 1) {
        const result = await apiRequest<{ data: VolunteerAssignment[]; page?: PageInfo }>(
            "/api/v1/volunteers/me/assignments",
            { query: { limit: 100, cursor } },
        );
        rows.push(...result.data);
        if (!result.page?.hasMore || !result.page.nextCursor) break;
        cursor = result.page.nextCursor;
    }
    return rows;
}

/** Scanning stations the volunteer can choose from: food counters and identity checks. */
export function scannerAssignments(rows: VolunteerAssignment[]): VolunteerAssignment[] {
    return rows.filter(
        (row) =>
            row.assignmentType === "identity_verify" ||
            (row.assignmentType === "food_distribution" && row.mealService !== null && row.station !== null),
    );
}

/**
 * A food counter can preview identity before redeeming only when the volunteer also holds an
 * identity-check assignment in the same edition; otherwise the API answers 403 and records a
 * denied attempt.
 */
export function canPreviewIdentity(selected: VolunteerAssignment, rows: VolunteerAssignment[]): boolean {
    if (selected.assignmentType === "identity_verify") return true;
    return rows.some((row) => row.assignmentType === "identity_verify" && row.editionId === selected.editionId);
}

function titleCase(value: string): string {
    return value.charAt(0).toUpperCase() + value.slice(1).replaceAll("_", " ");
}

export function assignmentLabel(row: VolunteerAssignment): string {
    if (row.assignmentType === "food_distribution" && row.mealService) {
        const parts = [titleCase(row.mealService.mealPeriod), row.mealService.serviceDate];
        if (row.station) parts.push(row.station.displayName);
        return parts.join(" · ");
    }
    if (row.assignmentType === "identity_verify") return "Identity check";
    return titleCase(row.assignmentType);
}

export type ScanTone = "success" | "warning" | "danger" | "unconfirmed";

export interface ScanOutcome {
    tone: ScanTone;
    heading: string;
    message: string;
}

const VERIFICATION_OUTCOMES: Record<VerificationResult, ScanOutcome> = {
    valid: {
        tone: "success",
        heading: "Identity confirmed",
        message: "Check that the name matches the person in front of you. This is not a meal.",
    },
    invalid: {
        tone: "danger",
        heading: "Code not accepted",
        message: "Ask the person to reopen their QR page, or enter their Sangam ID instead.",
    },
    revoked: {
        tone: "danger",
        heading: "Code not accepted",
        message: "This QR code was revoked or replaced. Ask the person to reopen their QR page for the new code.",
    },
    ineligible: {
        tone: "danger",
        heading: "Not accepted for this task",
        message: "This participant is not marked eligible for this edition. Send them to the help desk.",
    },
    denied: {
        tone: "danger",
        heading: "Not accepted for this task",
        message: "Your assignment does not allow this check. Ask an organizer.",
    },
};

const REDEMPTION_OUTCOMES: Record<RedemptionResult, ScanOutcome> = {
    redeemed: {
        tone: "success",
        heading: "Meal recorded",
        message: "Serve one meal.",
    },
    already_redeemed: {
        tone: "warning",
        heading: "Already redeemed",
        message: "This meal was recorded earlier. Do not serve a second meal.",
    },
    not_entitled: {
        tone: "danger",
        heading: "No meal on this service",
        message: "The code is genuine, but this person has no meal for this service. Send them to the help desk.",
    },
    service_not_open: {
        tone: "warning",
        heading: "Meal service not open",
        message: "Nothing was recorded. Wait until an organizer opens this meal service.",
    },
    invalid: VERIFICATION_OUTCOMES.invalid,
    revoked: VERIFICATION_OUTCOMES.revoked,
    ineligible: VERIFICATION_OUTCOMES.ineligible,
    denied: {
        tone: "danger",
        heading: "Not accepted for this task",
        message: "You are not assigned to this meal service. Ask an organizer.",
    },
};

export function verificationOutcome(result: VerificationResult): ScanOutcome {
    return VERIFICATION_OUTCOMES[result] ?? VERIFICATION_OUTCOMES.invalid;
}

export function redemptionOutcome(response: Pick<RedemptionResponse, "result" | "redeemedBySameVolunteer">): ScanOutcome {
    const outcome = REDEMPTION_OUTCOMES[response.result] ?? REDEMPTION_OUTCOMES.invalid;
    if (response.result === "already_redeemed" && response.redeemedBySameVolunteer) {
        return {
            ...outcome,
            message:
                "You recorded this meal earlier, possibly on a scan whose answer was lost. If you just served it, that serving is the one recorded. Do not serve another.",
        };
    }
    return outcome;
}

export type ScanFailure =
    /** Nothing confirmed; resend the same request. */
    | { kind: "unconfirmed"; message: string; retryAfterSeconds?: number }
    /** The server recorded a denied attempt. */
    | { kind: "denied"; message: string }
    | { kind: "signed_out"; message: string }
    | { kind: "error"; message: string };

export function classifyScanError(error: unknown): ScanFailure {
    if (error instanceof ApiError) {
        if (error.status === 0 || error.status === 429 || error.status >= 500) {
            return {
                kind: "unconfirmed",
                message:
                    error.status === 429
                        ? "Too many scans in a short time. Nothing was recorded yet."
                        : "The server did not confirm this scan. Nothing is known to be recorded.",
                retryAfterSeconds: error.retryAfterSeconds,
            };
        }
        if (error.status === 403 && error.code === "ASSIGNMENT_REQUIRED") {
            return { kind: "denied", message: error.message };
        }
        if (error.status === 401) {
            return { kind: "signed_out", message: "Your session has ended. Sign in again to keep scanning." };
        }
        return { kind: "error", message: error.message };
    }
    return {
        kind: "unconfirmed",
        message: "The server did not confirm this scan. Nothing is known to be recorded.",
    };
}

export function formatScanTime(iso: string | null, locale?: string): string {
    if (!iso) return "";
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return "";
    return date.toLocaleString(locale, {
        hour: "numeric",
        minute: "2-digit",
        second: "2-digit",
        day: "numeric",
        month: "short",
    });
}

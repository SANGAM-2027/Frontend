"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { OpsAlert, OpsPanel } from "@/components/ops/OpsShell";
import { PrimaryButton, RadioGroup, SecondaryButton, TextField } from "@/components/register/FormFields";
import QrCameraScanner from "@/components/volunteer/QrCameraScanner";
import ScanResultPanel, { type ResultDetail } from "@/components/volunteer/ScanResultPanel";
import {
    assignmentLabel,
    canPreviewIdentity,
    classifyScanError,
    formatScanTime,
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
    type PendingScan,
    type RedemptionResponse,
    type ScanFailure,
    type ScanInput,
    type VerificationResponse,
    type VolunteerAssignment,
} from "@/lib/scanner";

type Phase =
    | { step: "ready" }
    | { step: "sending"; pending: PendingScan; input: ScanInput }
    /** Identity confirmed at a food counter; waiting for the volunteer to record the meal. */
    | { step: "preview"; input: ScanInput; verification: VerificationResponse }
    | { step: "verified"; verification: VerificationResponse }
    | { step: "redeemed"; redemption: RedemptionResponse }
    | { step: "failed"; failure: ScanFailure; pending: PendingScan; input: ScanInput };

function titleCase(value: string): string {
    return value.charAt(0).toUpperCase() + value.slice(1).replaceAll("_", " ");
}

export default function VolunteerScanner() {
    const [assignments, setAssignments] = useState<VolunteerAssignment[]>([]);
    const [loadError, setLoadError] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);
    const [selectedId, setSelectedId] = useState("");

    const fetchAssignments = useCallback(() => {
        return listActiveAssignments()
            .then((rows) => {
                setLoadError(null);
                setAssignments(rows);
                const usable = scannerAssignments(rows);
                setSelectedId((current) =>
                    usable.some((row) => row.assignmentId === current)
                        ? current
                        : usable.length === 1
                          ? usable[0]!.assignmentId
                          : "",
                );
            })
            .catch((error: unknown) => {
                const failure = classifyScanError(error);
                setLoadError(
                    failure.kind === "unconfirmed" ? "Your assignments could not be loaded. Check the connection." : failure.message,
                );
            })
            .finally(() => setLoading(false));
    }, []);

    useEffect(() => {
        void fetchAssignments();
    }, [fetchAssignments]);

    const reload = () => {
        setLoading(true);
        setLoadError(null);
        void fetchAssignments();
    };

    const usable = useMemo(() => scannerAssignments(assignments), [assignments]);
    const selected = usable.find((row) => row.assignmentId === selectedId) ?? null;

    return (
        <>
            <OpsPanel title="Your station">
                {loadError && (
                    <OpsAlert tone="error">
                        <p>{loadError}</p>
                        <button
                            type="button"
                            onClick={reload}
                            className="mt-2 min-h-12 underline underline-offset-4 hover:text-cyan-200"
                        >
                            Try again
                        </button>
                    </OpsAlert>
                )}
                {loading && <p role="status">Loading your assignments…</p>}
                {!loading && !loadError && usable.length === 0 && (
                    <p>
                        You have no active scanning assignment. Ask an organizer to assign you to a meal counter or an
                        identity check.
                    </p>
                )}
                {usable.length > 0 && (
                    <RadioGroup
                        id="station"
                        legend="Choose the counter you are working at"
                        hint="Scans are recorded against this assignment."
                        value={selectedId}
                        onChange={setSelectedId}
                        columns={2}
                        options={usable.map((row) => ({
                            value: row.assignmentId,
                            label: assignmentLabel(row),
                            description:
                                row.assignmentType === "food_distribution" && row.mealService
                                    ? [row.mealService.locationName, `Service ${row.mealService.status}`]
                                          .filter(Boolean)
                                          .join(" · ")
                                    : "Confirm a participant's identity. No meal is recorded.",
                        }))}
                    />
                )}
            </OpsPanel>

            {selected && (
                <StationScanner key={selected.assignmentId} assignment={selected} canPreview={canPreviewIdentity(selected, assignments)} />
            )}
        </>
    );
}

function StationScanner({ assignment, canPreview }: { assignment: VolunteerAssignment; canPreview: boolean }) {
    const isFood = assignment.assignmentType === "food_distribution";
    const mealServiceId = assignment.mealService?.id ?? "";
    const [phase, setPhase] = useState<Phase>({ step: "ready" });
    const [reference, setReference] = useState("");
    const [referenceError, setReferenceError] = useState<string | undefined>();
    const [cameraNote, setCameraNote] = useState<string | null>(null);
    const scannerHeadingRef = useRef<HTMLHeadingElement>(null);
    const phaseRef = useRef<Phase>(phase);

    useEffect(() => {
        phaseRef.current = phase;
    }, [phase]);

    const send = useCallback(
        async (pending: PendingScan, input: ScanInput) => {
            setPhase({ step: "sending", pending, input });
            try {
                if (pending.kind === "verify") {
                    const verification = await sendVerification(pending);
                    if (isFood && verification.result === "valid") {
                        setPhase({ step: "preview", input, verification });
                    } else {
                        setPhase({ step: "verified", verification });
                    }
                } else {
                    setPhase({ step: "redeemed", redemption: await sendRedemption(pending) });
                }
            } catch (error) {
                setPhase({ step: "failed", failure: classifyScanError(error), pending, input });
            }
        },
        [isFood],
    );

    const begin = useCallback(
        (input: ScanInput) => {
            if (phaseRef.current.step !== "ready") return;
            setCameraNote(null);
            const pending =
                !isFood || canPreview ? verificationRequest(input) : redemptionRequest(input, mealServiceId);
            void send(pending, input);
        },
        [canPreview, isFood, mealServiceId, send],
    );

    const onCameraCode = useCallback(
        (text: string) => {
            if (!looksLikeCredentialToken(text)) {
                setCameraNote("That QR code is not a Sangam credential. Ask for the Sangam QR page, or enter the reference.");
                return;
            }
            begin(qrInput(text));
        },
        [begin],
    );

    const onManualSubmit = (event: FormEvent) => {
        event.preventDefault();
        const parsed = manualInput(reference);
        if (!parsed.ok) {
            setReferenceError(parsed.error);
            return;
        }
        setReferenceError(undefined);
        setReference(parsed.input.value);
        begin(parsed.input);
    };

    const recordMeal = () => {
        if (phase.step !== "preview") return;
        void send(redemptionRequest(phase.input, mealServiceId), phase.input);
    };

    const retry = () => {
        if (phase.step !== "failed") return;
        void send(phase.pending, phase.input);
    };

    const nextScan = () => {
        setPhase({ step: "ready" });
        setReference("");
        setReferenceError(undefined);
        window.setTimeout(() => scannerHeadingRef.current?.focus(), 0);
    };

    const service = assignment.mealService;
    const busy = phase.step !== "ready";

    return (
        <OpsPanel title={isFood ? "Meal counter" : "Identity check"}>
            <div className="mb-6 rounded-xl border border-white/15 bg-white/5 p-4">
                <p className="text-lg font-semibold text-white">{assignmentLabel(assignment)}</p>
                {service && (
                    <p className="mt-1 text-sm text-gray-300">
                        {[service.locationName, `Service status: ${titleCase(service.status)}`].filter(Boolean).join(" · ")}
                    </p>
                )}
                {isFood && !canPreview && (
                    <p className="mt-2 text-sm text-gray-200">
                        Scanning a code records the meal straight away. Compare the name shown with the person before
                        serving.
                    </p>
                )}
            </div>
            {service && service.status !== "open" && (
                <OpsAlert tone="status">
                    This meal service is {service.status}. Scans will not record meals until an organizer opens it.
                </OpsAlert>
            )}

            <div aria-live="polite" className="mb-6 empty:hidden">
                <PhaseView
                    phase={phase}
                    isFood={isFood}
                    onRecordMeal={recordMeal}
                    onRetry={retry}
                    onNext={nextScan}
                />
            </div>

            <h3 ref={scannerHeadingRef} tabIndex={-1} className="mb-3 text-xl font-semibold focus:outline-none">
                Scan a QR code
            </h3>
            <QrCameraScanner paused={busy} onCode={onCameraCode} />
            {cameraNote && (
                <p role="status" className="mt-3 rounded-xl border border-amber-400 bg-amber-950/60 p-3 text-white">
                    {cameraNote}
                </p>
            )}

            <form onSubmit={onManualSubmit} className="mt-8 border-t border-white/10 pt-6" noValidate>
                <h3 className="mb-3 text-xl font-semibold">Enter reference instead</h3>
                <TextField
                    id="manual-reference"
                    label="Sangam ID or registration reference"
                    hint="For example SGM-2026-0001 or SANGAM-AB12CD34. Use this when the camera cannot read the code or the person has no phone."
                    value={reference}
                    onChange={(value) => setReference(value)}
                    error={referenceError}
                    autoComplete="off"
                    maxLength={40}
                />
                <PrimaryButton type="submit" className="mt-4 w-full sm:w-auto" disabled={busy}>
                    {isFood && !canPreview ? "Check and record meal" : "Check reference"}
                </PrimaryButton>
            </form>

            <p className="mt-8 text-sm text-gray-300">
                If the service is down, do not hand out meals from this screen. Use the numbered paper ledger only after an
                event lead declares an outage.
            </p>
        </OpsPanel>
    );
}

function manualNotice(entryChannel: string | undefined) {
    if (entryChannel !== "manual") return undefined;
    return (
        <p>
            <strong>Typed reference:</strong> ask the person their name and compare it with the name above. A Sangam ID is
            not secret.
        </p>
    );
}

function PhaseView({
    phase,
    isFood,
    onRecordMeal,
    onRetry,
    onNext,
}: {
    phase: Phase;
    isFood: boolean;
    onRecordMeal: () => void;
    onRetry: () => void;
    onNext: () => void;
}) {
    if (phase.step === "ready") return null;

    if (phase.step === "sending") {
        return (
            <ScanResultPanel
                tone="unconfirmed"
                heading={phase.pending.kind === "redeem" ? "Recording meal…" : "Checking…"}
                message="Waiting for the server. Do not serve until a result appears."
            />
        );
    }

    if (phase.step === "preview") {
        const { verification } = phase;
        return (
            <ScanResultPanel
                tone="success"
                heading="Identity confirmed"
                message="Check that the name matches the person, then record the meal."
                participant={verification.participant}
                details={[
                    { label: "Eligibility", value: "Eligible for this edition" },
                    { label: "Meal entitlement", value: "Checked when you record the meal" },
                ]}
                notice={manualNotice(verification.entryChannel)}
            >
                <PrimaryButton type="button" onClick={onRecordMeal}>
                    Record meal
                </PrimaryButton>
                <SecondaryButton type="button" onClick={onNext}>
                    Wrong person, cancel
                </SecondaryButton>
            </ScanResultPanel>
        );
    }

    if (phase.step === "verified") {
        const { verification } = phase;
        const outcome = verificationOutcome(verification.result);
        return (
            <ScanResultPanel
                {...outcome}
                participant={verification.participant}
                details={[{ label: "Checked at", value: formatScanTime(verification.checkedAt) }]}
                notice={verification.result === "valid" ? manualNotice(verification.entryChannel) : undefined}
            >
                <PrimaryButton type="button" onClick={onNext}>
                    Next scan
                </PrimaryButton>
            </ScanResultPanel>
        );
    }

    if (phase.step === "redeemed") {
        const { redemption } = phase;
        const outcome = redemptionOutcome(redemption);
        const details: ResultDetail[] = [];
        if (redemption.mealPeriod) details.push({ label: "Meal", value: titleCase(redemption.mealPeriod) });
        if (redemption.result === "already_redeemed") {
            details.push({ label: "Originally recorded at", value: formatScanTime(redemption.redeemedAt) });
            details.push({ label: "Counter", value: redemption.stationName ?? "Not recorded" });
            details.push({
                label: "Recorded by",
                value: redemption.redeemedBySameVolunteer ? "You" : "Another volunteer",
            });
        } else if (redemption.result === "redeemed") {
            details.push({ label: "Recorded at", value: formatScanTime(redemption.redeemedAt) });
        }
        return (
            <ScanResultPanel
                {...outcome}
                participant={redemption.participant}
                details={details}
                notice={redemption.participant ? manualNotice(redemption.entryChannel) : undefined}
            >
                <PrimaryButton type="button" onClick={onNext}>
                    Next scan
                </PrimaryButton>
            </ScanResultPanel>
        );
    }

    const { failure } = phase;
    if (failure.kind === "denied") {
        return (
            <ScanResultPanel tone="danger" heading="Not accepted for this task" message={failure.message}>
                <PrimaryButton type="button" onClick={onNext}>
                    Next scan
                </PrimaryButton>
            </ScanResultPanel>
        );
    }
    if (failure.kind === "signed_out") {
        return (
            <ScanResultPanel tone="unconfirmed" heading="Not confirmed" message={failure.message}>
                <Link
                    href="/sign-in?returnTo=%2Fvolunteer"
                    className="inline-flex min-h-12 items-center justify-center rounded-full bg-[#4ceaee] px-6 py-3 font-bold text-black"
                >
                    Sign in again
                </Link>
            </ScanResultPanel>
        );
    }
    if (failure.kind === "unconfirmed") {
        const wait = failure.retryAfterSeconds;
        return (
            <ScanResultPanel
                tone="unconfirmed"
                heading="Not confirmed"
                message={`${failure.message} ${
                    phase.pending.kind === "redeem" ? "Do not serve yet. " : ""
                }Retry sends the same scan, so a meal cannot be recorded twice.${
                    wait ? ` Wait ${wait} second${wait === 1 ? "" : "s"} first.` : ""
                }`}
            >
                <PrimaryButton type="button" onClick={onRetry}>
                    Retry
                </PrimaryButton>
                <SecondaryButton type="button" onClick={onNext}>
                    Discard and scan again
                </SecondaryButton>
            </ScanResultPanel>
        );
    }
    return (
        <ScanResultPanel
            tone="danger"
            heading={isFood ? "Scan not processed" : "Check not processed"}
            message={failure.message}
        >
            <PrimaryButton type="button" onClick={onNext}>
                Next scan
            </PrimaryButton>
        </ScanResultPanel>
    );
}

"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Loader2, Plus, Trash2, AlertCircle, Info } from "lucide-react";
import {
    ApiError,
    fetchRegistrationAccess,
    newIdempotencyKey,
    submitRegistration,
    type RegistrationAccess,
} from "@/lib/api";
import { publicEditionId } from "@/lib/api-config";
import { fetchPublishedEvents } from "@/lib/competition";
import { closedRegistrationTypes, closedTypeMessage, registrationAccessNotice } from "@/lib/registration-access";
import {
    Checkbox,
    CheckboxGroup,
    ErrorSummary,
    PrimaryButton,
    RadioGroup,
    SecondaryButton,
    SelectField,
    TextField,
} from "./FormFields";
import StepIndicator from "./StepIndicator";
import RegistrationSuccess from "./RegistrationSuccess";
import { publishedEventOptions, type RegisterEventOption } from "./events-fallback";
import {
    ACCESSIBILITY_NEEDS,
    DISABILITY_CATEGORIES,
    FIELD_IDS as F,
    GENDERS,
    REGISTRATION_TYPES,
    STEPS,
    choosesEvents,
    initialState,
    isAthlete,
    memberFieldId,
    newMember,
    toPayload,
    toSummary,
    validateStep,
    type FormState,
    type MemberState,
} from "./registration-model";

const EVENTS_UNAVAILABLE = "Events could not be loaded. Refresh the page, or contact the Sangam team if this continues.";

type SubmitResult = { id: string; name: string; email: string };

export default function RegistrationForm() {
    const [form, setForm] = useState<FormState>(initialState);
    const [stepIndex, setStepIndex] = useState(0);
    const [showErrors, setShowErrors] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState<string | null>(null);
    const [result, setResult] = useState<SubmitResult | null>(null);
    const [announcement, setAnnouncement] = useState("");
    // null while loading. Without a configured edition there is nothing to load.
    const [events, setEvents] = useState<RegisterEventOption[] | null>(() => (publicEditionId() ? null : []));
    const [eventsError, setEventsError] = useState<string | null>(() => (publicEditionId() ? null : EVENTS_UNAVAILABLE));
    const eventIds = useMemo(() => (events ?? []).map((e) => e.id), [events]);
    // null until loaded. If it cannot load, nothing is blocked here; the server checks on submit.
    const [access, setAccess] = useState<RegistrationAccess | null>(null);
    const closedTypes = useMemo(() => closedRegistrationTypes(access), [access]);
    const accessNotice = registrationAccessNotice(access);
    const typeOptions = useMemo(
        () =>
            REGISTRATION_TYPES.map((t) =>
                closedTypes.has(t.value) ? { ...t, label: `${t.label} (not open yet)` } : t,
            ),
        [closedTypes],
    );

    const loadAccess = useCallback(async () => {
        try {
            setAccess(await fetchRegistrationAccess());
        } catch {
            // Keep the last known status.
        }
    }, []);

    useEffect(() => {
        let cancelled = false;
        fetchRegistrationAccess()
            .then((status) => {
                if (!cancelled) setAccess(status);
            })
            .catch(() => undefined);
        return () => {
            cancelled = true;
        };
    }, []);

    useEffect(() => {
        const editionId = publicEditionId();
        if (!editionId) return;
        let cancelled = false;
        fetchPublishedEvents(editionId)
            .then((published) => {
                if (!cancelled) setEvents(publishedEventOptions(published));
            })
            .catch(() => {
                if (cancelled) return;
                setEvents([]);
                setEventsError(EVENTS_UNAVAILABLE);
            });
        return () => {
            cancelled = true;
        };
    }, []);

    const summaryRef = useRef<HTMLDivElement>(null);
    const headingRef = useRef<HTMLHeadingElement>(null);
    const submitErrorRef = useRef<HTMLDivElement>(null);
    /** Element to focus after the next render: "summary", "heading", "submit-error" or an element id. */
    const pendingFocus = useRef<string | null>(null);
    const idempotencyKey = useRef<string | null>(null);

    const steps = useMemo(
        () => STEPS.filter((s) => s.id !== "events" || choosesEvents(form.registrationType)),
        [form.registrationType],
    );
    const step = steps[Math.min(stepIndex, steps.length - 1)];
    const isLast = stepIndex === steps.length - 1;

    const errors = useMemo(
        () => (showErrors ? validateStep(step.id, form, closedTypes) : {}),
        [showErrors, step.id, form, closedTypes],
    );
    const summary = useMemo(() => toSummary(errors, form, eventIds), [errors, form, eventIds]);

    useEffect(() => {
        const target = pendingFocus.current;
        if (!target) return;
        pendingFocus.current = null;
        if (target === "summary") summaryRef.current?.focus();
        else if (target === "heading") headingRef.current?.focus();
        else if (target === "submit-error") submitErrorRef.current?.focus();
        else document.getElementById(target)?.focus();
    });

    function update<K extends keyof FormState>(key: K, value: FormState[K]) {
        setForm((f) => ({ ...f, [key]: value }));
    }

    function updateMember(key: string, patch: Partial<MemberState>) {
        setForm((f) => ({
            ...f,
            members: f.members.map((m) => (m.key === key ? { ...m, ...patch } : m)),
        }));
    }

    function addMember() {
        const m = newMember();
        setForm((f) => ({ ...f, members: [...f.members, m] }));
        setAnnouncement(`Team member ${form.members.length + 1} added.`);
        pendingFocus.current = memberFieldId(m.key, "name");
    }

    function removeMember(key: string, index: number) {
        setForm((f) => ({ ...f, members: f.members.filter((m) => m.key !== key) }));
        setAnnouncement(`Team member ${index + 1} removed.`);
        pendingFocus.current = "reg-add-member";
    }

    function goTo(index: number) {
        setShowErrors(false);
        setSubmitError(null);
        setStepIndex(index);
        pendingFocus.current = "heading";
        window.scrollTo({ top: 0, behavior: "smooth" });
    }

    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        if (submitting) return;
        const stepErrors = validateStep(step.id, form, closedTypes);
        if (Object.keys(stepErrors).length > 0) {
            if (showErrors) {
                // Summary is already rendered; it updates live, so just move focus to it.
                summaryRef.current?.focus();
            } else {
                setShowErrors(true);
                pendingFocus.current = "summary";
            }
            return;
        }
        if (!isLast) {
            goTo(stepIndex + 1);
            return;
        }
        // Final check over every step before sending.
        for (let i = 0; i < steps.length; i++) {
            if (Object.keys(validateStep(steps[i].id, form, closedTypes)).length > 0) {
                setStepIndex(i);
                setShowErrors(true);
                pendingFocus.current = "summary";
                return;
            }
        }
        setSubmitting(true);
        setSubmitError(null);
        if (!idempotencyKey.current) idempotencyKey.current = newIdempotencyKey();
        try {
            const res = await submitRegistration(toPayload(form), idempotencyKey.current);
            idempotencyKey.current = null;
            setResult({ id: res.id, name: form.fullName.trim(), email: form.email.trim() });
            window.scrollTo({ top: 0 });
        } catch (err) {
            if (err instanceof ApiError && err.status === 422) {
                setSubmitError(err.message);
                // The type or the registration window may have closed while the form was open.
                void loadAccess();
            } else if (err instanceof ApiError && err.status === 429) {
                setSubmitError(err.message);
            } else {
                setSubmitError(
                    err instanceof Error && err.message
                        ? `We could not submit your registration: ${err.message}`
                        : "We could not submit your registration. Please check your connection and try again.",
                );
            }
            pendingFocus.current = "submit-error";
        } finally {
            setSubmitting(false);
        }
    }

    function reset() {
        setForm(initialState);
        setResult(null);
        setStepIndex(0);
        setShowErrors(false);
        idempotencyKey.current = null;
        pendingFocus.current = "heading";
    }

    if (result) {
        return (
            <RegistrationSuccess
                name={result.name}
                email={result.email}
                referenceId={result.id}
                onRegisterAnother={reset}
            />
        );
    }

    const athlete = isAthlete(form.registrationType);
    const typeLabel = REGISTRATION_TYPES.find((t) => t.value === form.registrationType)?.label;

    return (
        <div>
            <StepIndicator steps={steps} currentIndex={stepIndex} onSelect={goTo} />

            <div role="status" aria-live="polite" className="sr-only">
                {announcement}
            </div>

            <form onSubmit={handleSubmit} noValidate aria-labelledby="reg-step-heading">
                <ErrorSummary ref={summaryRef} errors={summary} />

                {accessNotice && (
                    <div
                        role="status"
                        className="mb-8 flex items-start gap-3 rounded-xl border-2 border-[#4ceaee] bg-cyan-950/40 p-4 text-white"
                    >
                        <Info className="mt-0.5 h-5 w-5 shrink-0 text-[#4ceaee]" aria-hidden="true" />
                        <p>{accessNotice}</p>
                    </div>
                )}

                <h2
                    id="reg-step-heading"
                    ref={headingRef}
                    tabIndex={-1}
                    className="mb-2 font-ethnocentric text-xl tracking-wide text-white focus:outline-none md:text-2xl"
                >
                    <span className="sr-only">
                        Step {stepIndex + 1} of {steps.length}:{" "}
                    </span>
                    {step.title}
                </h2>
                <p className="mb-8 text-sm text-gray-300">
                    All fields are required unless marked <span className="text-white">(optional)</span>.
                    {typeLabel && stepIndex > 0 && (
                        <>
                            {" "}Registering as: <strong className="text-white">{typeLabel}</strong>.
                        </>
                    )}
                </p>

                <div className="space-y-8">
                    {step.id === "type" && (
                        <>
                            <RadioGroup
                                id={F.registrationType}
                                legend="How are you registering?"
                                largeLegend
                                columns={1}
                                options={typeOptions}
                                value={form.registrationType}
                                onChange={(v) => update("registrationType", v as FormState["registrationType"])}
                                error={errors[F.registrationType]}
                            />
                            <div role="status" aria-live="polite">
                                {form.registrationType &&
                                    closedTypes.has(form.registrationType) &&
                                    !errors[F.registrationType] &&
                                    !accessNotice && (
                                        <p className="flex items-start gap-2 rounded-xl border border-[#4ceaee]/60 bg-cyan-950/40 p-4 text-white">
                                            <Info className="mt-0.5 h-5 w-5 shrink-0 text-[#4ceaee]" aria-hidden="true" />
                                            <span>{closedTypeMessage(typeLabel ?? form.registrationType)}</span>
                                        </p>
                                    )}
                            </div>
                        </>
                    )}

                    {step.id === "personal" && (
                        <div className="grid gap-6 md:grid-cols-2">
                            <TextField
                                id={F.fullName}
                                label="Full name"
                                autoComplete="name"
                                value={form.fullName}
                                onChange={(v) => update("fullName", v)}
                                error={errors[F.fullName]}
                                className="md:col-span-2"
                            />
                            <TextField
                                id={F.email}
                                label="Email address"
                                type="email"
                                inputMode="email"
                                autoComplete="email"
                                value={form.email}
                                onChange={(v) => update("email", v)}
                                error={errors[F.email]}
                                hint="Use this email later to sign in with Google and view your registration."
                            />
                            <TextField
                                id={F.phone}
                                label="Phone number"
                                type="tel"
                                inputMode="tel"
                                autoComplete="tel"
                                value={form.phone}
                                onChange={(v) => update("phone", v)}
                                error={errors[F.phone]}
                                hint="Include the country code if outside India."
                            />
                            <TextField
                                id={F.institution}
                                label="Institution or organisation"
                                autoComplete="organization"
                                value={form.institution}
                                onChange={(v) => update("institution", v)}
                                error={errors[F.institution]}
                            />
                            <TextField
                                id={F.city}
                                label="City"
                                autoComplete="address-level2"
                                value={form.city}
                                onChange={(v) => update("city", v)}
                                error={errors[F.city]}
                            />
                            <TextField
                                id={F.age}
                                label="Age (in years)"
                                inputMode="numeric"
                                maxLength={3}
                                value={form.age}
                                onChange={(v) => update("age", v)}
                                error={errors[F.age]}
                            />
                            <SelectField
                                id={F.gender}
                                label="Gender"
                                optional
                                options={GENDERS}
                                placeholder="Choose (optional)"
                                value={form.gender}
                                onChange={(v) => update("gender", v)}
                            />
                            {form.registrationType === "escort" && (
                                <TextField
                                    id={F.accompanying}
                                    label="Name of the participant you will accompany"
                                    value={form.accompanying}
                                    onChange={(v) => update("accompanying", v)}
                                    error={errors[F.accompanying]}
                                    className="md:col-span-2"
                                />
                            )}
                        </div>
                    )}

                    {step.id === "accessibility" && (
                        <>
                            <fieldset className="space-y-6">
                                <legend className="mb-2 text-lg font-semibold text-white">Disability information</legend>
                                {!athlete && (
                                    <p className="text-sm text-gray-300">
                                        Share this only if you have a disability and would like us to know.
                                    </p>
                                )}
                                <div className="grid gap-6 md:grid-cols-2">
                                    <SelectField
                                        id={F.disabilityCategory}
                                        label="Disability category"
                                        optional={!athlete}
                                        options={DISABILITY_CATEGORIES}
                                        value={form.disabilityCategory}
                                        onChange={(v) =>
                                            update("disabilityCategory", v as FormState["disabilityCategory"])
                                        }
                                        error={errors[F.disabilityCategory]}
                                        hint={athlete ? "Used to place you in the right event category." : undefined}
                                    />
                                    {form.disabilityCategory === "other" && (
                                        <TextField
                                            id={F.disabilityOther}
                                            label="Describe your disability category"
                                            value={form.disabilityOther}
                                            onChange={(v) => update("disabilityOther", v)}
                                            error={errors[F.disabilityOther]}
                                        />
                                    )}
                                    <TextField
                                        id={F.udid}
                                        label="UDID or disability certificate number"
                                        optional
                                        maxLength={40}
                                        value={form.udid}
                                        onChange={(v) => update("udid", v)}
                                        error={errors[F.udid]}
                                        hint="Unique Disability ID card number, if you have one."
                                    />
                                    <TextField
                                        id={F.assistiveDevices}
                                        label="Assistive devices you use"
                                        optional
                                        value={form.assistiveDevices}
                                        onChange={(v) => update("assistiveDevices", v)}
                                        hint="For example: wheelchair, crutches, white cane, hearing aid."
                                        className="md:col-span-2"
                                    />
                                </div>
                            </fieldset>

                            <CheckboxGroup
                                id={F.accessibilityNeeds}
                                legend="Accessibility needs during the fest"
                                optional
                                hint="Select all that apply. This helps us arrange support in advance."
                                options={ACCESSIBILITY_NEEDS}
                                values={form.accessibilityNeeds}
                                onChange={(v) => update("accessibilityNeeds", v as FormState["accessibilityNeeds"])}
                            />
                            <TextField
                                id={F.accessibilityNotes}
                                label="Anything else we should know?"
                                optional
                                multiline
                                maxLength={1000}
                                value={form.accessibilityNotes}
                                onChange={(v) => update("accessibilityNotes", v)}
                                hint="For example: medication timings, or how you prefer to receive information."
                            />
                        </>
                    )}

                    {step.id === "events" && (
                        <>
                            {events === null && (
                                <p role="status" className="flex items-center gap-2 text-gray-200">
                                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                                    Loading the events open for registration…
                                </p>
                            )}
                            {eventsError && (
                                <p role="alert" className="rounded-xl border-2 border-red-400 bg-red-950/60 p-4 text-white">
                                    {eventsError}
                                </p>
                            )}
                            {events !== null && !eventsError && events.length === 0 && (
                                <p role="status" className="rounded-xl border border-white/15 bg-black/30 p-4 text-gray-200">
                                    No events are open for registration yet. Please check back soon.
                                </p>
                            )}
                            {events !== null && events.length > 0 && (
                            <CheckboxGroup
                                id={F.events}
                                legend={
                                    form.registrationType === "official"
                                        ? "Events you can officiate"
                                        : "Events you want to take part in"
                                }
                                optional={!athlete}
                                hint="Select all that apply. The final event list and categories will be confirmed closer to the fest."
                                columns={2}
                                options={events.map((ev) => ({
                                    value: ev.id,
                                    label: ev.name,
                                    description:
                                        [ev.team ? "Team event" : null, ev.note].filter(Boolean).join(". ") ||
                                        undefined,
                                }))}
                                values={form.events}
                                onChange={(v) => update("events", v)}
                                error={errors[F.events]}
                            />
                            )}

                            {form.registrationType === "team" && (
                                <fieldset className="space-y-6 rounded-xl border border-white/15 bg-black/30 p-5">
                                    <legend className="px-2 text-lg font-semibold text-white">Team details</legend>
                                    <TextField
                                        id={F.teamName}
                                        label="Team name"
                                        value={form.teamName}
                                        onChange={(v) => update("teamName", v)}
                                        error={errors[F.teamName]}
                                    />
                                    <div>
                                        <p id="reg-members-hint" className="mb-4 text-sm text-gray-300">
                                            You are registered as the team captain. Add the other members of your team
                                            below ({form.members.length}{" "}
                                            {form.members.length === 1 ? "member" : "members"} added).
                                        </p>
                                        <ol className="space-y-4">
                                            {form.members.map((m, i) => (
                                                <li key={m.key}>
                                                    <fieldset className="rounded-lg border border-white/15 p-4">
                                                        <legend className="px-2 font-semibold text-white">
                                                            Team member {i + 1}
                                                        </legend>
                                                        <div className="grid gap-4 md:grid-cols-3">
                                                            <TextField
                                                                id={memberFieldId(m.key, "name")}
                                                                label="Full name"
                                                                value={m.name}
                                                                onChange={(v) => updateMember(m.key, { name: v })}
                                                                error={errors[memberFieldId(m.key, "name")]}
                                                            />
                                                            <TextField
                                                                id={memberFieldId(m.key, "age")}
                                                                label="Age"
                                                                optional
                                                                inputMode="numeric"
                                                                maxLength={3}
                                                                value={m.age}
                                                                onChange={(v) => updateMember(m.key, { age: v })}
                                                                error={errors[memberFieldId(m.key, "age")]}
                                                            />
                                                            <SelectField
                                                                id={memberFieldId(m.key, "disability")}
                                                                label="Disability category"
                                                                optional
                                                                options={DISABILITY_CATEGORIES}
                                                                value={m.disabilityCategory}
                                                                onChange={(v) =>
                                                                    updateMember(m.key, {
                                                                        disabilityCategory:
                                                                            v as MemberState["disabilityCategory"],
                                                                    })
                                                                }
                                                            />
                                                        </div>
                                                        <SecondaryButton
                                                            type="button"
                                                            onClick={() => removeMember(m.key, i)}
                                                            className="mt-4"
                                                        >
                                                            <Trash2 className="h-5 w-5" aria-hidden="true" />
                                                            Remove team member {i + 1}
                                                        </SecondaryButton>
                                                    </fieldset>
                                                </li>
                                            ))}
                                        </ol>
                                        <SecondaryButton
                                            id="reg-add-member"
                                            type="button"
                                            onClick={addMember}
                                            className="mt-4"
                                            aria-describedby={
                                                errors[F.members] ? "reg-members-hint reg-team-members-error" : "reg-members-hint"
                                            }
                                        >
                                            <Plus className="h-5 w-5" aria-hidden="true" />
                                            Add team member
                                        </SecondaryButton>
                                        {errors[F.members] && (
                                            <p
                                                id="reg-team-members-error"
                                                className="mt-2 flex items-start gap-2 text-sm font-medium text-red-300"
                                            >
                                                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                                                <span>
                                                    <span className="sr-only">Error: </span>
                                                    {errors[F.members]}
                                                </span>
                                            </p>
                                        )}
                                    </div>
                                </fieldset>
                            )}
                        </>
                    )}

                    {step.id === "final" && (
                        <>
                            <fieldset className="space-y-6">
                                <legend className="mb-2 text-lg font-semibold text-white">Emergency contact</legend>
                                <div className="grid gap-6 md:grid-cols-3">
                                    <TextField
                                        id={F.emergencyName}
                                        label="Contact name"
                                        value={form.emergencyName}
                                        onChange={(v) => update("emergencyName", v)}
                                        error={errors[F.emergencyName]}
                                    />
                                    <TextField
                                        id={F.emergencyRelation}
                                        label="Relationship to you"
                                        value={form.emergencyRelation}
                                        onChange={(v) => update("emergencyRelation", v)}
                                        error={errors[F.emergencyRelation]}
                                        hint="For example: parent, coach."
                                    />
                                    <TextField
                                        id={F.emergencyPhone}
                                        label="Contact phone number"
                                        type="tel"
                                        inputMode="tel"
                                        value={form.emergencyPhone}
                                        onChange={(v) => update("emergencyPhone", v)}
                                        error={errors[F.emergencyPhone]}
                                    />
                                </div>
                            </fieldset>

                            <fieldset className="space-y-3">
                                <legend className="mb-2 text-lg font-semibold text-white">Consent</legend>
                                <Checkbox
                                    id={F.consentAccurate}
                                    label="I confirm that the information I have given is accurate."
                                    checked={form.consentAccurate}
                                    onChange={(v) => update("consentAccurate", v)}
                                    error={errors[F.consentAccurate]}
                                />
                                {athlete && (
                                    <Checkbox
                                        id={F.consentMedical}
                                        label="I am medically fit to take part in the events I have chosen, and I take part at my own risk."
                                        checked={form.consentMedical}
                                        onChange={(v) => update("consentMedical", v)}
                                        error={errors[F.consentMedical]}
                                    />
                                )}
                                <Checkbox
                                    id={F.consentData}
                                    label="I agree that IIT Delhi and the Office of Accessible Education may use my data, including disability information, only to organise Sangam and provide accessibility support."
                                    checked={form.consentData}
                                    onChange={(v) => update("consentData", v)}
                                    error={errors[F.consentData]}
                                />
                                <Checkbox
                                    id={F.consentMedia}
                                    label="I agree to photos and videos of me being used in Sangam publicity."
                                    optional
                                    checked={form.consentMedia}
                                    onChange={(v) => update("consentMedia", v)}
                                />
                            </fieldset>
                        </>
                    )}
                </div>

                {submitError && (
                    <div
                        ref={submitErrorRef}
                        tabIndex={-1}
                        role="alert"
                        className="mt-8 flex items-start gap-3 rounded-xl border-2 border-red-400 bg-red-950/60 p-4 text-white focus:outline-none"
                    >
                        <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-300" aria-hidden="true" />
                        <p>{submitError}</p>
                    </div>
                )}

                <div className="mt-10 flex flex-col-reverse gap-4 border-t border-white/10 pt-6 sm:flex-row sm:justify-between">
                    {stepIndex > 0 ? (
                        <SecondaryButton type="button" onClick={() => goTo(stepIndex - 1)}>
                            <ArrowLeft className="h-5 w-5" aria-hidden="true" />
                            Back
                        </SecondaryButton>
                    ) : (
                        <span />
                    )}
                    <PrimaryButton type="submit" disabled={submitting}>
                        {submitting ? (
                            <>
                                <Loader2 className="h-5 w-5 animate-spin motion-reduce:animate-none" aria-hidden="true" />
                                Submitting…
                            </>
                        ) : isLast ? (
                            "Submit registration"
                        ) : (
                            <>
                                Continue
                                <ArrowRight className="h-5 w-5" aria-hidden="true" />
                            </>
                        )}
                    </PrimaryButton>
                </div>
            </form>
        </div>
    );
}

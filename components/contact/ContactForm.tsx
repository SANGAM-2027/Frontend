"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { CheckCircle2, Loader2, AlertCircle, Send } from "lucide-react";
import { submitContact, type ContactMode } from "@/lib/api";
import {
    ErrorSummary,
    PrimaryButton,
    RadioGroup,
    TextField,
    optionId,
    type SummaryError,
} from "@/components/register/FormFields";

const MODES: { value: ContactMode; label: string; description?: string }[] = [
    { value: "email", label: "Email" },
    { value: "phone", label: "Phone call" },
    { value: "whatsapp", label: "WhatsApp (text)" },
    { value: "sign-language-video", label: "Sign-language video call", description: "Indian Sign Language (ISL)" },
];

interface State {
    name: string;
    email: string;
    phone: string;
    subject: string;
    message: string;
    mode: ContactMode | "";
}

const initial: State = { name: "", email: "", phone: "", subject: "", message: "", mode: "" };

const ID = {
    name: "contact-name",
    email: "contact-email",
    phone: "contact-phone",
    subject: "contact-subject",
    message: "contact-message",
    mode: "contact-mode",
} as const;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function validate(s: State): Record<string, string> {
    const e: Record<string, string> = {};
    if (!s.name.trim()) e[ID.name] = "Enter your name.";
    if (!s.email.trim()) e[ID.email] = "Enter your email address.";
    else if (!EMAIL_RE.test(s.email.trim())) e[ID.email] = "Enter an email address in the format name@example.com.";
    if (!s.mode) e[ID.mode] = "Choose how you would like us to contact you.";
    const needsPhone = s.mode === "phone" || s.mode === "whatsapp" || s.mode === "sign-language-video";
    if (needsPhone && !s.phone.trim()) e[ID.phone] = "Enter a phone number so we can reach you the way you chose.";
    else if (s.phone.trim() && !/^\+?\d{10,15}$/.test(s.phone.replace(/[\s\-()]/g, "")))
        e[ID.phone] = "Enter a phone number with 10 to 15 digits.";
    if (!s.subject.trim()) e[ID.subject] = "Enter a subject.";
    if (!s.message.trim()) e[ID.message] = "Enter your message.";
    else if (s.message.trim().length < 10) e[ID.message] = "Your message must be at least 10 characters long.";
    return e;
}

export default function ContactForm() {
    const [form, setForm] = useState<State>(initial);
    const [showErrors, setShowErrors] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState<string | null>(null);
    const [sent, setSent] = useState<{ id: string; mock?: boolean } | null>(null);

    const summaryRef = useRef<HTMLDivElement>(null);
    const resultRef = useRef<HTMLDivElement>(null);
    const pendingFocus = useRef<"summary" | "result" | null>(null);

    const errors = useMemo(() => (showErrors ? validate(form) : {}), [showErrors, form]);
    const summary: SummaryError[] = Object.entries(errors).map(([id, message]) => ({
        targetId: id === ID.mode ? optionId(ID.mode, form.mode || MODES[0].value) : id,
        message,
    }));

    useEffect(() => {
        const t = pendingFocus.current;
        if (!t) return;
        pendingFocus.current = null;
        if (t === "summary") summaryRef.current?.focus();
        else resultRef.current?.focus();
    });

    const set = <K extends keyof State>(k: K, v: State[K]) => setForm((f) => ({ ...f, [k]: v }));

    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        if (submitting) return;
        if (Object.keys(validate(form)).length > 0) {
            if (showErrors) summaryRef.current?.focus();
            else {
                setShowErrors(true);
                pendingFocus.current = "summary";
            }
            return;
        }
        setSubmitting(true);
        setSubmitError(null);
        try {
            const res = await submitContact({
                name: form.name.trim(),
                email: form.email.trim(),
                phone: form.phone.trim() || undefined,
                subject: form.subject.trim(),
                message: form.message.trim(),
                preferredContactMode: form.mode as ContactMode,
            });
            setSent({ id: res.id, mock: res.mock });
        } catch (err) {
            setSubmitError(
                err instanceof Error && err.message
                    ? `We could not send your message: ${err.message}. Please try again.`
                    : "We could not send your message. Please try again.",
            );
        } finally {
            setSubmitting(false);
            pendingFocus.current = "result";
        }
    }

    if (sent) {
        return (
            <div
                ref={resultRef}
                tabIndex={-1}
                role="status"
                className="rounded-2xl border border-white/10 bg-black/50 p-8 text-center shadow-2xl backdrop-blur-md focus:outline-none"
            >
                <CheckCircle2 className="mx-auto mb-4 h-14 w-14 text-cyan-400" aria-hidden="true" />
                <h2 className="font-ethnocentric text-xl tracking-wide text-white">Message sent</h2>
                <p className="mt-4 text-gray-200">
                    Thank you, {form.name.trim()}. The Sangam team will get back to you soon by your preferred mode of
                    contact.
                </p>
                <p className="mt-2 text-sm text-gray-300">
                    Reference: <span className="font-mono text-white">{sent.id}</span>
                </p>
                {sent.mock && (
                    <p className="mt-3 text-sm text-yellow-200">
                        Preview mode: the server is not connected yet, so this message was not delivered.
                    </p>
                )}
                <button
                    type="button"
                    onClick={() => {
                        setForm(initial);
                        setSent(null);
                        setShowErrors(false);
                    }}
                    className="mt-6 inline-flex min-h-12 items-center justify-center rounded-full border border-white/40 bg-white/5 px-6 py-3 font-semibold text-white hover:bg-white/15 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
                >
                    Send another message
                </button>
            </div>
        );
    }

    return (
        <section
            aria-labelledby="contact-form-heading"
            className="rounded-2xl border border-white/10 bg-black/50 p-6 shadow-2xl backdrop-blur-md sm:p-8"
        >
            <h2 id="contact-form-heading" className="mb-2 font-ethnocentric text-xl tracking-wide text-white">
                Send a <span className="text-cyan-400">message</span>
            </h2>
            <p className="mb-6 text-sm text-gray-300">
                All fields are required unless marked <span className="text-white">(optional)</span>.
            </p>

            <form onSubmit={handleSubmit} noValidate aria-labelledby="contact-form-heading" className="space-y-6">
                <ErrorSummary ref={summaryRef} errors={summary} />

                <div className="grid gap-6 md:grid-cols-2">
                    <TextField
                        id={ID.name}
                        label="Your name"
                        autoComplete="name"
                        value={form.name}
                        onChange={(v) => set("name", v)}
                        error={errors[ID.name]}
                    />
                    <TextField
                        id={ID.email}
                        label="Email address"
                        type="email"
                        inputMode="email"
                        autoComplete="email"
                        value={form.email}
                        onChange={(v) => set("email", v)}
                        error={errors[ID.email]}
                    />
                </div>

                <RadioGroup
                    id={ID.mode}
                    legend="How should we contact you?"
                    options={MODES}
                    value={form.mode}
                    onChange={(v) => set("mode", v as ContactMode)}
                    error={errors[ID.mode]}
                />

                <TextField
                    id={ID.phone}
                    label="Phone or WhatsApp number"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    optional={form.mode === "email" || form.mode === ""}
                    hint="Needed for phone, WhatsApp or video call replies."
                    value={form.phone}
                    onChange={(v) => set("phone", v)}
                    error={errors[ID.phone]}
                />

                <TextField
                    id={ID.subject}
                    label="Subject"
                    maxLength={150}
                    value={form.subject}
                    onChange={(v) => set("subject", v)}
                    error={errors[ID.subject]}
                />

                <TextField
                    id={ID.message}
                    label="Message"
                    multiline
                    rows={6}
                    maxLength={3000}
                    value={form.message}
                    onChange={(v) => set("message", v)}
                    error={errors[ID.message]}
                />

                {submitError && (
                    <div
                        ref={resultRef}
                        tabIndex={-1}
                        role="alert"
                        className="flex items-start gap-3 rounded-xl border-2 border-red-400 bg-red-950/60 p-4 text-white focus:outline-none"
                    >
                        <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-300" aria-hidden="true" />
                        <p>{submitError}</p>
                    </div>
                )}

                <PrimaryButton type="submit" disabled={submitting} className="w-full sm:w-auto">
                    {submitting ? (
                        <>
                            <Loader2 className="h-5 w-5 animate-spin motion-reduce:animate-none" aria-hidden="true" />
                            Sending…
                        </>
                    ) : (
                        <>
                            <Send className="h-5 w-5" aria-hidden="true" />
                            Send message
                        </>
                    )}
                </PrimaryButton>
            </form>
        </section>
    );
}

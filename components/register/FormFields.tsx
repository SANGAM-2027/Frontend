"use client";

import { AlertCircle } from "lucide-react";
import { forwardRef, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/*
 * Accessible form primitives shared by the registration and contact forms.
 * Every control has a real <label>, errors are linked via aria-describedby and
 * flagged with aria-invalid, and errors use an icon + text (never colour alone).
 */

export const inputBase =
    "w-full min-h-12 rounded-lg bg-black/60 px-4 py-3 text-base text-white placeholder:text-gray-400 " +
    "border transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4ceaee] " +
    "focus-visible:ring-offset-2 focus-visible:ring-offset-black disabled:opacity-60";

export function inputClass(hasError: boolean, extra?: string) {
    return cn(
        inputBase,
        hasError ? "border-2 border-red-400" : "border-white/30 hover:border-white/50",
        extra,
    );
}

export function describedBy(...ids: (string | false | undefined | null)[]) {
    const v = ids.filter(Boolean).join(" ");
    return v || undefined;
}

export function errorId(id: string) {
    return `${id}-error`;
}

export function hintId(id: string) {
    return `${id}-hint`;
}

export function FieldError({ id, message }: { id: string; message?: string }) {
    if (!message) return null;
    return (
        <p id={id} className="mt-2 flex items-start gap-2 text-sm font-medium text-red-300">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
                <span className="sr-only">Error: </span>
                {message}
            </span>
        </p>
    );
}

function LabelText({ label, optional }: { label: ReactNode; optional?: boolean }) {
    return (
        <>
            {label}
            {optional && <span className="ml-2 text-sm font-normal text-gray-400">(optional)</span>}
        </>
    );
}

interface BaseFieldProps {
    id: string;
    label: ReactNode;
    error?: string;
    hint?: ReactNode;
    optional?: boolean;
    className?: string;
}

interface TextFieldProps extends BaseFieldProps {
    value: string;
    onChange: (value: string) => void;
    type?: "text" | "email" | "tel" | "number" | "url";
    autoComplete?: string;
    inputMode?: "text" | "email" | "tel" | "numeric" | "decimal" | "url";
    multiline?: boolean;
    rows?: number;
    maxLength?: number;
    min?: number;
    max?: number;
}

export function TextField({
    id,
    label,
    error,
    hint,
    optional,
    className,
    value,
    onChange,
    type = "text",
    autoComplete,
    inputMode,
    multiline,
    rows = 4,
    maxLength,
    min,
    max,
}: TextFieldProps) {
    const common = {
        id,
        name: id,
        value,
        "aria-invalid": error ? (true as const) : undefined,
        "aria-describedby": describedBy(hint ? hintId(id) : undefined, error && errorId(id)),
        "aria-required": optional ? undefined : (true as const),
        maxLength,
    };
    return (
        <div className={className}>
            <label htmlFor={id} className="block text-base font-semibold text-white mb-2">
                <LabelText label={label} optional={optional} />
            </label>
            {hint && (
                <p id={hintId(id)} className="-mt-1 mb-2 text-sm text-gray-300">
                    {hint}
                </p>
            )}
            {multiline ? (
                <textarea
                    {...common}
                    rows={rows}
                    onChange={(e) => onChange(e.target.value)}
                    className={inputClass(!!error, "resize-y")}
                />
            ) : (
                <input
                    {...common}
                    type={type}
                    autoComplete={autoComplete}
                    inputMode={inputMode}
                    min={min}
                    max={max}
                    onChange={(e) => onChange(e.target.value)}
                    className={inputClass(!!error)}
                />
            )}
            <FieldError id={errorId(id)} message={error} />
        </div>
    );
}

interface SelectFieldProps extends BaseFieldProps {
    value: string;
    onChange: (value: string) => void;
    options: { value: string; label: string }[];
    placeholder?: string;
}

export function SelectField({
    id,
    label,
    error,
    hint,
    optional,
    className,
    value,
    onChange,
    options,
    placeholder = "Select an option",
}: SelectFieldProps) {
    return (
        <div className={className}>
            <label htmlFor={id} className="block text-base font-semibold text-white mb-2">
                <LabelText label={label} optional={optional} />
            </label>
            {hint && (
                <p id={hintId(id)} className="-mt-1 mb-2 text-sm text-gray-300">
                    {hint}
                </p>
            )}
            <select
                id={id}
                name={id}
                value={value}
                onChange={(e) => onChange(e.target.value)}
                aria-invalid={error ? true : undefined}
                aria-required={optional ? undefined : true}
                aria-describedby={describedBy(hint ? hintId(id) : undefined, error && errorId(id))}
                className={inputClass(!!error, "appearance-auto")}
            >
                <option value="" className="bg-gray-900">
                    {placeholder}
                </option>
                {options.map((o) => (
                    <option key={o.value} value={o.value} className="bg-gray-900">
                        {o.label}
                    </option>
                ))}
            </select>
            <FieldError id={errorId(id)} message={error} />
        </div>
    );
}

interface ChoiceOption {
    value: string;
    label: ReactNode;
    description?: ReactNode;
}

interface ChoiceGroupProps {
    /** Id of the group; each option gets `${id}-${value}`. */
    id: string;
    legend: ReactNode;
    error?: string;
    hint?: ReactNode;
    optional?: boolean;
    options: ChoiceOption[];
    columns?: 1 | 2 | 3;
    className?: string;
    /** Visually larger legend (used when the group is the whole step). */
    largeLegend?: boolean;
}

interface RadioGroupProps extends ChoiceGroupProps {
    value: string;
    onChange: (value: string) => void;
}

interface CheckboxGroupProps extends ChoiceGroupProps {
    values: string[];
    onChange: (values: string[]) => void;
}

export function optionId(groupId: string, value: string) {
    return `${groupId}-${value}`;
}

const gridCols = {
    1: "grid-cols-1",
    2: "grid-cols-1 sm:grid-cols-2",
    3: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3",
};

function ChoiceGroup({
    id,
    legend,
    error,
    hint,
    optional,
    options,
    columns = 2,
    className,
    largeLegend,
    type,
    isChecked,
    onToggle,
}: ChoiceGroupProps & {
    type: "radio" | "checkbox";
    isChecked: (value: string) => boolean;
    onToggle: (value: string, checked: boolean) => void;
}) {
    return (
        <fieldset
            id={id}
            className={className}
            aria-invalid={error ? true : undefined}
            aria-describedby={describedBy(hint ? hintId(id) : undefined, error && errorId(id))}
            {...(type === "radio" && !optional ? { "aria-required": true } : {})}
        >
            <legend
                className={cn(
                    "font-semibold text-white mb-2",
                    largeLegend ? "text-xl" : "text-base",
                )}
            >
                <LabelText label={legend} optional={optional} />
            </legend>
            {hint && (
                <p id={hintId(id)} className="mb-3 text-sm text-gray-300">
                    {hint}
                </p>
            )}
            <div className={cn("grid gap-3", gridCols[columns])}>
                {options.map((o) => {
                    const oid = optionId(id, o.value);
                    const checked = isChecked(o.value);
                    const descId = o.description ? `${oid}-desc` : undefined;
                    return (
                        <label
                            key={o.value}
                            htmlFor={oid}
                            className={cn(
                                "flex min-h-12 cursor-pointer items-start gap-3 rounded-lg border px-4 py-3 transition-colors",
                                "has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-[#4ceaee] has-[:focus-visible]:ring-offset-2 has-[:focus-visible]:ring-offset-black",
                                checked
                                    ? "border-2 border-[#4ceaee] bg-cyan-400/10"
                                    : error
                                      ? "border-red-400/70 bg-black/40 hover:bg-white/5"
                                      : "border-white/25 bg-black/40 hover:bg-white/5",
                            )}
                        >
                            <input
                                id={oid}
                                name={id}
                                type={type}
                                value={o.value}
                                checked={checked}
                                onChange={(e) => onToggle(o.value, e.target.checked)}
                                aria-describedby={descId}
                                className="mt-0.5 h-6 w-6 shrink-0 cursor-pointer accent-[#4ceaee] focus:outline-none"
                            />
                            <span className="flex flex-col">
                                <span className="text-base text-white">{o.label}</span>
                                {o.description && (
                                    <span id={descId} className="text-sm text-gray-300">
                                        {o.description}
                                    </span>
                                )}
                            </span>
                        </label>
                    );
                })}
            </div>
            <FieldError id={errorId(id)} message={error} />
        </fieldset>
    );
}

export function RadioGroup({ value, onChange, ...rest }: RadioGroupProps) {
    return (
        <ChoiceGroup
            {...rest}
            type="radio"
            isChecked={(v) => v === value}
            onToggle={(v) => onChange(v)}
        />
    );
}

export function CheckboxGroup({ values, onChange, ...rest }: CheckboxGroupProps) {
    return (
        <ChoiceGroup
            {...rest}
            type="checkbox"
            isChecked={(v) => values.includes(v)}
            onToggle={(v, checked) =>
                onChange(checked ? [...values, v] : values.filter((x) => x !== v))
            }
        />
    );
}

interface CheckboxProps {
    id: string;
    label: ReactNode;
    checked: boolean;
    onChange: (checked: boolean) => void;
    error?: string;
    optional?: boolean;
}

export function Checkbox({ id, label, checked, onChange, error, optional }: CheckboxProps) {
    return (
        <div>
            <label
                htmlFor={id}
                className={cn(
                    "flex min-h-12 cursor-pointer items-start gap-3 rounded-lg border px-4 py-3",
                    "has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-[#4ceaee] has-[:focus-visible]:ring-offset-2 has-[:focus-visible]:ring-offset-black",
                    error ? "border-2 border-red-400" : "border-white/25 bg-black/40",
                )}
            >
                <input
                    id={id}
                    name={id}
                    type="checkbox"
                    checked={checked}
                    onChange={(e) => onChange(e.target.checked)}
                    aria-invalid={error ? true : undefined}
                    aria-required={optional ? undefined : true}
                    aria-describedby={error ? errorId(id) : undefined}
                    className="mt-0.5 h-6 w-6 shrink-0 cursor-pointer accent-[#4ceaee] focus:outline-none"
                />
                <span className="text-base text-white">
                    <LabelText label={label} optional={optional} />
                </span>
            </label>
            <FieldError id={errorId(id)} message={error} />
        </div>
    );
}

export interface SummaryError {
    /** Id of the element to focus when the link is followed. */
    targetId: string;
    message: string;
}

/**
 * Error summary. Receives focus when shown (the parent passes a ref and calls
 * focus()); each entry links to and focuses the offending field.
 */
export const ErrorSummary = forwardRef<HTMLDivElement, { errors: SummaryError[]; title?: string }>(
    function ErrorSummary({ errors, title = "There is a problem" }, ref) {
        if (errors.length === 0) return null;
        return (
            <div
                ref={ref}
                tabIndex={-1}
                aria-labelledby="error-summary-title"
                className="mb-8 rounded-xl border-2 border-red-400 bg-red-950/60 p-5 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
                <h2
                    id="error-summary-title"
                    className="flex items-center gap-2 text-lg font-bold text-white"
                >
                    <AlertCircle className="h-5 w-5 text-red-300" aria-hidden="true" />
                    {title}
                </h2>
                <p className="mt-1 text-sm text-gray-200">
                    {errors.length === 1
                        ? "Fix the following error to continue:"
                        : `Fix the following ${errors.length} errors to continue:`}
                </p>
                <ul className="mt-3 list-disc space-y-1 pl-6">
                    {errors.map((e) => (
                        <li key={e.targetId + e.message}>
                            <a
                                href={`#${e.targetId}`}
                                onClick={(ev) => {
                                    const el = document.getElementById(e.targetId);
                                    if (!el) return;
                                    ev.preventDefault();
                                    const focusable =
                                        el.matches("input, select, textarea, button")
                                            ? el
                                            : el.querySelector<HTMLElement>(
                                                  "input, select, textarea, button",
                                              );
                                    el.scrollIntoView({ block: "center" });
                                    (focusable ?? el).focus({ preventScroll: true });
                                }}
                                className="inline-block py-1 text-red-200 underline underline-offset-4 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
                            >
                                {e.message}
                            </a>
                        </li>
                    ))}
                </ul>
            </div>
        );
    },
);

export function PrimaryButton({
    children,
    className,
    ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement>) {
    return (
        <button
            {...props}
            className={cn(
                "inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#4ceaee] px-6 py-3 text-base font-bold text-black",
                "transition-colors hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-60",
                "focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black",
                className,
            )}
        >
            {children}
        </button>
    );
}

export function SecondaryButton({
    children,
    className,
    ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement>) {
    return (
        <button
            {...props}
            className={cn(
                "inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-white/40 bg-white/5 px-6 py-3 text-base font-semibold text-white",
                "transition-colors hover:bg-white/15 disabled:cursor-not-allowed disabled:opacity-60",
                "focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4ceaee] focus-visible:ring-offset-2 focus-visible:ring-offset-black",
                className,
            )}
        >
            {children}
        </button>
    );
}

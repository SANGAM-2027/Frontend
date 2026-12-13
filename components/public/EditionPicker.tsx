"use client";

import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { publicEditionId } from "@/lib/api-config";
import { PrimaryButton, TextField } from "@/components/register/FormFields";

export function useEditionId(): { editionId: string; setEditionId: (value: string) => void } {
    const searchParams = useSearchParams();
    const initial = useMemo(
        () => (searchParams.get("editionId") || publicEditionId()).trim(),
        [searchParams],
    );
    const [editionId, setEditionId] = useState(initial);
    return { editionId, setEditionId };
}

/** Only shown when the site has no configured edition, for example in a fresh local checkout. */
export default function EditionPicker({
    editionId,
    onChange,
}: {
    editionId: string;
    onChange: (value: string) => void;
}) {
    const [draft, setDraft] = useState(editionId);
    if (publicEditionId()) return null;
    return (
        <form
            className="mb-8 rounded-2xl border border-white/10 bg-black/50 p-5"
            onSubmit={(event) => {
                event.preventDefault();
                onChange(draft.trim());
            }}
        >
            <TextField
                id="edition-id"
                label="Edition ID"
                value={draft}
                onChange={setDraft}
                hint="Ask the organisers for the edition UUID, or set NEXT_PUBLIC_EDITION_ID."
            />
            <div className="mt-4">
                <PrimaryButton type="submit">Load edition</PrimaryButton>
            </div>
        </form>
    );
}

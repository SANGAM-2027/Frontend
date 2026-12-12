"use client";

import OpsShell from "@/components/ops/OpsShell";
import VolunteerScanner from "@/components/volunteer/VolunteerScanner";

export default function VolunteerPage() {
    return (
        <OpsShell title="Volunteer scanner" allowedRoles={["volunteer"]}>
            <VolunteerScanner />
        </OpsShell>
    );
}

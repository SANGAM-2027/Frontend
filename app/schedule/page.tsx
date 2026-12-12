import type { Metadata } from "next";
import { Suspense } from "react";
import PublicSchedule from "@/components/public/PublicSchedule";

export const metadata: Metadata = {
    title: "Schedule",
    description: "Published Sangam event schedule and fixtures.",
};

export default function SchedulePage() {
    return (
        <div className="min-h-screen bg-black px-4 pt-28 pb-16 text-white">
            <div className="mx-auto max-w-5xl">
                <h1 className="font-ethnocentric text-3xl tracking-wide md:text-5xl">
                    Event <span className="text-[#4ceaee]">schedule</span>
                </h1>
                <p className="mt-4 max-w-2xl text-gray-200">
                    Published sessions and fixtures for the current edition. Times are shown in your local time zone.
                </p>
                <div className="mt-8">
                    <Suspense fallback={<p role="status">Loading schedule…</p>}>
                        <PublicSchedule />
                    </Suspense>
                </div>
            </div>
        </div>
    );
}

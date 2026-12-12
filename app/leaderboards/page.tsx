import type { Metadata } from "next";
import { Suspense } from "react";
import PublicLeaderboards from "@/components/public/PublicLeaderboards";

export const metadata: Metadata = {
    title: "Leaderboards",
    description: "Live Sangam leaderboards by event, sport, and institution.",
};

export default function LeaderboardsPage() {
    return (
        <div className="min-h-screen bg-black px-4 pt-28 pb-16 text-white">
            <div className="mx-auto max-w-5xl">
                <h1 className="font-ethnocentric text-3xl tracking-wide md:text-5xl">
                    Live <span className="text-[#4ceaee]">leaderboards</span>
                </h1>
                <p className="mt-4 max-w-2xl text-gray-200">
                    Rankings update from finalized match results. Points are 3 for a win, 1 for a draw, and 0 for a loss.
                </p>
                <div className="mt-8">
                    <Suspense fallback={<p role="status">Loading leaderboards…</p>}>
                        <PublicLeaderboards />
                    </Suspense>
                </div>
            </div>
        </div>
    );
}

import type { Metadata } from "next";
import TeamPage from "@/components/TeamPage";

export const metadata: Metadata = {
    title: "Team",
    description:
        "Meet the team organising Sangam, IIT Delhi's inclusive sports fest, and read about Sangam and the Office of Accessible Education.",
};

export default function Team() {
    return (
        <div className="flex min-h-screen flex-col items-center justify-between">
            <TeamPage />
        </div>
    );
}

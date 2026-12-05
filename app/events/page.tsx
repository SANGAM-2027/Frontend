import type { Metadata } from "next";
import EventsPage from "@/components/Events";

export const metadata: Metadata = {
    title: "Events",
    description: "Events at Sangam, IIT Delhi's inclusive sports fest for athletes with disabilities.",
};

export default function Page() {
    return (
        <EventsPage />
    );
}

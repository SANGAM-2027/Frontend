import Hero2 from "@/components/Hero2";
import FaqSection from "@/components/FaqSection";
import MapSection from "@/components/MapSection";
import type { Metadata } from "next";
import { SITE_URL } from "@/components/brand";

const description =
  "Sangam is IIT Delhi's inclusive sports fest for athletes with disabilities, organised with the Office of Accessible Education (OAE). Explore the events, venues and how to register.";

export const metadata: Metadata = {
  title: { absolute: "Sangam | IIT Delhi's Inclusive Sports Fest for Athletes with Disabilities" },
  description,
  keywords: [
    "Sangam",
    "IIT Delhi",
    "Office of Accessible Education",
    "OAE",
    "para sports",
    "persons with disabilities",
    "PwD sports",
    "inclusive sports fest",
    "accessible sports",
  ],
  openGraph: {
    title: "Sangam | IIT Delhi",
    description,
    url: SITE_URL,
    siteName: "Sangam, IIT Delhi",
    locale: "en_IN",
    type: "website",
  },
};

// <main id="main-content"> is provided by app/layout.tsx.
export default function Home() {
  return (
    <div className="flex min-h-screen flex-col">
      <Hero2 />
      <MapSection />
      <FaqSection />
    </div>
  );
}

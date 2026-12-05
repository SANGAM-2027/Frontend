import type { Metadata } from "next";
import Image from "next/image";
import ContactDetails from "@/components/contact/ContactDetails";
import ContactForm from "@/components/contact/ContactForm";

export const metadata: Metadata = {
    title: "Contact | Sangam IIT Delhi",
    description:
        "Contact the Sangam team at the Office of Accessible Education, IIT Delhi. Reach us by email, phone, WhatsApp or a sign-language video call.",
    alternates: { canonical: "/contact" },
    openGraph: {
        title: "Contact | Sangam IIT Delhi",
        description: "Get in touch with the Sangam team at the Office of Accessible Education, IIT Delhi.",
        url: "/contact",
    },
};

export default function ContactPage() {
    return (
        <div className="relative min-h-screen overflow-hidden bg-black text-white">
            <div className="absolute inset-0 z-0" aria-hidden="true">
                <Image src="/backgrounds/about-bg.png" alt="" fill className="object-cover opacity-30" priority />
                <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/60 to-black/95" />
            </div>

            <div className="container relative z-10 mx-auto px-4 pt-28 pb-16">
                <header className="mb-12 text-center">
                    <h1 className="font-ethnocentric text-3xl font-bold tracking-wider text-white drop-shadow-lg md:text-5xl">
                        CONTACT <span className="text-cyan-400">US</span>
                    </h1>
                    <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-gray-200 md:text-lg">
                        Questions about events, eligibility, travel or accessibility support? Write to us and the Sangam
                        team at the Office of Accessible Education will get back to you.
                    </p>
                </header>

                <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[2fr_3fr]">
                    <ContactDetails />
                    <ContactForm />
                </div>
            </div>
        </div>
    );
}

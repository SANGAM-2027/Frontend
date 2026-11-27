import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import RegistrationForm from "@/components/register/RegistrationForm";

export const metadata: Metadata = {
    title: "Register | Sangam IIT Delhi",
    description:
        "Register for Sangam, IIT Delhi's sports fest for persons with disabilities, organised with the Office of Accessible Education. Sign up as a participant, team, escort, official or volunteer.",
    alternates: { canonical: "/register" },
    openGraph: {
        title: "Register | Sangam IIT Delhi",
        description: "Sign up for Sangam, IIT Delhi's inclusive sports fest for persons with disabilities.",
        url: "/register",
    },
};

export default function RegisterPage() {
    return (
        <div className="relative min-h-screen overflow-hidden bg-black text-white">
            <div className="absolute inset-0 z-0" aria-hidden="true">
                <Image src="/backgrounds/about-bg.png" alt="" fill className="object-cover opacity-30" priority />
                <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/60 to-black/95" />
            </div>

            <div className="container relative z-10 mx-auto px-4 pt-28 pb-16">
                <header className="mb-10 text-center">
                    <h1 className="font-ethnocentric text-3xl font-bold tracking-wider text-white drop-shadow-lg md:text-5xl">
                        <span className="text-cyan-400">REGISTER</span> FOR SANGAM
                    </h1>
                    <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-gray-200 md:text-lg">
                        Sign up as a participant, team, escort, official or volunteer. It takes about 5 minutes, and
                        you can go back to earlier steps at any time. Need help filling this in?{" "}
                        <Link
                            href="/contact"
                            className="text-cyan-300 underline underline-offset-4 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
                        >
                            Contact the Sangam team
                        </Link>
                        .
                    </p>
                </header>

                <div className="mx-auto max-w-4xl rounded-2xl border border-white/10 bg-black/50 p-5 shadow-2xl backdrop-blur-md sm:p-8 md:p-10">
                    <RegistrationForm />
                </div>
            </div>
        </div>
    );
}

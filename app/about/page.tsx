import type { Metadata } from "next";
import Image from "next/image";
import { ChevronRight } from "lucide-react";

export const metadata: Metadata = {
    title: "About | Sangam IIT Delhi",
    description:
        "SANGAM, IIT Delhi's inclusive sports initiative: from about 100 participants in 2024 to an expected 400+ athletes from 60+ institutes in 2027.",
    alternates: { canonical: "/about" },
    openGraph: {
        title: "About | Sangam IIT Delhi",
        description: "SANGAM: A Journey of Inclusion Through Sports.",
        url: "/about",
    },
};

const bodyFont = { fontFamily: "var(--font-geist-sans)" };

const milestones = [
    { year: "2024", label: "Inception" },
    { year: "2025", label: "Foundation" },
    { year: "2026", label: "Expansion" },
    { year: "2027", label: "Pan-India" },
];

const stats = [
    { value: "400+", label: "Expected athletes in 2027" },
    { value: "60+", label: "Expected participating institutes" },
    { value: "~100", label: "Participants in 2024" },
];

const journey = [
    {
        year: "2024",
        title: "The Beginning",
        body: "The inaugural edition of SANGAM marked the beginning of an initiative to create an inclusive sporting platform for students with disabilities. The event brought together students from IIT Delhi and colleges across Delhi/NCR, establishing a space for sporting excellence, interaction and camaraderie. With an initial participation of approximately 100 students, the first edition laid the foundation for what would become a growing inclusive sports movement.",
    },
    {
        year: "2025",
        title: "Building on the Foundation",
        body: "The second edition continued the vision of the inaugural event, bringing together IIT Delhi students and participants from colleges across Delhi/NCR. Building on the experience and enthusiasm of the first edition, SANGAM further strengthened its commitment to accessible sports, equal participation and an inclusive sporting environment.",
    },
    {
        year: "2026",
        title: "Expanding Horizons",
        body: "The 2026 edition marked an important milestone in SANGAM's journey, with participation expanding beyond Delhi/NCR to include students from other IITs. This expansion transformed SANGAM into a broader inter-institutional sporting platform, creating opportunities for greater collaboration, participation and representation among students with disabilities.",
    },
    {
        year: "2027",
        title: "Towards a Pan-India Platform",
        body: "The upcoming edition of SANGAM aims to take this vision further, with an expected participation of 400+ student athletes from 60+ institutes across India. This next chapter represents an important step towards building a nationwide community that celebrates sporting talent, diversity and inclusion.",
    },
];

const photos = [
    {
        src: "/about/sangam-cricket.webp",
        width: 1290,
        height: 860,
        alt: "A batter in a blue jersey swings at a red ball during a SANGAM cricket match, as a fielder in black watches from the off side.",
    },
    {
        src: "/about/sangam-award-ceremony.webp",
        width: 866,
        height: 577,
        alt: "Two student athletes in wheelchairs hold their SANGAM certificates and medals on stage, with three guests standing behind them.",
    },
    {
        src: "/about/sangam-blind-chess.webp",
        width: 800,
        height: 534,
        alt: "Two players lean over a tactile chess board at a SANGAM blind chess match, feeling the pieces with their hands.",
    },
];

export default function AboutPage() {
    return (
        <div className="relative min-h-screen overflow-hidden bg-black text-white">
            <div className="a11y-decor absolute inset-0 z-0" aria-hidden="true">
                <Image src="/backgrounds/about-bg.png" alt="" fill className="object-cover opacity-30" priority />
                <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/60 to-black/95" />
            </div>

            <div className="container relative z-10 mx-auto px-4 pt-28 pb-16">
                {/* Hero */}
                <header className="mx-auto mb-14 max-w-4xl text-center">
                    <p className="mb-4 text-xs font-semibold uppercase tracking-[0.3em] text-cyan-400 md:text-sm" style={bodyFont}>
                        SANGAM · The journey so far
                    </p>
                    <h1 className="font-ethnocentric text-2xl font-bold leading-tight tracking-wider text-white drop-shadow-lg sm:text-3xl md:text-5xl">
                        SANGAM: A Journey of <span className="text-cyan-400">Inclusion</span> Through Sports
                    </h1>
                    <p className="mt-5 text-lg font-medium text-purple-300 md:text-xl" style={bodyFont}>
                        From a regional initiative to a national platform for inclusive sports
                    </p>
                    <p className="mx-auto mt-6 max-w-3xl text-base leading-relaxed text-gray-200 md:text-lg" style={bodyFont}>
                        SANGAM, IIT Delhi&apos;s inclusive sports initiative, has grown steadily since its inception, bringing
                        together students with disabilities through the spirit of sportsmanship, participation and inclusion. What
                        began as an initiative connecting IIT Delhi and institutions across Delhi/NCR has evolved into a wider
                        platform, welcoming participation from IITs and institutions across India.
                    </p>
                </header>

                {/* Director welcome address */}
                <section
                    aria-labelledby="director-welcome-heading"
                    className="mx-auto mb-14 max-w-4xl rounded-2xl border border-white/10 bg-black/50 p-6 shadow-2xl backdrop-blur-md md:p-8"
                >
                    <h2
                        id="director-welcome-heading"
                        className="font-ethnocentric text-xl tracking-wider text-cyan-400 md:text-2xl"
                    >
                        Welcome Address — Director, IIT Delhi
                    </h2>
                    <p className="mt-3 text-sm leading-relaxed text-gray-200 md:text-base" style={bodyFont}>
                        A welcome to SANGAM participants from our partner universities across India.
                    </p>
                    <div className="relative mt-6 aspect-video overflow-hidden rounded-2xl border border-white/10 bg-black shadow-2xl">
                        <video
                            className="h-full w-full"
                            controls
                            playsInline
                            preload="metadata"
                            controlsList="nodownload"
                        >
                            <source src="/videos/director-welcome.mp4" type="video/mp4" />
                            {/* Captions: add <track kind="captions" src="/videos/director-welcome.vtt" srcLang="en" label="English" default /> once a .vtt file is available. */}
                            Your browser does not support embedded video. The welcome address from the Director of IIT Delhi
                            cannot be played here.
                        </video>
                    </div>
                </section>

                {/* Milestone strip */}
                <section aria-labelledby="milestones-heading" className="mx-auto mb-10 max-w-5xl">
                    <h2 id="milestones-heading" className="sr-only">Milestones</h2>
                    <ol className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-0">
                        {milestones.map((step, index) => (
                            <li key={step.year} className="flex items-center">
                                <div className="flex-1 rounded-xl border border-white/10 bg-black/50 px-4 py-4 text-center backdrop-blur-md">
                                    <p className="font-ethnocentric text-lg text-cyan-400 md:text-xl">{step.year}</p>
                                    <p className="mt-1 text-sm uppercase tracking-widest text-gray-200" style={bodyFont}>
                                        {step.label}
                                    </p>
                                </div>
                                {index < milestones.length - 1 && (
                                    <ChevronRight className="hidden h-6 w-6 shrink-0 text-purple-400 md:mx-1 md:block" aria-hidden="true" />
                                )}
                            </li>
                        ))}
                    </ol>
                </section>

                {/* Key stats */}
                <section aria-labelledby="stats-heading" className="mx-auto mb-20 max-w-5xl">
                    <h2 id="stats-heading" className="sr-only">SANGAM in numbers</h2>
                    <ul className="grid gap-4 sm:grid-cols-3 md:gap-6">
                        {stats.map((stat) => (
                            <li
                                key={stat.label}
                                className="rounded-2xl border border-white/10 bg-black/50 p-6 text-center shadow-2xl backdrop-blur-md"
                            >
                                <p className="bg-gradient-to-r from-cyan-300 to-purple-400 bg-clip-text font-ethnocentric text-3xl font-bold text-transparent md:text-4xl">
                                    {stat.value}
                                </p>
                                <p className="mt-2 text-sm uppercase tracking-widest text-gray-200" style={bodyFont}>
                                    {stat.label}
                                </p>
                            </li>
                        ))}
                    </ul>
                </section>

                {/* Our Journey */}
                <section aria-labelledby="journey-heading" className="mx-auto mb-20 max-w-4xl">
                    <h2
                        id="journey-heading"
                        className="mb-10 text-center font-ethnocentric text-2xl tracking-wider text-white md:text-4xl"
                    >
                        Our <span className="text-cyan-400">Journey</span>
                    </h2>
                    <ol className="relative ml-3 space-y-10 border-l border-white/15 md:ml-6">
                        {journey.map((step) => (
                            <li key={step.year} className="relative pl-8 md:pl-12">
                                <span
                                    className="absolute -left-[9px] top-6 h-4 w-4 rounded-full border-2 border-cyan-400 bg-purple-500 shadow-[0_0_12px_rgba(76,234,238,0.6)]"
                                    aria-hidden="true"
                                />
                                <article className="rounded-2xl border border-white/10 bg-black/50 p-6 shadow-2xl backdrop-blur-md md:p-8">
                                    <h3 className="font-ethnocentric text-base tracking-wide text-white md:text-lg">
                                        <span className="text-cyan-400">{step.year}</span>
                                        <span className="mx-2 text-purple-400" aria-hidden="true">|</span>
                                        <span className="sr-only">: </span>
                                        {step.title}
                                    </h3>
                                    <p className="mt-4 text-sm leading-relaxed text-gray-100 md:text-base" style={bodyFont}>
                                        {step.body}
                                    </p>
                                </article>
                            </li>
                        ))}
                    </ol>
                </section>

                {/* Photos */}
                <section aria-labelledby="photos-heading" className="mx-auto mb-20 max-w-6xl">
                    <h2 id="photos-heading" className="sr-only">Photos from SANGAM</h2>
                    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 md:gap-6">
                        {photos.map((photo, index) => (
                            <li
                                key={photo.src}
                                className={`relative aspect-[3/2] overflow-hidden rounded-2xl border border-white/10 shadow-2xl ${index === 0 ? "sm:col-span-2 lg:col-span-1" : ""}`}
                            >
                                <Image
                                    src={photo.src}
                                    alt={photo.alt}
                                    fill
                                    sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                                    className="object-cover transition-transform duration-500 hover:scale-105"
                                />
                            </li>
                        ))}
                    </ul>
                </section>

                {/* Closing */}
                <section
                    aria-labelledby="closing-heading"
                    className="mx-auto max-w-4xl rounded-2xl border border-white/10 bg-black/50 p-8 text-center shadow-2xl backdrop-blur-md md:p-12"
                >
                    <h2 id="closing-heading" className="font-ethnocentric text-xl tracking-wider text-cyan-400 md:text-3xl">
                        Growing Together, Inspiring Change
                    </h2>
                    <div className="mt-6 space-y-4 text-base leading-relaxed text-gray-100 md:text-lg" style={bodyFont}>
                        <p>
                            From its beginnings with approximately 100 participants to an anticipated gathering of over 400 athletes
                            from 60+ institutions, SANGAM&apos;s journey reflects the growing recognition of inclusive sports in
                            higher education.
                        </p>
                        <p>
                            With every edition, SANGAM continues to strengthen its vision of a sporting environment where ability is
                            celebrated, barriers are challenged and every student gets an opportunity to participate, compete and
                            excel.
                        </p>
                    </div>
                    <p className="mt-8 bg-gradient-to-r from-cyan-300 via-cyan-400 to-purple-400 bg-clip-text font-ethnocentric text-lg font-bold tracking-wide text-transparent md:text-2xl">
                        SANGAM – Celebrating Ability. Championing Inclusion.
                    </p>
                </section>
            </div>
        </div>
    );
}

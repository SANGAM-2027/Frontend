"use client";

import { motion, Variants } from "framer-motion";
import { Calendar, Medal, School, Trophy, Users, type LucideIcon } from "lucide-react";
import { about, site, type StatIcon } from "@/lib/data";

const statIcons: Record<StatIcon, LucideIcon> = {
    users: Users,
    school: School,
    trophy: Trophy,
    calendar: Calendar,
    medal: Medal,
};

const bodyFont = { fontFamily: "var(--font-geist-sans)" };

// Animation variants
const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: {
            staggerChildren: 0.2,
        },
    },
};

const itemVariants: Variants = {
    hidden: { opacity: 0, y: 30 },
    visible: {
        opacity: 1,
        y: 0,
        transition: { duration: 0.6, ease: "easeOut" }
    },
};

export default function AboutSection() {
    return (
        <section id="about" aria-labelledby="about-heading" className="relative z-20 w-full scroll-mt-24 text-left text-white">
            <div className="container mx-auto px-4 pt-8 pb-16">

                {/* Title */}
                <motion.div
                    initial={{ opacity: 0, y: -30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, ease: "easeOut" }}
                    className="text-center mb-16"
                >
                    <h2 id="about-heading" className="text-4xl md:text-5xl font-bold tracking-wider text-white drop-shadow-lg">
                        <span className="text-cyan-400">ABOUT</span> SANGAM
                    </h2>
                </motion.div>

                {/* Content Section */}
                <motion.div
                    variants={containerVariants}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true }}
                    className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start mb-24"
                >
                    {/* Sangam */}
                    <motion.div variants={itemVariants} className="bg-black/50 backdrop-blur-md p-8 rounded-2xl border border-white/10 shadow-2xl">
                        <h2 className="font-ethnocentric text-cyan-400 text-lg mb-4">{about.sangam.heading}</h2>
                        <div className="space-y-4 text-sm md:text-base leading-relaxed tracking-wide text-gray-100" style={bodyFont}>
                            {about.sangam.paragraphs.map((p) => (
                                <p key={p}>{p}</p>
                            ))}
                        </div>
                    </motion.div>

                    {/* OAE */}
                    <motion.div variants={itemVariants} className="bg-black/50 backdrop-blur-md p-8 rounded-2xl border border-white/10 shadow-2xl">
                        <h2 className="font-ethnocentric text-cyan-400 text-lg mb-4">{about.oae.heading}</h2>
                        <div className="space-y-4 text-sm md:text-base leading-relaxed tracking-wide text-gray-100" style={bodyFont}>
                            {about.oae.paragraphs.map((p) => (
                                <p key={p}>{p}</p>
                            ))}
                            <p>
                                <a
                                    href={about.oae.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-cyan-300 underline underline-offset-4 hover:text-white"
                                >
                                    Visit the {site.organiser.name} website
                                    <span className="sr-only"> (opens in a new tab)</span>
                                </a>
                            </p>
                        </div>
                    </motion.div>
                </motion.div>

                {/* Stats */}
                <section aria-labelledby="stats-heading" className="mb-24">
                    <h2 id="stats-heading" className="sr-only">Sangam in numbers</h2>
                    <ul className="grid grid-cols-2 md:grid-cols-4 gap-6">
                        {about.stats.map((stat) => {
                            const Icon = statIcons[stat.icon];
                            return (
                                <StatCard
                                    key={stat.label}
                                    icon={<Icon className="w-8 h-8 text-cyan-400" aria-hidden="true" />}
                                    number={stat.number}
                                    label={stat.label}
                                    note={stat.note}
                                />
                            );
                        })}
                    </ul>
                </section>

                {/* Mission */}
                <section aria-labelledby="mission-heading" className="mb-24 bg-black/50 backdrop-blur-md p-8 rounded-2xl border border-white/10 shadow-2xl">
                    <h2 id="mission-heading" className="font-ethnocentric text-cyan-400 text-lg mb-4">{about.mission.heading}</h2>
                    <ul className="list-disc pl-6 space-y-2 text-sm md:text-base leading-relaxed text-gray-100" style={bodyFont}>
                        {about.mission.points.map((point) => (
                            <li key={point}>{point}</li>
                        ))}
                    </ul>
                </section>

            </div>
        </section>
    );
}

function StatCard({ icon, number, label, note }: { icon: React.ReactNode; number: string; label: string; note?: string }) {
    return (
        <li className="bg-black/50 backdrop-blur-md p-6 rounded-xl border border-white/10 flex flex-col items-center justify-center text-center">
            <div className="mb-4 p-3 bg-white/5 rounded-full">{icon}</div>
            <p className="text-3xl font-bold text-white drop-shadow-md">{number}</p>
            <p className="mt-1 text-gray-200 text-sm tracking-widest uppercase" style={bodyFont}>{label}</p>
            {note && <p className="mt-1 text-xs text-gray-300" style={bodyFont}>{note}</p>}
        </li>
    );
}

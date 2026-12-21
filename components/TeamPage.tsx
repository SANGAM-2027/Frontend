'use client';
import Image from "next/image";
import { GlowingEffect } from "@/components/ui/glowing-effect";
import { motion, Variants } from "framer-motion";
import { Linkedin, Mail, UserRound } from "lucide-react";
import { teamByGroup, teamGroupLabels, teamGroupOrder, type TeamMember } from "@/lib/data";
import { useReduceMotion } from "@/components/a11y/settings";
import Link from "next/link";
import AboutSection from "@/components/AboutSection";

const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: {
            staggerChildren: 0.2,
        },
    },
};

const sectionVariants: Variants = {
    hidden: { opacity: 0, y: 30 },
    visible: {
        opacity: 1,
        y: 0,
        transition: { duration: 0.6, ease: "easeOut" }
    },
};

type Size = "lg" | "sm";

function initialsOf(name: string): string {
    const words = name
        .replace(/^(Prof|Dr|Mr|Ms|Mrs)\.?\s+/i, "")
        .split(/\s+/)
        .filter(Boolean);
    const first = words[0]?.[0] ?? "";
    const last = words.length > 1 ? words[words.length - 1][0] : "";
    return (first + last).toUpperCase();
}

/** Initials avatar used until real photos are supplied. Decorative: the name is shown as text on the card. */
function Avatar({ member, size }: { member: TeamMember; size: Size }) {
    const box = size === "lg" ? "h-40 w-40 text-5xl" : "h-24 w-24 sm:h-32 sm:w-32 text-2xl sm:text-4xl";
    if (member.image) {
        return (
            <Image
                src={member.image}
                height={size === "lg" ? 400 : 300}
                width={size === "lg" ? 400 : 300}
                className={`${box} rounded-full object-cover`}
                alt=""
            />
        );
    }
    return (
        <div
            aria-hidden="true"
            className={`${box} flex items-center justify-center rounded-full border border-cyan-400/40 bg-gradient-to-br from-cyan-500/25 via-black to-purple-500/25 font-bold tracking-wider text-cyan-200 shadow-[0_0_30px_rgba(34,211,238,0.15)]`}
        >
            {member.confirmed ? initialsOf(member.name) : <UserRound className="h-1/2 w-1/2 text-white/50" />}
        </div>
    );
}

function MemberCard({ member, size }: { member: TeamMember; size: Size }) {
    const reduceMotion = useReduceMotion();
    const lg = size === "lg";
    const displayName = member.confirmed ? member.name : "To be announced";
    return (
        <li className={lg ? "w-full max-w-sm flex justify-center" : "flex justify-center w-[46%] sm:w-auto"}>
            <div className={`relative rounded-2xl border border-neutral-800 ${lg ? "w-[85vw] md:w-80" : "w-full sm:w-60"}`}>
                <GlowingEffect
                    spread={lg ? 80 : 60}
                    glow={true}
                    disabled={reduceMotion}
                    proximity={64}
                    inactiveZone={0.01}
                    borderWidth={lg ? 4 : 3}
                />
                <div className={`relative flex h-full flex-col justify-end overflow-hidden rounded-xl bg-black ${lg ? "p-6" : "p-4"}`}>
                    <div className="relative flex flex-col gap-3 items-center">
                        <Avatar member={member} size={size} />
                        <div className="w-full text-center">
                            <h3
                                className={`font-bold text-wrap leading-tight ${lg ? "text-lg" : "text-xs sm:text-sm"} ${member.confirmed ? "text-white" : "text-white/70 italic"}`}
                            >
                                {displayName}
                            </h3>
                            <p className={`text-neutral-300 mt-1 text-wrap ${lg ? "text-xs" : "sm:text-xs text-[11px]"}`}>
                                {member.role}
                            </p>
                            {member.department && (
                                <p className={`text-neutral-400 mt-0.5 text-wrap ${lg ? "text-xs" : "sm:text-xs text-[11px]"}`}>
                                    {member.department}
                                </p>
                            )}
                        </div>
                        <SocialLinks member={member} size={lg ? 18 : 14} gap={lg ? "gap-3" : "gap-2"} />
                    </div>
                </div>
            </div>
        </li>
    );
}

function SocialLinks({ member, size, gap }: { member: TeamMember; size: number; gap: string }) {
    if (!member.linkedin && !member.email) return null;
    return (
        <div className={`flex justify-center ${gap}`}>
            {member.linkedin && (
                <Link
                    href={member.linkedin.startsWith('http') ? member.linkedin : `https://${member.linkedin}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${member.name} on LinkedIn (opens in a new tab)`}
                    className="p-1 rounded text-neutral-300 hover:text-white transition-colors"
                >
                    <Linkedin size={size} aria-hidden="true" />
                </Link>
            )}
            {member.email && (
                <Link
                    href={`mailto:${member.email}`}
                    aria-label={`Email ${member.name}`}
                    className="p-1 rounded text-neutral-300 hover:text-white transition-colors"
                >
                    <Mail size={size} aria-hidden="true" />
                </Link>
            )}
        </div>
    );
}

export default function TeamPage() {
    return (
        <section className="relative w-full min-h-screen bg-black font-ethnocentric">
            {/* Fixed Background */}
            <div className="a11y-decor fixed top-0 left-0 w-full h-full z-0 pointer-events-none" aria-hidden="true">
                <Image
                    src="/backgrounds/background.png"
                    alt=""
                    fill
                    className="object-cover opacity-60"
                    priority
                />
            </div>

            {/* Content Container */}
            <div className="relative z-20 container mx-auto px-4 py-24 text-white text-center">
                <motion.h1
                    initial={{ opacity: 0, y: -30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8 }}
                    className="text-3xl md:text-5xl font-bold tracking-wide uppercase mb-8 md:mb-16 drop-shadow-lg font-ethno"
                >
                    MEET OUR TEAM
                </motion.h1>

                <motion.div
                    variants={containerVariants}
                    initial="hidden"
                    animate="visible"
                    className="flex flex-col items-center gap-12 md:gap-24 w-full md:max-w-[calc(100vw-200px)] mx-auto relative z-20"
                >

                    {teamGroupOrder.map((group) => {
                        const members = teamByGroup(group);
                        if (members.length === 0) return null;
                        const size: Size = group === "student-coordinators" ? "sm" : "lg";
                        const headingId = `team-${group}`;
                        return (
                            <motion.section
                                key={group}
                                variants={sectionVariants}
                                aria-labelledby={headingId}
                                className="w-full flex flex-col items-center gap-6"
                            >
                                <h2 id={headingId} className="text-2xl md:text-3xl font-bold tracking-wider uppercase text-white/90 font-ethno">
                                    {teamGroupLabels[group]}
                                </h2>
                                <ul
                                    role="list"
                                    className={size === "lg" ? "flex flex-wrap justify-center gap-6 w-full" : "flex flex-wrap justify-evenly sm:gap-4 gap-1 w-full"}
                                >
                                    {members.map((member) => (
                                        <MemberCard key={member.name} member={member} size={size} />
                                    ))}
                                </ul>
                            </motion.section>
                        );
                    })}
                </motion.div>
            </div>

            <AboutSection />
        </section>
    );
}

"use client";

import Image from "next/image";
import { CardSpotlight } from "@/components/ui/card-spotlight";
import { motion, Variants } from "framer-motion";
import Link from "next/link";
import { ChevronUp, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { currentEvents, classesSummary, type SangamEvent } from "@/lib/data";

const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: {
            staggerChildren: 0.1,
        },
    },
};

const cardVariants: Variants = {
    hidden: { opacity: 0, y: 30 },
    visible: {
        opacity: 1,
        y: 0,
        transition: { duration: 0.5, ease: "easeOut" }
    },
};

// blue-400: >= 4.5:1 on black
const CARD_COLOR = "#60A5FA";

function EventCard({ event }: { event: SangamEvent }) {
    const [open, setOpen] = useState(false);
    const openRef = useRef<HTMLButtonElement>(null);
    const closeRef = useRef<HTMLButtonElement>(null);
    const panelId = `details-${event.id}`;
    // Move focus into the panel once it has opened.
    useEffect(() => {
        if (open) closeRef.current?.focus();
    }, [open]);
    const close = () => {
        setOpen(false);
        openRef.current?.focus();
    };

    return (
        <motion.li
            variants={cardVariants}
            onKeyDown={(e) => {
                if (open && e.key === "Escape") close();
            }}
            className="relative w-full max-w-[360px] min-h-[26rem]"
        >
            <CardSpotlight
                className="h-full w-full flex flex-col items-center gap-4 p-5 border border-white/10 rounded-xl"
                color={CARD_COLOR}
                backgroundImage="/backgrounds/events_card_bg.png"
            >
                {event.image && (
                    /* PNG Container - Centered */
                    <div className="flex items-center justify-center relative z-20 w-full h-[140px] group-hover/spotlight:scale-110 transition-transform duration-500">
                        {/* Decorative glow behind the PNG */}
                        <div
                            aria-hidden="true"
                            className="a11y-decor absolute inset-0 rounded-full blur-3xl opacity-0 group-hover/spotlight:opacity-60 transition-opacity"
                            style={{ backgroundColor: `${CARD_COLOR}40` }} // 25% opacity
                        />

                        <Image
                            src={event.image}
                            alt=""
                            width={130}
                            height={130}
                            className="relative z-30 object-contain drop-shadow-lg"
                        />
                    </div>
                )}

                <h3
                    className="text-sm font-bold tracking-widest uppercase relative z-20 text-center font-ethnocentric w-full break-words px-2 leading-tight"
                    style={{ color: CARD_COLOR }}
                >
                    {event.name}
                </h3>

                <p className="relative z-20 text-sm text-gray-200 text-center leading-relaxed">
                    {event.description}
                </p>

                <div className="relative z-20 w-full mt-auto border-t border-white/10 pt-3">
                    <button
                        ref={openRef}
                        type="button"
                        aria-expanded={open}
                        aria-controls={panelId}
                        onClick={() => setOpen(true)}
                        className="flex w-full items-center justify-center gap-2 rounded-lg border border-white/30 px-3 py-2 text-sm font-semibold text-white hover:bg-white/10"
                    >
                        Event details
                        <span className="sr-only"> for {event.name}</span>
                        <ChevronUp aria-hidden="true" className="h-4 w-4" />
                    </button>
                </div>
            </CardSpotlight>

            {/* Details slide up over the card, so the grid never changes size. */}
            <div
                id={panelId}
                role="region"
                aria-label={`${event.name} details`}
                className={`a11y-panel-solid absolute inset-0 z-30 flex flex-col rounded-xl border border-blue-400/60 bg-neutral-950 p-5 text-sm text-gray-300 duration-300 ${open ? "visible translate-y-0 opacity-100 transition-[opacity,transform]" : "invisible translate-y-4 opacity-0 transition-[opacity,transform,visibility]"}`}
            >
                <div className="mb-3 flex items-start justify-between gap-3 border-b border-white/10 pb-3">
                    <p className="font-ethnocentric text-xs uppercase leading-tight tracking-widest" style={{ color: CARD_COLOR }}>
                        {event.name}
                    </p>
                    <button
                        ref={closeRef}
                        type="button"
                        onClick={close}
                        aria-label={`Close ${event.name} details`}
                        className="shrink-0 rounded-full border border-white/30 p-1 text-white hover:bg-white/10"
                    >
                        <X aria-hidden="true" className="h-4 w-4" />
                    </button>
                </div>
                <dl className="min-h-0 flex-1 space-y-2 overflow-y-auto" tabIndex={open ? 0 : -1}>
                    <div>
                        <dt className="font-semibold text-white">Who can take part</dt>
                        <dd>{event.eligibility}</dd>
                    </div>
                    <div>
                        <dt className="font-semibold text-white">Classes</dt>
                        <dd>{classesSummary(event)}</dd>
                    </div>
                    <div>
                        <dt className="font-semibold text-white">Format</dt>
                        <dd>
                            {event.format}
                            {event.teamEvent ? " (team event)" : ""}
                        </dd>
                    </div>
                    <div>
                        <dt className="font-semibold text-white">Venue</dt>
                        <dd>{event.venue}</dd>
                    </div>
                </dl>
            </div>
        </motion.li>
    );
}

export default function EventsPage() {
    return (
        <section className="relative w-full min-h-screen overflow-y-auto text-white py-20 pb-40" aria-labelledby="events-heading">
            {/* Background Image */}
            <div className="a11y-decor fixed inset-0 -z-10" aria-hidden="true">
                <Image
                    src="/backgrounds/bg_events.png"
                    alt=""
                    fill
                    className="object-cover"
                    priority
                />
            </div>

            <div className="relative z-10 container mx-auto px-4 flex flex-col items-center">
                <h1 id="events-heading" className="sr-only">Sangam events</h1>
                <motion.h2
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8 }}
                    className="text-4xl font-bold tracking-wider uppercase md:text-6xl mb-4 mt-6 text-center font-ethnocentric"
                >
                    Events
                </motion.h2>

                <motion.p
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2, duration: 0.5 }}
                    className="text-sm md:text-base text-center text-gray-300 mb-12 tracking-wide max-w-2xl"
                >
                    Para-sports at SANGAM. Athletes compete in classes by disability for
                    fair competition. Final events, categories and venues will be confirmed closer to the fest.
                    Questions?{" "}
                    <Link href="/contact" className="underline underline-offset-4 hover:text-cyan-400 transition-colors">
                        Contact us
                    </Link>
                    .
                </motion.p>

                <motion.ul
                    variants={containerVariants}
                    initial="hidden"
                    animate="visible"
                    className="grid w-full max-w-7xl auto-rows-fr grid-cols-1 justify-items-center gap-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
                >
                    {currentEvents.map((event) => (
                        <EventCard key={event.id} event={event} />
                    ))}
                </motion.ul>
            </div>

        </section>
    );
}

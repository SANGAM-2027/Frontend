"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, ChevronDown, ChevronUp } from "lucide-react";
import { cn } from "@/lib/utils";
import { ShootingStars } from "@/components/ui/shooting-stars";
import { StarsBackground } from "@/components/ui/stars-background";
import { useReduceMotion } from "@/components/a11y/settings";
import { faqs } from "@/lib/data";


export default function FaqSection() {
    const [openId, setOpenId] = useState<string | null>(null);
    const [showAll, setShowAll] = useState(false);
    const reduceMotion = useReduceMotion();

    const displayedFaqs = showAll ? faqs : faqs.slice(0, 4);

    return (
        <section className="relative w-full py-24 text-white overflow-hidden bg-black" aria-labelledby="faq-heading">
            {/* Background Image */}
            <div className="a11y-decor absolute inset-0 z-0 bg-neutral-900/50" aria-hidden="true">
                {!reduceMotion && (
                    <div data-motion-heavy className="absolute inset-0">
                        <ShootingStars />
                        <StarsBackground />
                    </div>
                )}
            </div>

            {/* Decorative Elements */}
            <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-cyan-500/50 to-transparent z-10" />
            <div className="absolute bottom-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-cyan-500/50 to-transparent z-10" />

            <div className="container mx-auto px-4 md:px-6 relative z-10 max-w-7xl">
                <div className="text-center mb-20 relative">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6 }}
                        viewport={{ once: true }}
                    >
                        <h2 id="faq-heading" className="text-4xl md:text-6xl font-bold font-ethnocentric tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-white to-cyan-400 drop-shadow-[0_0_15px_rgba(34,211,238,0.5)]">
                            FAQs
                        </h2>
                        <p className="mt-4 text-cyan-200/80 text-lg tracking-widest font-light">
                            EVERYTHING YOU NEED TO KNOW
                        </p>
                    </motion.div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {displayedFaqs.map((faq, index) => (
                        <motion.div
                            key={faq.id}
                            initial={{ opacity: 0, scale: 0.9 }}
                            whileInView={{ opacity: 1, scale: 1 }}
                            transition={{ duration: 0.4, delay: index * 0.1 }}
                            viewport={{ once: true }}
                            className="group relative rounded-2xl overflow-hidden h-fit"
                        >
                            {/* Glassmorphism Card */}
                            <div className="absolute inset-0 bg-white/5 backdrop-blur-md border border-white/10 transition-all duration-300 group-hover:bg-white/10 group-hover:border-cyan-500/30 group-hover:shadow-[0_0_30px_rgba(6,182,212,0.15)] rounded-2xl" />

                            <div className="relative z-10">
                                <h3>
                                <button
                                    type="button"
                                    id={`faq-question-${faq.id}`}
                                    aria-expanded={openId === faq.id}
                                    aria-controls={`faq-answer-${faq.id}`}
                                    onClick={() => setOpenId(openId === faq.id ? null : faq.id)}
                                    className="flex items-center justify-between w-full p-8 text-left rounded-2xl"
                                >
                                    <span className={cn(
                                        "text-lg font-medium transition-all duration-300 pr-8",
                                        openId === faq.id
                                            ? "text-cyan-400 drop-shadow-[0_0_8px_rgba(34,211,238,0.4)]"
                                            : "text-white/90 group-hover:text-white"
                                    )}>
                                        {faq.question}
                                    </span>
                                    <span aria-hidden="true" className={cn(
                                        "flex-shrink-0 p-2 rounded-full border border-white/10 bg-white/5 transition-all duration-500 group-hover:border-cyan-500/50 group-hover:bg-cyan-500/10",
                                        openId === faq.id ? "rotate-45 bg-cyan-500/20 border-cyan-500" : "rotate-0"
                                    )}>
                                        {openId === faq.id ? (
                                            <Plus className="w-6 h-6 text-cyan-400" />
                                        ) : (
                                            <Plus className="w-6 h-6 text-white/70 group-hover:text-cyan-400" />
                                        )}
                                    </span>
                                </button>
                                </h3>

                                <AnimatePresence>
                                    {openId === faq.id && (
                                        <motion.div
                                            initial={{ height: 0, opacity: 0 }}
                                            animate={{ height: "auto", opacity: 1 }}
                                            exit={{ height: 0, opacity: 0 }}
                                            transition={{ duration: 0.3, ease: "easeInOut" }}
                                            id={`faq-answer-${faq.id}`}
                                            role="region"
                                            aria-labelledby={`faq-question-${faq.id}`}
                                        >
                                            <div className="px-8 pb-8 pt-0">
                                                <div aria-hidden="true" className="h-px w-full bg-gradient-to-r from-transparent via-white/10 to-transparent mb-6" />
                                                <div className="text-base leading-relaxed text-blue-100/85">
                                                    <p className="text-white/80">{faq.answer}</p>
                                                    {faq.bullets && faq.bullets.length > 0 && (
                                                        <ul className="mt-3 list-disc space-y-1 pl-6 text-white/80">
                                                            {faq.bullets.map((b) => (
                                                                <li key={b}>{b}</li>
                                                            ))}
                                                        </ul>
                                                    )}
                                                </div>
                                            </div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>
                        </motion.div>
                    ))}
                </div>

                {/* Show More Button */}
                {faqs.length > 4 && (
                    <div className="mt-12 text-center">
                        <button
                            type="button"
                            aria-expanded={showAll}
                            onClick={() => setShowAll(!showAll)}
                            className="inline-flex items-center gap-2 px-8 py-3 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 font-medium tracking-wide transition-all duration-300 hover:bg-cyan-500/20 hover:border-cyan-500/60 hover:shadow-[0_0_20px_rgba(6,182,212,0.3)] group"
                        >
                            {showAll ? (
                                <>
                                    SHOW LESS <ChevronUp aria-hidden="true" className="w-5 h-5 transition-transform group-hover:-translate-y-1" />
                                </>
                            ) : (
                                <>
                                    SEE MORE <ChevronDown aria-hidden="true" className="w-5 h-5 transition-transform group-hover:translate-y-1" />
                                </>
                            )}
                        </button>
                    </div>
                )}
            </div>
        </section>
    );
}

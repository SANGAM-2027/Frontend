"use client";

import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";

interface MapElement {
    id: string;
    name: string | string[];
    image: string;
    x: number; // Percentage 0-100
    y: number; // Percentage 0-100
    width: number; // Percentage
    groupId?: string; // For linking elements like gates
}

const mapElements: MapElement[] = [
    // Gates (Linked) - Group "gates"
    { id: "gate1", name: "Main Gate", image: "/maps/icons/gate1.png", x: 69, y: 7.5, width: 7.3, groupId: "gates" },
    { id: "gate2", name: "Gate 2", image: "/maps/icons/gate2.png", x: 90, y: 18, width: 7.3, groupId: "gates" },
    { id: "gate3", name: "Gate 3", image: "/maps/icons/gate3.png", x: 92, y: 48.5, width: 7.3, groupId: "gates" },
    { id: "gate4", name: "Gate 4", image: "/maps/icons/gate4.png", x: 22, y: 80, width: 7.3, groupId: "gates" },
    { id: "gate5", name: "Gate 5", image: "/maps/icons/gate5.png", x: 6, y: 61.5, width: 7.3, groupId: "gates" },
    { id: "gate6", name: "Gate 6", image: "/maps/icons/gate6.png", x: 21.5, y: 14, width: 7.3, groupId: "gates" },

    // Metro (Linked) - Group "metro"
    { id: "iitmetro", name: "IIT Metro", image: "/maps/icons/iitmetro.png", x: 63.5, y: 10, width: 5, groupId: "metro" },
    { id: "rkmetro", name: "R.K. Puram Metro", image: "/maps/icons/rkmetro.png", x: 29, y: 14, width: 5, groupId: "metro" },

    // Basketball (Linked) - Group "basky"
    // Renamed to "Basketball Grounds"
    { id: "basky1", name: "Basketball Grounds", image: "/maps/icons/basky1.png", x: 45.3, y: 47, width: 2.3, groupId: "basky" },
    { id: "basky2", name: "Basketball Grounds", image: "/maps/icons/basky2.png", x: 45.3, y: 53.2, width: 2.3, groupId: "basky" },

    // Individual Sports
    { id: "cricket", name: "Cricket Ground", image: "/maps/icons/cricket.png", x: 47.7, y: 48.5, width: 3.5 },
    { id: "football", name: "Football Ground", image: "/maps/icons/football.png", x: 40.7, y: 47.5, width: 5 },
    { id: "tennis", name: "Tennis Courts", image: "/maps/icons/tennis.png", x: 27.8, y: 37.5, width: 3.2 },
    { id: "volley", name: "Volleyball Court", image: "/maps/icons/volley.png", x: 27.8, y: 32.6, width: 2.3 },
    { id: "hockey", name: "Hockey & Athletics", image: "/maps/icons/hockey-athy.png", x: 51.6, y: 47, width: 6 },

    // Complex (Multi-sport tooltip)
    {
        id: "mittal",
        name: ["Mittal Sports Complex", "Badminton", "Table Tennis", "Squash", "Chess"],
        image: "/maps/icons/mittal.png",
        x: 50,
        y: 50.7,
        width: 4
    },
    {
        id: "sac",
        name: ["Student Activity Center", "Weightlifting"],
        image: "/maps/icons/sac.png",
        x: 33,
        y: 48,
        width: 4.5
    },
];

export default function MapSection() {
    const [hoveredId, setHoveredId] = useState<string | null>(null);

    // Helper to determine if an element should be highlighted
    const isHighlighted = (element: MapElement) => {
        if (!hoveredId) return false;
        if (element.id === hoveredId) return true;

        // Find the currently hovered element to check its group
        const hoveredElement = mapElements.find(e => e.id === hoveredId);
        if (hoveredElement?.groupId && hoveredElement.groupId === element.groupId) {
            return true;
        }
        return false;
    };

    return (
        <section className="w-full py-20 relative flex flex-col items-center justify-center overflow-hidden" aria-labelledby="map-heading">
            <div className="a11y-decor absolute inset-0 z-0 bg-blue-500/50" aria-hidden="true">
                <Image
                    src="/backgrounds/map_bg.png"
                    alt=""
                    fill
                    className="object-cover opacity-60"
                    quality={100}
                    priority
                />
                <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-transparent to-black z-10" />
            </div>

            <div className="container mx-auto px-4 z-10 w-full h-full flex flex-col">

                <h2
                    id="map-heading"
                    className="text-4xl md:text-6xl font-bold text-center text-white mb-8 relative z-10 tracking-wider"
                    style={{ fontFamily: 'var(--font-ethno)' }}
                >
                    CAMPUS MAP
                </h2>

                <div className="flex-1 flex items-center justify-center w-full">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.8, delay: 0.2 }}
                        className="relative w-full max-w-6xl aspect-[16/9]"
                    // Removed overflow-hidden here to allow tooltips to show outside
                    >
                        {/* Base Map */}
                        <Image
                            src="/maps/iitdmap.png"
                            alt="Map of the IIT Delhi campus showing the gates, nearby metro stations and the sports venues listed below"
                            fill
                            className="object-contain" // Changed to contain to show full map
                            quality={100}
                        />

                        {/* Interactive Elements Overlay */}
                        <div className="absolute inset-0 z-20">
                            {mapElements.map((element) => {
                                const highlighted = isHighlighted(element);
                                // For basketball, only show tooltip on basky1
                                const showTooltip = highlighted && !(element.groupId === "basky" && element.id !== "basky1");

                                return (
                                    <button
                                        type="button"
                                        key={element.id}
                                        aria-label={Array.isArray(element.name) ? `${element.name[0]}: ${element.name.slice(1).join(", ")}` : element.name}
                                        className="absolute cursor-pointer rounded-md p-0 bg-transparent border-0"
                                        style={{
                                            left: `${element.x}%`,
                                            top: `${element.y}%`,
                                            width: `${element.width}%`,
                                            aspectRatio: '1/1',
                                            zIndex: highlighted ? 50 : 20, // Bring to front when highlighted (but container stays same size)
                                        }}
                                        onMouseEnter={() => setHoveredId(element.id)}
                                        onMouseLeave={() => setHoveredId(null)}
                                        onFocus={() => setHoveredId(element.id)}
                                        onBlur={() => setHoveredId(null)}
                                    >
                                        {/* Visual Element - Scales on hover */}
                                        <motion.div
                                            className="w-full h-full relative"
                                            animate={{
                                                scale: highlighted ? 1.3 : 1,
                                                filter: highlighted ? "drop-shadow(0 0 8px rgba(59, 130, 246, 0.6))" : "drop-shadow(0 0 2px rgba(0,0,0,0.3))"
                                            }}
                                            transition={{ type: "spring", stiffness: 300, damping: 20 }}
                                        >
                                            <Image
                                                src={element.image}
                                                alt=""
                                                fill
                                                className="object-contain" // Changed to contain to avoid cropping if aspect ratio is different
                                                sizes="(max-width: 768px) 10vw, 5vw"
                                            />

                                            {/* Tooltip */}
                                            <AnimatePresence>
                                                {showTooltip && (
                                                    <motion.div
                                                        initial={{ opacity: 0, y: element.groupId === "gates" ? 2 : 5, scale: 0.8 }}
                                                        animate={{ opacity: 1, y: 0, scale: 1 }}
                                                        exit={{ opacity: 0, y: element.groupId === "gates" ? 0 : 2, scale: 0.9 }}
                                                        aria-hidden="true"
                                                        className={`absolute left-1/2 -translate-x-1/2 bottom-full ${element.groupId === "gates" ? "-mb-2 md:-mb-3" : "mb-1 md:mb-2"} bg-blue-950/90 border border-blue-400/30 backdrop-blur-md px-1.5 py-0.5 md:px-3 md:py-2 rounded-lg pointer-events-none min-w-max z-50 shadow-xl flex items-center justify-center`}
                                                    >
                                                        {Array.isArray(element.name) ? (
                                                            <div className="flex flex-col items-center gap-0.5 md:gap-1">
                                                                <span className="text-blue-100 font-bold text-[10px] md:text-xs uppercase tracking-wider border-b border-white/10 pb-0.5 md:pb-1 mb-0.5 md:mb-1 w-full text-center">
                                                                    {element.name[0]}
                                                                </span>
                                                                {element.name.slice(1).map((subItem, idx) => (
                                                                    <span key={idx} className="text-white text-[9px] md:text-[11px] leading-tight">
                                                                        {subItem}
                                                                    </span>
                                                                ))}
                                                            </div>
                                                        ) : (
                                                            <span className="text-white font-bold text-[10px] md:text-xs lg:text-sm whitespace-nowrap tracking-wide leading-none">
                                                                {element.name}
                                                            </span>
                                                        )}
                                                    </motion.div>
                                                )}
                                            </AnimatePresence>
                                        </motion.div>
                                    </button>
                                );
                            })}
                        </div>
                    </motion.div>
                </div>

                {/* Text alternative to the visual map */}
                <ul className="sr-only">
                    {mapElements
                        .filter((el) => !(el.groupId === "basky" && el.id !== "basky1"))
                        .map((el) => (
                            <li key={el.id}>
                                {Array.isArray(el.name) ? `${el.name[0]}: ${el.name.slice(1).join(", ")}` : el.name}
                            </li>
                        ))}
                </ul>
            </div>
        </section>
    );
}

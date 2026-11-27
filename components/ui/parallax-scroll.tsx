"use client";
import { useScroll, useTransform, motion, MotionValue } from "framer-motion";
import { useRef, useState, useEffect } from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { useReduceMotion } from "@/components/a11y/settings";

export type GalleryImage = string | { src: string; alt: string };

const heights = [
    "h-64",
    "h-80",
    "h-96",
    "h-72",
    "h-[30rem]",
];

export const ParallaxScroll = ({
    images,
    className,
}: {
    images: GalleryImage[];
    className?: string;
}) => {
    const gridRef = useRef<HTMLDivElement>(null);
    const reduceMotion = useReduceMotion();
    const { scrollYProgress } = useScroll({
        // container: gridRef, // Removed to use window scroll
        offset: ["start start", "end start"],
    });

    const translateUp = useTransform(scrollYProgress, [0, 1], [0, -200]);
    const translateDown = useTransform(scrollYProgress, [0, 1], [0, 200]);

    const [isMobile, setIsMobile] = useState(false);

    useEffect(() => {
        const checkMobile = () => {
            setIsMobile(window.innerWidth < 768);
        };
        checkMobile();
        window.addEventListener("resize", checkMobile);
        return () => window.removeEventListener("resize", checkMobile);
    }, []);

    // Normalise to { src, alt }; plain strings get a numbered fallback alt.
    const items = images.map((img, i) =>
        typeof img === "string" ? { src: img, alt: `Gallery photo ${i + 1}` } : img
    );

    const quarter = Math.ceil(items.length / 4);
    const columns: { items: typeof items; y: MotionValue<number> }[] = [
        { items: items.slice(0, quarter), y: translateUp },
        { items: items.slice(quarter, 2 * quarter), y: translateDown },
        { items: items.slice(2 * quarter, 3 * quarter), y: translateUp },
        { items: items.slice(3 * quarter), y: translateDown },
    ];
    const staticLayout = isMobile || reduceMotion;

    return (
        <div
            className={cn("items-start w-full", className)}
            ref={gridRef}
        >
            <div
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 items-start max-w-[1920px] mx-auto gap-12 py-40 md:py-20 px-10 md:px-20 lg:px-40"
            >
                {columns.map((col, colIdx) => (
                    <div key={colIdx} className="grid gap-12">
                        {col.items.map((el, idx) => (
                            <motion.div
                                style={{ y: staticLayout ? 0 : col.y }}
                                key={`grid-${colIdx + 1}-${idx}`}
                            >
                                <div className={cn("w-full rounded-lg gap-10 !m-0 !p-0 bg-gradient-to-br from-gray-900 to-gray-800 flex items-center justify-center border border-white/10 relative overflow-hidden group", heights[(idx + colIdx) % heights.length])}>
                                    <Image
                                        src={el.src}
                                        className="object-cover object-center absolute inset-0 w-full h-full transform transition duration-500 hover:scale-110"
                                        alt={el.alt}
                                        fill
                                        sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 25vw"
                                    />
                                </div>
                            </motion.div>
                        ))}
                    </div>
                ))}
            </div>
        </div>
    );
};

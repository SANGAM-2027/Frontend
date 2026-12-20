import type { Metadata } from "next";
import { ParallaxScroll, type GalleryImage } from "@/components/ui/parallax-scroll";
import Image from "next/image";

export const metadata: Metadata = {
    title: "Gallery",
    description: "Photos from Sangam, IIT Delhi's inclusive sports fest.",
};

const images: GalleryImage[] = Array.from({ length: 25 }, (_, i) => ({
    src: `/gallery/gallery-${i + 4}.jpg`,
    alt: `SANGAM Gallery ${i + 1}`,
}));

export default function GalleryPage() {
    return (
        <div className="min-h-screen w-full relative text-white">
            {/* Background Image */}
            <div className="a11y-decor fixed inset-0 z-[-1]" aria-hidden="true">
                <Image
                    src="/backgrounds/bg_events.png"
                    alt=""
                    fill
                    className="object-cover"
                    priority
                />
                <div className="absolute inset-0" />
            </div>

            <h1 className="sr-only">Sangam photo gallery</h1>

            {/* Parallax Scroll Gallery */}
            <ParallaxScroll images={images} />
        </div>
    );
}

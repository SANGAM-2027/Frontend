import type { Metadata } from "next";
import { ParallaxScroll, type GalleryImage } from "@/components/ui/parallax-scroll";
import Image from "next/image";

export const metadata: Metadata = {
    title: "Gallery",
    description: "Photos from Sangam, IIT Delhi's inclusive sports fest.",
};

// Official OAE photos of past editions (sources in docs/ASSETS.md). The folder is
// git-ignored until OAE confirms the photos can be reused on the website.
const images: GalleryImage[] = [
    { src: "/gallery/gallery-10.jpg", alt: "SANGAM Gallery 1" },
  { src: "/gallery/gallery-11.jpg", alt: "SANGAM Gallery 2" },
  { src: "/gallery/gallery-12.jpg", alt: "SANGAM Gallery 3" },
  { src: "/gallery/gallery-13.jpg", alt: "SANGAM Gallery 4" },
  { src: "/gallery/gallery-14.jpg", alt: "SANGAM Gallery 5" },
  { src: "/gallery/gallery-15.jpg", alt: "SANGAM Gallery 6" },
  { src: "/gallery/gallery-16.jpg", alt: "SANGAM Gallery 7" },
  { src: "/gallery/gallery-17.jpg", alt: "SANGAM Gallery 8" },
  { src: "/gallery/gallery-18.jpg", alt: "SANGAM Gallery 9" },
  { src: "/gallery/gallery-19.jpg", alt: "SANGAM Gallery 10" },
  { src: "/gallery/gallery-20.jpg", alt: "SANGAM Gallery 11" },
  { src: "/gallery/gallery-21.jpg", alt: "SANGAM Gallery 12" },
  { src: "/gallery/gallery-22.jpg", alt: "SANGAM Gallery 13" },
  { src: "/gallery/gallery-23.jpg", alt: "SANGAM Gallery 14" },
  { src: "/gallery/gallery-24.jpg", alt: "SANGAM Gallery 15" },
  { src: "/gallery/gallery-25.jpg", alt: "SANGAM Gallery 16" },
  { src: "/gallery/gallery-26.jpg", alt: "SANGAM Gallery 17" },
  { src: "/gallery/gallery-27.jpg", alt: "SANGAM Gallery 18" },
  { src: "/gallery/gallery-28.jpg", alt: "SANGAM Gallery 19" },
  { src: "/gallery/gallery-29.png", alt: "SANGAM Gallery 20" },
  { src: "/gallery/gallery-4.jpg", alt: "SANGAM Gallery 21" },
  { src: "/gallery/gallery-5.jpg", alt: "SANGAM Gallery 22" },
  { src: "/gallery/gallery-6.jpg", alt: "SANGAM Gallery 23" },
  { src: "/gallery/gallery-7.jpg", alt: "SANGAM Gallery 24" },
  { src: "/gallery/gallery-8.jpg", alt: "SANGAM Gallery 25" },
  { src: "/gallery/gallery-9.jpg", alt: "SANGAM Gallery 26" },
];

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

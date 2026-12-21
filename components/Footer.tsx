import Image from "next/image";
import Link from "next/link";
import { Mail, ExternalLink, Phone, MapPin } from "lucide-react";
import { site } from "@/lib/data";
import SafeImage from "./SafeImage";
import { IITD_LOGO, SANGAM_LOGO } from "./brand";

const Footer = ({ className }: { className?: string }) => {
    return (
        <footer className={`relative text-white py-16 mt-auto overflow-hidden ${className ?? ""}`}>
            {/* Background Image (decorative) */}
            <div className="a11y-decor absolute inset-0 w-full h-full z-0" aria-hidden="true">
                <Image
                    src="/backgrounds/footer_bg.png"
                    alt=""
                    fill
                    sizes="100vw"
                    className="object-cover"
                />
                {/* Dark overlay keeps the text above 4.5:1 contrast */}
                <div className="absolute inset-0 bg-black/75" />
            </div>

            <div className="container mx-auto px-6 lg:px-20 relative z-10 flex flex-col md:flex-row items-center justify-center">

                {/* Center Section - Branding & Contact (Centered) */}
                <div className="flex flex-col space-y-6 max-w-lg text-center items-center">
                    <div className="space-y-1">
                        <p className="text-4xl md:text-5xl font-bold font-ethnocentric tracking-wide text-[#4ceaee] drop-shadow-[0_0_10px_rgba(76,234,238,0.5)]">
                            Sangam
                        </p>
                        <p className="text-lg md:text-xl text-white font-medium tracking-wider">
                            {site.tagline}
                        </p>
                        <p className="text-sm md:text-base text-white/85">
                            Organised with the{" "}
                            <a
                                href={site.organiser.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="underline underline-offset-4 hover:text-[#4ceaee]"
                            >
                                Office of Accessible Education
                                <span className="sr-only"> (opens in a new tab)</span>
                                <ExternalLink className="inline w-3.5 h-3.5 ml-1 -mt-0.5" aria-hidden="true" />
                            </a>
                        </p>
                    </div>

                    {/* Contact */}
                    <address className="not-italic space-y-2 text-sm md:text-base text-white/85">
                        <p className="flex items-start justify-center gap-2">
                            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#4ceaee]" aria-hidden="true" />
                            <span>{site.contact.address.full}</span>
                        </p>
                        <p className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
                            <a href={`mailto:${site.contact.email}`} className="inline-flex items-center gap-2 underline underline-offset-4 hover:text-[#4ceaee]">
                                <Mail className="h-4 w-4" aria-hidden="true" />
                                {site.contact.email}
                            </a>
                            <a href={site.contact.phoneHref} className="inline-flex items-center gap-2 underline underline-offset-4 hover:text-[#4ceaee]">
                                <Phone className="h-4 w-4" aria-hidden="true" />
                                {site.contact.phone}
                            </a>
                        </p>
                        <p className="text-xs md:text-sm text-white/75">Office hours: {site.contact.officeHours}</p>
                    </address>

                    <nav aria-label="Footer" className="flex gap-6 pt-2 justify-center">
                        <Link
                            href="/contact"
                            className="underline underline-offset-4 text-white hover:text-[#4ceaee] transition-colors"
                        >
                            Contact page
                        </Link>
                        <Link
                            href="/screen-reader"
                            className="underline underline-offset-4 text-white hover:text-[#4ceaee] transition-colors"
                        >
                            Screen reader access
                        </Link>
                    </nav>
                </div>

            </div>

            {/* Watermark Logo (Left) - IIT Delhi */}
            <div className="a11y-decor absolute top-1/2 -translate-y-1/2 left-0 md:left-4 opacity-20 pointer-events-none select-none z-0" aria-hidden="true">
                <Image
                    src={IITD_LOGO}
                    alt=""
                    width={450}
                    height={450}
                    className="object-contain w-20 h-20 sm:w-32 sm:h-32 md:w-60 md:h-60 lg:w-80 lg:h-80"
                />
            </div>

            {/* Watermark Logo (Right) - Sangam */}
            <div className="a11y-decor absolute top-1/2 -translate-y-1/2 right-0 md:right-4 opacity-20 pointer-events-none select-none z-0" aria-hidden="true">
                <SafeImage
                    src={SANGAM_LOGO}
                    alt=""
                    width={200}
                    height={200}
                    className="object-contain w-14 h-14 sm:w-20 sm:h-20 md:w-60 md:h-60 lg:w-80 lg:h-80"
                />
            </div>

            {/* Copyright - Centered */}
            <p className="absolute bottom-4 w-full text-center text-xs text-white/75 font-mono pointer-events-none">
                © {new Date().getFullYear()} Sangam, IIT Delhi
            </p>
        </footer>
    );
};

export default Footer;

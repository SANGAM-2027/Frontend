"use client";

import { usePathname } from "next/navigation";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import AnnouncementMarquee from "@/components/AnnouncementMarquee";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SportsLoader from "@/components/ui/Loader";
import AccessibilityToolbar from "@/components/AccessibilityToolbar";
import MotionPreferences from "@/components/a11y/MotionPreferences";
import { AuthProvider } from "@/components/auth/AuthProvider";

const OPERATIONAL_PREFIXES = ["/sign-in", "/account", "/athlete", "/volunteer", "/organizer", "/admin"];

function isOperational(pathname: string): boolean {
    return OPERATIONAL_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
}

export default function SiteChrome({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const operational = isOperational(pathname);

    return (
        <MotionPreferences>
            <AuthProvider>
                {!operational && <SportsLoader />}
                <AnnouncementMarquee />
                <Navbar />
                <main id="main-content" tabIndex={-1} className="flex-1 flex flex-col focus:outline-none">
                    {children}
                </main>
                <Footer />
                <AccessibilityToolbar />
                {!operational && (
                    <>
                        <Analytics />
                        <SpeedInsights />
                    </>
                )}
            </AuthProvider>
        </MotionPreferences>
    );
}

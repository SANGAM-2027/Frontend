"use client";

import { usePathname } from "next/navigation";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import AnnouncementMarquee from "@/components/AnnouncementMarquee";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import MobileBottomNav from "@/components/MobileBottomNav";
import SportsLoader from "@/components/ui/Loader";
import AccessibilityToolbar from "@/components/AccessibilityToolbar";
import MotionPreferences from "@/components/a11y/MotionPreferences";
import { AuthProvider } from "@/components/auth/AuthProvider";
import { isAppScreen } from "@/lib/mobile-nav";

const OPERATIONAL_PREFIXES = ["/sign-in", "/account", "/athlete", "/volunteer", "/organizer", "/admin"];

function isOperational(pathname: string): boolean {
    return OPERATIONAL_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
}

export default function SiteChrome({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const operational = isOperational(pathname);
    const appScreen = isAppScreen(pathname);

    return (
        <MotionPreferences>
            <AuthProvider>
                {!operational && <SportsLoader />}
                <AnnouncementMarquee />
                <Navbar />
                {/* App screens drop the footer on phones, so the page itself must reach the tab bar in black. */}
                <main
                    id="main-content"
                    tabIndex={-1}
                    className={`flex-1 flex flex-col focus:outline-none ${appScreen ? "bg-black md:bg-transparent" : ""}`}
                >
                    {children}
                </main>
                <Footer className={appScreen ? "hidden md:block" : undefined} />
                {/* Room for the fixed tab bar on phones, so the end of the page is never hidden behind it. */}
                <div aria-hidden="true" className="h-[calc(4.5rem+env(safe-area-inset-bottom))] shrink-0 bg-black md:hidden" />
                <MobileBottomNav />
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

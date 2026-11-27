import type { Metadata } from "next";
import { Atkinson_Hyperlegible, Geist, Geist_Mono } from "next/font/google";
import localFont from 'next/font/local'
import "./globals.css";
import Navbar from "@/components/Navbar";
import SportsLoader from "@/components/ui/Loader";
import AccessibilityToolbar from "@/components/AccessibilityToolbar";
import MotionPreferences from "@/components/a11y/MotionPreferences";
import { A11Y_INIT_SCRIPT } from "@/components/a11y/constants";
import { SANGAM_LOGO, SITE_URL } from "@/components/brand";
import { Analytics } from '@vercel/analytics/next';
import { SpeedInsights } from "@vercel/speed-insights/next"


import Footer from "@/components/Footer";


const ethnocentric = localFont({
  src: [
    {
      path: './fonts/Ethnocentric-Regular.otf',
      weight: '200',
      style: 'normal',
    },

  ],
  variable: '--font-ethno'
})

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// Used by the accessibility toolbar's "Readable font" mode.
const readable = Atkinson_Hyperlegible({
  variable: "--font-readable",
  subsets: ["latin"],
  weight: ["400", "700"],
  preload: false,
});

export const metadata: Metadata = {
  // TODO(confirm): placeholder domain until the real Sangam domain is live.
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Sangam | IIT Delhi",
    template: "%s | Sangam, IIT Delhi",
  },
  description:
    "Official website of Sangam, IIT Delhi's inclusive sports fest for athletes with disabilities, organised with the Office of Accessible Education (OAE).",
  icons: {
    icon: SANGAM_LOGO,
    apple: "/sangam/logos/sangam_mark_512.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // suppressHydrationWarning: the inline script below adds the saved
    // accessibility classes to <html> before React hydrates.
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: A11Y_INIT_SCRIPT }} />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${ethnocentric.variable} ${readable.variable} antialiased min-h-screen flex flex-col`}
      >
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
        <MotionPreferences>
          <SportsLoader />
          <Navbar />
          <main id="main-content" tabIndex={-1} className="flex-1 flex flex-col focus:outline-none">
            {children}
          </main>
          <Footer />
          <AccessibilityToolbar />
        </MotionPreferences>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}

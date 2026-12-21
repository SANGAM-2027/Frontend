import type { Metadata, Viewport } from "next";
import { Atkinson_Hyperlegible, Geist, Geist_Mono } from "next/font/google";
import localFont from 'next/font/local'
import "./globals.css";
import SiteChrome from "@/components/SiteChrome";
import ServiceWorkerRegistrar from "@/components/ServiceWorkerRegistrar";
import { A11Y_INIT_SCRIPT } from "@/components/a11y/constants";
import { APPLE_TOUCH_ICON, SANGAM_LOGO, SITE_URL, THEME_COLOR } from "@/components/brand";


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
  applicationName: "SANGAM 27",
  // The web app manifest comes from app/manifest.ts; Next.js links it automatically.
  icons: {
    icon: SANGAM_LOGO,
    apple: APPLE_TOUCH_ICON,
  },
  appleWebApp: {
    capable: true,
    title: "SANGAM 27",
    statusBarStyle: "black",
  },
};

export const viewport: Viewport = {
  themeColor: THEME_COLOR,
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
        <SiteChrome>{children}</SiteChrome>
        <ServiceWorkerRegistrar />
      </body>
    </html>
  );
}

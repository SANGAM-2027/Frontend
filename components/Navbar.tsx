"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import SafeImage from "@/components/SafeImage";
import SangamWordmark from "@/components/SangamWordmark";
import { IITD_LOGO, SANGAM_CENTER_LOGO } from "@/components/brand";
import { useAuth } from "@/components/auth/AuthProvider";
import { homePathFor } from "@/lib/auth";

export default function Navbar() {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const pathname = usePathname();
    const menuButtonRef = useRef<HTMLButtonElement>(null);
    const drawerRef = useRef<HTMLElement>(null);
    const { account, loading } = useAuth();
    const accountHref = account ? homePathFor(account) : "/sign-in";
    const accountLabel = account ? "ACCOUNT" : "SIGN IN";

    // Close the mobile menu on Escape and return focus to the hamburger;
    // move focus to the first link when it opens.
    useEffect(() => {
        if (!isMenuOpen) return;
        drawerRef.current?.querySelector<HTMLElement>("a")?.focus();
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape") {
                setIsMenuOpen(false);
                menuButtonRef.current?.focus();
            }
        };
        document.addEventListener("keydown", onKeyDown);
        return () => document.removeEventListener("keydown", onKeyDown);
    }, [isMenuOpen]);

    const navItemsLeft = [
        { name: "HOME", href: "/" },
        { name: "ABOUT", href: "/about" },
        { name: "GALLERY", href: "/gallery" },
        { name: "EVENTS", href: "/events" },
    ];

    const navItemsRight = [
        { name: "TEAM", href: "/team" },
        { name: "CONTACT", href: "/contact" },
        { name: "REGISTER", href: "/register" },
    ];

    const allNavItems = [...navItemsLeft, ...navItemsRight];

    return (
        <>
            <header
                style={{ top: "var(--announcement-h, 0px)" }}
                className="fixed font-ethnocentric top-0 left-0 right-0 z-50 flex items-center justify-between px-4 md:px-8 py-4 backdrop-blur-md bg-black/20">
                {/* Left Logo */}
                <motion.div
                    className="flex items-center gap-3 h-10 md:h-12 relative z-50"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.6, ease: "easeOut" }}
                >
                    <Link href="/" className="cursor-pointer block w-10 h-10 md:w-12 md:h-12 relative shrink-0" aria-label="IIT Delhi logo, Sangam home">
                        <Image
                            src={IITD_LOGO}
                            alt=""
                            fill
                            sizes="48px"
                            className="object-contain"
                        />
                    </Link>
                    <Image
                        src="/logos/sangam_header_logo.png"
                        alt="Sangam logo"
                        width={318}
                        height={256}
                        className="h-full w-auto object-contain shrink-0"
                    />
                </motion.div>

                {/* Mobile Center Logo */}
                <motion.div
                    className="nav-compact-block xl:hidden w-16 h-16 absolute left-1/2 top-1/2"
                    style={{ x: "-50%", y: "-50%" }}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.6, delay: 0.2 }}
                >
                    <Link href="/" className="cursor-pointer block w-full h-full relative" aria-label="Sangam home">
                        <SafeImage
                            src={SANGAM_CENTER_LOGO}
                            alt=""
                            fill
                            sizes="64px"
                            className="object-contain"
                            fallback={<SangamWordmark className="text-[10px]" />}
                        />
                    </Link>
                </motion.div>
                {/* Keeps the header as tall as the absolutely centred logo. */}
                <div className="nav-compact-block xl:hidden w-0 h-16" aria-hidden="true" />

                {/* Hamburger Menu Button - Mobile Only */}
                <button
                    ref={menuButtonRef}
                    type="button"
                    className="nav-compact-flex xl:hidden w-10 h-10 flex flex-col items-center justify-center gap-1.5 z-50"
                    onClick={() => setIsMenuOpen(!isMenuOpen)}
                    aria-label={isMenuOpen ? "Close menu" : "Open menu"}
                    aria-expanded={isMenuOpen}
                    aria-controls="mobile-menu"
                >
                    <span aria-hidden="true" className={`w-6 h-0.5 bg-white transition-all duration-300 ${isMenuOpen ? "rotate-45 translate-y-2" : ""}`} />
                    <span aria-hidden="true" className={`w-6 h-0.5 bg-white transition-all duration-300 ${isMenuOpen ? "opacity-0" : ""}`} />
                    <span aria-hidden="true" className={`w-6 h-0.5 bg-white transition-all duration-300 ${isMenuOpen ? "-rotate-45 -translate-y-2" : ""}`} />
                </button>

                {/* Desktop Navigation Container */}
                <motion.nav
                    aria-label="Main"
                    className="nav-wide hidden xl:grid w-max absolute left-1/2 -translate-x-1/2 grid-cols-[1fr_auto_1fr] items-center gap-4"
                    initial={{ opacity: 0, y: -30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, delay: 0.3, ease: "easeOut" }}
                >
                    {/* Left Nav Pill */}
                    <div className="flex w-full items-center justify-center bg-white/5 border border-white/10 backdrop-blur-md rounded-full px-6 2xl:px-8 py-4">
                        {navItemsLeft.map((item, index) => {
                            const isActive = pathname === item.href;
                            return (
                                <Link
                                    key={item.name}
                                    href={item.href}
                                    aria-current={isActive ? "page" : undefined}
                                    className={`group relative overflow-hidden inline-block text-sm font-medium tracking-wide ${index < navItemsLeft.length - 1 ? "mr-4 2xl:mr-6" : ""}`}
                                >
                                    <span className={`block transition-transform duration-300 ease-out group-hover:-translate-y-full ${isActive ? "text-cyan-400" : "text-white/80"}`}>
                                        {item.name}
                                    </span>
                                    <span aria-hidden="true" className={`absolute left-0 top-0 block translate-y-full transition-transform duration-300 ease-out group-hover:translate-y-0 ${isActive ? "text-cyan-400" : "text-white"}`}>
                                        {item.name}
                                    </span>
                                    {isActive && (
                                        <>
                                            <span aria-hidden="true" className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-cyan-500 to-transparent" />
                                            <span aria-hidden="true" className="absolute bottom-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-cyan-500 to-transparent" />
                                        </>
                                    )}
                                </Link>
                            )
                        })}
                    </div>

                    {/* Center Logo */}
                    <div className="w-16 h-16 relative mx-2 -translate-y-1">
                        <Link href="/" className="cursor-pointer block w-full h-full relative" aria-label="Sangam home">
                            <SafeImage
                                src={SANGAM_CENTER_LOGO}
                                alt=""
                                fill
                                sizes="64px"
                                className="object-contain"
                                fallback={<SangamWordmark className="text-[10px]" />}
                            />
                        </Link>
                    </div>

                    {/* Right Nav Pill */}
                    <div className="flex w-full items-center justify-center bg-white/5 border border-white/10 backdrop-blur-md rounded-full px-6 2xl:px-8 py-4">
                        {navItemsRight.map((item, index) => {
                            const isActive = pathname === item.href;
                            const isExternal = item.href.startsWith("http");
                            return (
                                <Link
                                    key={item.name}
                                    href={item.href}
                                    target={isExternal ? "_blank" : undefined}
                                    rel={isExternal ? "noopener noreferrer" : undefined}
                                    aria-current={isActive ? "page" : undefined}
                                    className={`group relative overflow-hidden inline-block text-sm font-medium tracking-wide ${index < navItemsRight.length - 1 ? "mr-4 2xl:mr-6" : ""}`}
                                >
                                    <span className={`block transition-transform duration-300 ease-out group-hover:-translate-y-full ${isActive ? "text-cyan-400" : "text-white/80"}`}>
                                        {item.name}
                                    </span>
                                    <span aria-hidden="true" className={`absolute left-0 top-0 block translate-y-full transition-transform duration-300 ease-out group-hover:translate-y-0 ${isActive ? "text-cyan-400" : "text-white"}`}>
                                        {item.name}
                                    </span>
                                    {isActive && (
                                        <>
                                            <span aria-hidden="true" className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-cyan-500 to-transparent" />
                                            <span aria-hidden="true" className="absolute bottom-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-cyan-500 to-transparent" />
                                        </>
                                    )}
                                </Link>
                            )
                        })}
                    </div>
                </motion.nav>

                <div className="nav-wide hidden xl:flex items-center">
                    <Link
                        href={accountHref}
                        className="inline-flex min-h-12 items-center rounded-full border border-white/30 px-4 text-sm tracking-wide text-white hover:border-[#4ceaee] hover:text-[#4ceaee]"
                    >
                        {loading ? "…" : accountLabel}
                    </Link>
                </div>
            </header>

            {/* Mobile Menu Overlay */}
            <AnimatePresence>
                {isMenuOpen && (
                    <>
                        {/* Backdrop */}
                        <motion.div
                            className="nav-compact-block fixed inset-0 z-40 bg-black/60 backdrop-blur-sm xl:hidden"
                            aria-hidden="true"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setIsMenuOpen(false)}
                        />

                        {/* Side Drawer */}
                        <motion.nav
                            id="mobile-menu"
                            ref={drawerRef}
                            aria-label="Main"
                            style={{ paddingTop: "calc(6rem + var(--announcement-h, 0px))" }}
                            className="fixed top-0 right-0 z-40 h-full w-64 bg-black/95 border-l border-white/10 nav-compact-flex xl:hidden pt-24 px-6 flex flex-col gap-6"
                            initial={{ x: "100%" }}
                            animate={{ x: 0 }}
                            exit={{ x: "100%" }}
                            transition={{ type: "spring", damping: 25, stiffness: 200 }}
                        >
                            {allNavItems.map((item) => {
                                const isExternal = item.href.startsWith("http");
                                return (
                                    <Link
                                        key={item.name}
                                        href={item.href}
                                        target={isExternal ? "_blank" : undefined}
                                        rel={isExternal ? "noopener noreferrer" : undefined}
                                        aria-current={pathname === item.href ? "page" : undefined}
                                        className="text-lg font-medium  font-ethnocentric text-white/80 hover:text-white transition-colors tracking-widest border-b border-white/10 pb-4"
                                        onClick={() => setIsMenuOpen(false)}
                                    >
                                        {item.name}
                                    </Link>
                                )
                            })}
                            <Link
                                href="/schedule"
                                className="text-lg font-medium font-ethnocentric text-white/80 hover:text-white transition-colors tracking-widest border-b border-white/10 pb-4"
                                onClick={() => setIsMenuOpen(false)}
                            >
                                SCHEDULE
                            </Link>
                            <Link
                                href="/leaderboards"
                                className="text-lg font-medium font-ethnocentric text-white/80 hover:text-white transition-colors tracking-widest border-b border-white/10 pb-4"
                                onClick={() => setIsMenuOpen(false)}
                            >
                                LEADERBOARDS
                            </Link>
                            <Link
                                href={accountHref}
                                className="text-lg font-medium font-ethnocentric text-white/80 hover:text-white transition-colors tracking-widest border-b border-white/10 pb-4"
                                onClick={() => setIsMenuOpen(false)}
                            >
                                {accountLabel}
                            </Link>
                        </motion.nav>
                    </>
                )}
            </AnimatePresence>
        </>
    );
}

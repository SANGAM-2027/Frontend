"use client";

import { MotionConfig } from "framer-motion";
import { useA11ySettings } from "@/components/a11y/settings";

/**
 * Makes framer-motion honour both the OS "reduce motion" setting ("user")
 * and the toolbar's Reduce motion toggle ("always").
 */
export default function MotionPreferences({ children }: { children: React.ReactNode }) {
    const { reduceMotion } = useA11ySettings();
    return <MotionConfig reducedMotion={reduceMotion ? "always" : "user"}>{children}</MotionConfig>;
}

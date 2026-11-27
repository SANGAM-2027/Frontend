/**
 * Server-safe accessibility constants (no React imports), shared by
 * app/layout.tsx (inline init script) and components/a11y/settings.ts.
 */

export type A11ySettings = {
    /** Index into TEXT_SIZES. */
    textSize: number;
    highContrast: boolean;
    readableFont: boolean;
    underlineLinks: boolean;
    reduceMotion: boolean;
    grayscale: boolean;
    negativeContrast: boolean;
    lightBackground: boolean;
    bigCursor: boolean;
    readingMask: boolean;
    readingGuide: boolean;
    /** Index into LETTER_SPACINGS (px). */
    letterSpacing: number;
    /** Index into LINE_HEIGHTS (0 = the page's own line height). */
    lineHeight: number;
};

export const TEXT_SIZES = [87.5, 100, 112.5, 125, 150] as const;
export const DEFAULT_TEXT_SIZE = 1;
export const LETTER_SPACINGS = [0, 1, 2, 3] as const;
export const LINE_HEIGHTS = [0, 1.75, 2, 2.25] as const;
export const LETTER_SPACING_ATTR = "data-a11y-letter";
export const LINE_HEIGHT_ATTR = "data-a11y-line";
export const STORAGE_KEY = "sangam-a11y";

export const DEFAULT_SETTINGS: A11ySettings = Object.freeze({
    textSize: DEFAULT_TEXT_SIZE,
    highContrast: false,
    readableFont: false,
    underlineLinks: false,
    reduceMotion: false,
    grayscale: false,
    negativeContrast: false,
    lightBackground: false,
    bigCursor: false,
    readingMask: false,
    readingGuide: false,
    letterSpacing: 0,
    lineHeight: 0,
});

/** html class names used for each boolean setting (kept in sync with globals.css). */
export const SETTING_CLASSES = {
    highContrast: "a11y-high-contrast",
    readableFont: "a11y-readable-font",
    underlineLinks: "a11y-underline-links",
    reduceMotion: "a11y-reduce-motion",
    grayscale: "a11y-grayscale",
    negativeContrast: "a11y-negative",
    lightBackground: "a11y-light",
    bigCursor: "a11y-big-cursor",
    readingMask: "a11y-reading-mask",
    readingGuide: "a11y-reading-guide",
} as const;

export const TEXT_SIZE_ATTR = "data-a11y-text";

/**
 * Inline script (run in <head> before first paint) that applies the saved
 * preferences, so there is no flash of the default styles or of the loader.
 */
export const A11Y_INIT_SCRIPT = `(function(){try{var s=JSON.parse(localStorage.getItem(${JSON.stringify(STORAGE_KEY)})||"null");if(!s||typeof s!=="object")return;var e=document.documentElement,c=${JSON.stringify(SETTING_CLASSES)};for(var k in c){if(s[k]===true)e.classList.add(c[k]);}var t=s.textSize;if(typeof t==="number"&&t>=0&&t<${TEXT_SIZES.length})e.setAttribute(${JSON.stringify(TEXT_SIZE_ATTR)},String(t));var a=[[s.letterSpacing,${JSON.stringify(LETTER_SPACING_ATTR)},${LETTER_SPACINGS.length}],[s.lineHeight,${JSON.stringify(LINE_HEIGHT_ATTR)},${LINE_HEIGHTS.length}]];a.forEach(function(x){if(typeof x[0]==="number"&&x[0]>=0&&x[0]<x[2])e.setAttribute(x[1],String(x[0]));});}catch(_){}})();`;

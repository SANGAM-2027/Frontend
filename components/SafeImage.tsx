"use client";

import Image, { type ImageProps } from "next/image";
import { useState, type ReactNode } from "react";

type SafeImageProps = ImageProps & {
    /** Tried if `src` fails to load. */
    fallbackSrc?: ImageProps["src"];
    /** Rendered (instead of a broken image) if every source fails. */
    fallback?: ReactNode;
};

/**
 * next/image wrapper that never shows a broken image: if the file is missing
 * it switches to `fallbackSrc`, then to `fallback` (or nothing). Used for the
 * new Sangam assets under /public/sangam while they are being produced.
 * Pass a `key` tied to `src` if the src can change at runtime.
 */
export default function SafeImage({ src, fallbackSrc, fallback = null, onError, alt, ...rest }: SafeImageProps) {
    const [stage, setStage] = useState<0 | 1 | 2>(0);

    if (stage === 2 || (stage === 1 && !fallbackSrc)) return <>{fallback}</>;

    const current = stage === 0 ? src : fallbackSrc!;
    return (
        <Image
            {...rest}
            src={current}
            alt={alt}
            onError={(e) => {
                onError?.(e);
                setStage((s) => (s === 0 && fallbackSrc ? 1 : 2));
            }}
        />
    );
}

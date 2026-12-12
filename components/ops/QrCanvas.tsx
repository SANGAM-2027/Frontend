"use client";

import { useEffect, useRef } from "react";

export default function QrCanvas({ payload }: { payload: string }) {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        let cancelled = false;
        const canvas = canvasRef.current;
        if (!canvas) return;

            void import("qrcode").then((QRCode) => {
            if (cancelled) return;
            return QRCode.toCanvas(canvas, payload, {
                width: 280,
                margin: 2,
                color: { dark: "#000000", light: "#ffffff" },
                errorCorrectionLevel: "M",
            });
        });

        return () => {
            cancelled = true;
            canvas.getContext("2d")?.clearRect(0, 0, canvas.width, canvas.height);
        };
    }, [payload]);

    return (
        <canvas
            ref={canvasRef}
            width={280}
            height={280}
            className="mx-auto rounded-lg bg-white p-2"
            aria-label="Sangam QR credential"
        />
    );
}

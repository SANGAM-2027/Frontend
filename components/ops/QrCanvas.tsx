"use client";

import { useEffect, useRef } from "react";

export default function QrCanvas({ payload }: { payload: string }) {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        let cancelled = false;
        const canvas = canvasRef.current;
        if (!canvas) return;

        void import("qrcode").then((QRCode) => {
            if (cancelled || !canvasRef.current) return;
            return QRCode.toCanvas(canvasRef.current, payload, {
                width: 280,
                margin: 2,
                color: { dark: "#000000", light: "#ffffff" },
                errorCorrectionLevel: "M",
            });
        });

        return () => {
            cancelled = true;
            const current = canvasRef.current;
            if (!current) return;
            const context = current.getContext("2d");
            context?.clearRect(0, 0, current.width, current.height);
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

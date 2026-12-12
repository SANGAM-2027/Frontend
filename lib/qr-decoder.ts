/**
 * Reads QR codes from a camera <video>. Uses the native BarcodeDetector when the browser
 * supports QR, otherwise jsQR on downscaled canvas frames (iOS Safari, Firefox, older Android).
 */

interface DetectedBarcode {
    rawValue: string;
}

interface BarcodeDetectorLike {
    detect(source: CanvasImageSource): Promise<DetectedBarcode[]>;
}

interface BarcodeDetectorConstructor {
    new (options?: { formats: string[] }): BarcodeDetectorLike;
    getSupportedFormats?: () => Promise<string[]>;
}

export interface QrFrameDecoder {
    engine: "native" | "jsqr";
    decode(video: HTMLVideoElement): Promise<string | null>;
}

/** Largest frame edge handed to jsQR; full camera resolution is slow on low-end phones. */
const FALLBACK_MAX_EDGE = 640;

function nativeConstructor(): BarcodeDetectorConstructor | null {
    if (typeof window === "undefined") return null;
    const candidate = (window as unknown as { BarcodeDetector?: BarcodeDetectorConstructor }).BarcodeDetector;
    return typeof candidate === "function" ? candidate : null;
}

async function nativeDecoder(): Promise<QrFrameDecoder | null> {
    const Detector = nativeConstructor();
    if (!Detector) return null;
    try {
        const formats = Detector.getSupportedFormats ? await Detector.getSupportedFormats() : ["qr_code"];
        if (!formats.includes("qr_code")) return null;
        const detector = new Detector({ formats: ["qr_code"] });
        return {
            engine: "native",
            async decode(video) {
                const codes = await detector.detect(video);
                return codes.find((code) => code.rawValue)?.rawValue ?? null;
            },
        };
    } catch {
        return null;
    }
}

export function fallbackFrameSize(width: number, height: number, maxEdge = FALLBACK_MAX_EDGE) {
    const scale = Math.min(1, maxEdge / Math.max(width, height, 1));
    return { width: Math.max(1, Math.round(width * scale)), height: Math.max(1, Math.round(height * scale)) };
}

async function jsQrDecoder(): Promise<QrFrameDecoder> {
    const { default: jsQR } = await import("jsqr");
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d", { willReadFrequently: true });
    if (!context) throw new Error("This browser cannot read camera frames.");
    return {
        engine: "jsqr",
        async decode(video) {
            if (!video.videoWidth || !video.videoHeight) return null;
            const size = fallbackFrameSize(video.videoWidth, video.videoHeight);
            if (canvas.width !== size.width) canvas.width = size.width;
            if (canvas.height !== size.height) canvas.height = size.height;
            context.drawImage(video, 0, 0, size.width, size.height);
            const frame = context.getImageData(0, 0, size.width, size.height);
            const code = jsQR(frame.data, frame.width, frame.height, { inversionAttempts: "dontInvert" });
            return code?.data || null;
        },
    };
}

export async function createQrFrameDecoder(): Promise<QrFrameDecoder> {
    return (await nativeDecoder()) ?? jsQrDecoder();
}

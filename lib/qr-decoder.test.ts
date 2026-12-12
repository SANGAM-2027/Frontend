import jsQR from "jsqr";
import QRCode from "qrcode";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createQrFrameDecoder, fallbackFrameSize } from "@/lib/qr-decoder";
import { looksLikeCredentialToken } from "@/lib/scanner";

const TOKEN = "v1.5b0e3c1e-8a7d-4b55-9f8e-1d2c3b4a5f60.Zm9yZ2VkLWJ1dC13ZWxsLWZvcm1lZC1obWFj";

/** Renders a QR matrix to RGBA pixels the way a camera frame reaches jsQR. */
function renderQr(text: string, scale = 6, margin = 4) {
    const { modules } = QRCode.create(text, { errorCorrectionLevel: "M" });
    const size = (modules.size + margin * 2) * scale;
    const pixels = new Uint8ClampedArray(size * size * 4).fill(255);
    for (let y = 0; y < modules.size; y += 1) {
        for (let x = 0; x < modules.size; x += 1) {
            if (!modules.get(y, x)) continue;
            for (let dy = 0; dy < scale; dy += 1) {
                for (let dx = 0; dx < scale; dx += 1) {
                    const px = (x + margin) * scale + dx;
                    const py = (y + margin) * scale + dy;
                    const offset = (py * size + px) * 4;
                    pixels[offset] = 0;
                    pixels[offset + 1] = 0;
                    pixels[offset + 2] = 0;
                }
            }
        }
    }
    return { pixels, size };
}

describe("jsQR fallback", () => {
    it("decodes the participant QR token as displayed by the QR page", () => {
        const { pixels, size } = renderQr(TOKEN);
        const code = jsQR(pixels, size, size, { inversionAttempts: "dontInvert" });
        expect(code?.data).toBe(TOKEN);
        expect(looksLikeCredentialToken(code!.data)).toBe(true);
    });

    it("downscales large camera frames and keeps the aspect ratio", () => {
        expect(fallbackFrameSize(1920, 1080)).toEqual({ width: 640, height: 360 });
        expect(fallbackFrameSize(480, 640)).toEqual({ width: 480, height: 640 });
        expect(fallbackFrameSize(0, 0)).toEqual({ width: 1, height: 1 });
    });
});

describe("decoder selection", () => {
    afterEach(() => {
        vi.unstubAllGlobals();
    });

    it("uses the native BarcodeDetector when it supports QR codes", async () => {
        class FakeDetector {
            static getSupportedFormats = async () => ["ean_13", "qr_code"];
            async detect() {
                return [{ rawValue: TOKEN }];
            }
        }
        vi.stubGlobal("window", { BarcodeDetector: FakeDetector });
        const decoder = await createQrFrameDecoder();
        expect(decoder.engine).toBe("native");
        await expect(decoder.decode({} as HTMLVideoElement)).resolves.toBe(TOKEN);
    });

    it("falls back to jsQR when the native detector cannot read QR codes", async () => {
        class BarcodeOnly {
            static getSupportedFormats = async () => ["ean_13"];
            async detect() {
                return [];
            }
        }
        vi.stubGlobal("window", { BarcodeDetector: BarcodeOnly });
        vi.stubGlobal("document", { createElement: () => ({ getContext: () => ({}) }) });
        const decoder = await createQrFrameDecoder();
        expect(decoder.engine).toBe("jsqr");
        await expect(decoder.decode({ videoWidth: 0, videoHeight: 0 } as HTMLVideoElement)).resolves.toBeNull();
    });

    it("falls back to jsQR when BarcodeDetector is missing", async () => {
        vi.stubGlobal("window", {});
        vi.stubGlobal("document", { createElement: () => ({ getContext: () => ({}) }) });
        const decoder = await createQrFrameDecoder();
        expect(decoder.engine).toBe("jsqr");
    });
});

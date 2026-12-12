"use client";

import { Camera, CameraOff } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { PrimaryButton, SecondaryButton } from "@/components/register/FormFields";
import { createQrFrameDecoder, type QrFrameDecoder } from "@/lib/qr-decoder";

const SCAN_INTERVAL_MS = 250;
/** The same code still in frame after a result is acknowledged is ignored for this long. */
const REPEAT_COOLDOWN_MS = 4000;

type CameraState =
    | { status: "idle" }
    | { status: "starting" }
    | { status: "running"; engine: QrFrameDecoder["engine"] }
    | { status: "error"; message: string };

function cameraErrorMessage(error: unknown): string {
    const name = error instanceof DOMException || error instanceof Error ? error.name : "";
    switch (name) {
        case "NotAllowedError":
        case "SecurityError":
            return "Camera permission was refused. Allow camera access in your browser settings, or enter the reference below.";
        case "NotFoundError":
        case "OverconstrainedError":
            return "No camera was found on this device. Enter the reference below.";
        case "NotReadableError":
        case "AbortError":
            return "The camera is being used by another app. Close it and try again, or enter the reference below.";
        default:
            return "The camera could not start. Enter the reference below.";
    }
}

export default function QrCameraScanner({
    paused,
    onCode,
}: {
    /** While true the camera stays on but no codes are reported. */
    paused: boolean;
    onCode: (text: string) => void;
}) {
    const videoRef = useRef<HTMLVideoElement>(null);
    const streamRef = useRef<MediaStream | null>(null);
    const timerRef = useRef<number | null>(null);
    const decoderRef = useRef<QrFrameDecoder | null>(null);
    const pausedRef = useRef(paused);
    const onCodeRef = useRef(onCode);
    const lastRef = useRef<{ value: string; at: number } | null>(null);
    const resumedAtRef = useRef(0);
    const [state, setState] = useState<CameraState>({ status: "idle" });

    useEffect(() => {
        onCodeRef.current = onCode;
    }, [onCode]);

    useEffect(() => {
        pausedRef.current = paused;
        if (!paused) resumedAtRef.current = Date.now();
    }, [paused]);

    const stop = useCallback(() => {
        if (timerRef.current !== null) window.clearTimeout(timerRef.current);
        timerRef.current = null;
        streamRef.current?.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
        if (videoRef.current) videoRef.current.srcObject = null;
    }, []);

    const startLoop = useCallback(() => {
        async function tick() {
            const video = videoRef.current;
            const decoder = decoderRef.current;
            if (!video || !decoder || !streamRef.current) return;
            if (!pausedRef.current && video.readyState >= video.HAVE_CURRENT_DATA) {
                try {
                    const value = (await decoder.decode(video))?.trim();
                    const now = Date.now();
                    const last = lastRef.current;
                    const repeated =
                        !!value &&
                        last?.value === value &&
                        now - Math.max(last.at, resumedAtRef.current) < REPEAT_COOLDOWN_MS;
                    if (value && !repeated && !pausedRef.current) {
                        lastRef.current = { value, at: now };
                        onCodeRef.current(value);
                    }
                } catch {
                    // A frame that cannot be decoded is skipped; the next tick tries again.
                }
            }
            if (streamRef.current) timerRef.current = window.setTimeout(() => void tick(), SCAN_INTERVAL_MS);
        }
        void tick();
    }, []);

    const start = useCallback(async () => {
        if (typeof window === "undefined") return;
        if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia) {
            setState({
                status: "error",
                message: "This browser cannot open the camera on this connection (https is required). Enter the reference below.",
            });
            return;
        }
        setState({ status: "starting" });
        try {
            const [stream, decoder] = await Promise.all([
                navigator.mediaDevices.getUserMedia({
                    audio: false,
                    video: { facingMode: { ideal: "environment" }, width: { ideal: 1280 }, height: { ideal: 720 } },
                }),
                decoderRef.current ? Promise.resolve(decoderRef.current) : createQrFrameDecoder(),
            ]);
            decoderRef.current = decoder;
            streamRef.current = stream;
            const video = videoRef.current;
            if (!video) {
                stop();
                return;
            }
            video.srcObject = stream;
            await video.play();
            resumedAtRef.current = Date.now();
            setState({ status: "running", engine: decoder.engine });
            startLoop();
        } catch (error) {
            stop();
            setState({ status: "error", message: cameraErrorMessage(error) });
        }
    }, [startLoop, stop]);

    const turnOff = useCallback(() => {
        stop();
        setState({ status: "idle" });
    }, [stop]);

    useEffect(() => {
        const onVisibility = () => {
            if (document.visibilityState === "hidden" && streamRef.current) {
                stop();
                setState({ status: "idle" });
            }
        };
        document.addEventListener("visibilitychange", onVisibility);
        return () => {
            document.removeEventListener("visibilitychange", onVisibility);
            stop();
        };
    }, [stop]);

    const running = state.status === "running";
    // Some mobile browsers do not deliver frames to a display:none video, so show it while starting.
    const showVideo = running || state.status === "starting";

    return (
        <div>
            <div
                className={`relative mx-auto aspect-square w-full max-w-sm overflow-hidden rounded-xl border border-white/20 bg-gray-950 ${
                    showVideo ? "" : "hidden"
                }`}
            >
                <video
                    ref={videoRef}
                    className="h-full w-full object-cover"
                    playsInline
                    muted
                    aria-label="Camera preview for scanning a QR code"
                />
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-[18%] rounded-lg border-4 border-white/80"
                />
                {paused && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/75 p-4 text-center text-base font-semibold">
                        Scanning paused. Finish the current result first.
                    </div>
                )}
            </div>

            {state.status === "idle" && (
                <p className="mb-4 text-sm text-gray-300">
                    The camera is used only to read the participant&apos;s QR code on this page. Nothing is recorded or
                    uploaded until the server checks the code. Your browser will ask for permission.
                </p>
            )}
            {state.status === "starting" && (
                <p role="status" className="mb-4 text-sm text-gray-200">
                    Starting the camera…
                </p>
            )}
            {state.status === "error" && (
                <p role="alert" className="mb-4 rounded-xl border-2 border-red-400 bg-red-950/60 p-4 text-white">
                    {state.message}
                </p>
            )}

            <div className="mt-4 flex flex-col gap-3 sm:flex-row">
                {running ? (
                    <SecondaryButton type="button" onClick={turnOff}>
                        <CameraOff className="h-5 w-5" aria-hidden="true" />
                        Turn camera off
                    </SecondaryButton>
                ) : (
                    <PrimaryButton type="button" onClick={() => void start()} disabled={state.status === "starting"}>
                        <Camera className="h-5 w-5" aria-hidden="true" />
                        {state.status === "error" ? "Try the camera again" : "Start camera"}
                    </PrimaryButton>
                )}
            </div>
            {running && (
                <p className="mt-3 text-sm text-gray-300" role="status">
                    Camera on. Hold the QR code inside the frame.
                </p>
            )}
        </div>
    );
}

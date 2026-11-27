/** Text fallback shown when the Sangam logo image is not available. */
export default function SangamWordmark({ className = "" }: { className?: string }) {
    return (
        <span
            className={`flex h-full w-full items-center justify-center font-ethnocentric tracking-widest text-white ${className}`}
        >
            SANGAM
        </span>
    );
}

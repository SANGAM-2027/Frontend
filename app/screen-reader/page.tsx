import type { Metadata } from "next";

export const metadata: Metadata = {
    title: "Screen reader access",
    description: "Screen readers you can use with the Sangam website.",
};

// Based on https://oae.iitd.ac.in/screenReader, limited to tools in current use.
const READERS = [
    { name: "NVDA (NonVisual Desktop Access)", platform: "Windows", cost: "Free", url: "https://www.nvaccess.org/" },
    { name: "JAWS", platform: "Windows", cost: "Commercial", url: "https://www.freedomscientific.com/products/software/jaws/" },
    { name: "SuperNova", platform: "Windows", cost: "Commercial", url: "https://yourdolphin.com/SuperNova" },
    { name: "VoiceOver", platform: "macOS and iOS", cost: "Built in", url: "https://support.apple.com/guide/voiceover/welcome/mac" },
    { name: "TalkBack", platform: "Android", cost: "Built in", url: "https://support.google.com/accessibility/android/answer/6283677" },
];

export default function ScreenReaderPage() {
    return (
        <section className="mx-auto w-full max-w-3xl px-4 pb-16 pt-32 text-white" aria-labelledby="sr-heading">
            <h1 id="sr-heading" className="mb-4 text-center font-ethnocentric text-3xl tracking-wider md:text-4xl">
                Screen reader access
            </h1>
            <p className="mb-8 leading-relaxed text-gray-200">
                We aim to meet WCAG 2.1 level AA, so that people with visual impairments can use this site with
                assistive technologies such as screen readers. You can use any of these. If something does not
                work for you, please tell us through the contact page.
            </p>
            <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-sm md:text-base">
                    <caption className="sr-only">Screen readers, their platforms and cost</caption>
                    <thead>
                        <tr>
                            {["Screen reader", "Platform", "Cost"].map((h) => (
                                <th key={h} scope="col" className="border border-white/30 bg-white/10 px-3 py-2">{h}</th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {READERS.map((r) => (
                            <tr key={r.name}>
                                <th scope="row" className="border border-white/30 px-3 py-2 font-medium">
                                    <a href={r.url} target="_blank" rel="noopener noreferrer" className="text-cyan-300 underline underline-offset-4">
                                        {r.name}
                                        <span className="sr-only"> (opens in a new tab)</span>
                                    </a>
                                </th>
                                <td className="border border-white/30 px-3 py-2">{r.platform}</td>
                                <td className="border border-white/30 px-3 py-2">{r.cost}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </section>
    );
}

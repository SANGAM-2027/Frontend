import { describe, expect, it } from "vitest";
import { FALLBACK_EVENTS, publishedEventOptions } from "./events-fallback";

describe("publishedEventOptions", () => {
    it("offers only the published events, in the site order with the site notes", () => {
        const options = publishedEventOptions([
            { key: "chess", displayName: "Chess" },
            { key: "badminton", displayName: "Badminton" },
        ]);
        const siteOrder = FALLBACK_EVENTS.map((option) => option.id).filter((id) => id === "badminton" || id === "chess");
        expect(options.map((option) => option.id)).toEqual(siteOrder);
        expect(options.find((option) => option.id === "badminton")).toEqual(
            FALLBACK_EVENTS.find((option) => option.id === "badminton"),
        );
    });

    it("offers nothing when no event is published", () => {
        expect(publishedEventOptions([])).toEqual([]);
    });

    it("keeps a published event the site does not describe, under its API name", () => {
        expect(publishedEventOptions([{ key: "para-swimming", displayName: "Para Swimming" }])).toEqual([
            { id: "para-swimming", name: "Para Swimming" },
        ]);
    });
});

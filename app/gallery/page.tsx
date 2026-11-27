import type { Metadata } from "next";
import { ParallaxScroll, type GalleryImage } from "@/components/ui/parallax-scroll";
import Image from "next/image";

export const metadata: Metadata = {
    title: "Gallery",
    description: "Photos from Sangam, IIT Delhi's inclusive sports fest.",
};

// Official OAE photos of past editions (sources in docs/ASSETS.md). The folder is
// git-ignored until OAE confirms the photos can be reused on the website.
const images: GalleryImage[] = [
    { src: "/sangam/gallery/sangam2024_01_venue_standees.jpg", alt: "Sangam standees at the venue entrance, SANGAM 2024" },
    { src: "/sangam/gallery/sangam2024_02_blind_cricket.jpg", alt: "Blind cricket, SANGAM 2024" },
    { src: "/sangam/gallery/sangam2024_03_carrom_wheelchair.jpg", alt: "Carrom match, players in wheelchairs, SANGAM 2024" },
    { src: "/sangam/gallery/sangam2024_04_table_tennis.jpg", alt: "Table tennis, SANGAM 2024" },
    { src: "/sangam/gallery/sangam2024_05_trophy_winners.jpg", alt: "Winners with trophy, SANGAM 2024" },
    { src: "/sangam/gallery/sangam2024_06_race.jpg", alt: "Track race on the field, SANGAM 2024" },
    { src: "/sangam/gallery/sangam2026_01_participants_group.jpg", alt: "Group picture of participants, SANGAM 2026" },
    { src: "/sangam/gallery/sangam2026_02_cricket_team.jpg", alt: "Cricket team group picture, SANGAM 2026" },
    { src: "/sangam/gallery/sangam2026_03_teams_lineup.jpg", alt: "Teams lined up on the field, SANGAM 2026" },
    { src: "/sangam/gallery/sangam2026_04_100m_race.jpg", alt: "100 m race, SANGAM 2026" },
    { src: "/sangam/gallery/sangam2026_05_100m_race_b1.jpg", alt: "100 m race, B1 category, SANGAM 2026" },
    { src: "/sangam/gallery/sangam2026_06_100m_race_women_b3.jpg", alt: "Women's 100 m race, B3 category, SANGAM 2026" },
    { src: "/sangam/gallery/sangam2026_07_blind_cricket.jpg", alt: "Blind cricket, SANGAM 2026" },
    { src: "/sangam/gallery/sangam2026_08_blind_cricket_batting.jpg", alt: "Blind cricket batting, SANGAM 2026" },
    { src: "/sangam/gallery/sangam2026_09_cricket_iitd.jpg", alt: "IIT Delhi student batting, SANGAM 2026" },
    { src: "/sangam/gallery/sangam2026_10_blind_chess.jpg", alt: "Two students playing blind chess, SANGAM 2026" },
    { src: "/sangam/gallery/sangam2026_11_badminton.jpg", alt: "Badminton, SANGAM 2026" },
    { src: "/sangam/gallery/sangam2026_12_badminton_match.jpg", alt: "Badminton match, SANGAM 2026" },
    { src: "/sangam/gallery/sangam2026_13_table_tennis.jpg", alt: "Table tennis competition, SANGAM 2026" },
    { src: "/sangam/gallery/sangam2026_14_table_tennis_winners.jpg", alt: "Table tennis winners (gold and silver), wheelchair users, SANGAM 2026" },
    { src: "/sangam/gallery/sangam2026_15_chief_guest.jpg", alt: "Dean, faculty advisor and chief guest (Paralympian), SANGAM 2026" },
    { src: "/sangam/gallery/sangam2026_16_medal_ceremony.jpg", alt: "Certificate and medal distribution, SANGAM 2026" },
    { src: "/sangam/gallery/sangam2026_17_winners_group.jpg", alt: "Group picture with winners, SANGAM 2026" },
    { src: "/sangam/gallery/sangam2026_18_gold_trophy_winners.jpg", alt: "Gold trophy winners, SANGAM 2026" },
    { src: "/sangam/gallery/sangam2026_19_organising_team.jpg", alt: "Sangam organising team, SANGAM 2026" },
];

export default function GalleryPage() {
    return (
        <div className="min-h-screen w-full relative text-white">
            {/* Background Image */}
            <div className="a11y-decor fixed inset-0 z-[-1]" aria-hidden="true">
                <Image
                    src="/backgrounds/bg_events.png"
                    alt=""
                    fill
                    className="object-cover"
                    priority
                />
                <div className="absolute inset-0" />
            </div>

            <h1 className="sr-only">Sangam photo gallery</h1>

            {/* Parallax Scroll Gallery */}
            <ParallaxScroll images={images} />
        </div>
    );
}

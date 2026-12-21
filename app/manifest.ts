import type { MetadataRoute } from "next";
import { THEME_COLOR } from "@/components/brand";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "SANGAM 2027 – IIT Delhi",
    short_name: "SANGAM 27",
    description:
      "Official app of Sangam, IIT Delhi's inclusive sports fest for athletes with disabilities.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: THEME_COLOR,
    theme_color: THEME_COLOR,
    lang: "en",
    categories: ["sports", "events"],
    icons: [
      { src: "/icons/pwa/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/pwa/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      {
        src: "/icons/pwa/icon-maskable-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "maskable",
      },
      {
        src: "/icons/pwa/icon-maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}

import type { NextConfig } from "next";

const apiUrl =
  process.env.NEXT_PUBLIC_API_URL ||
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  process.env.VITE_API_BASE_URL ||
  "http://localhost:3001";

const nextConfig: NextConfig = {
  turbopack: { root: __dirname },
  env: {
    NEXT_PUBLIC_API_URL: apiUrl,
  },
  // The About page is now part of the Team page.
  redirects: async () => [{ source: "/about", destination: "/team#about", permanent: false }],
  // The dev-only "N" badge sits bottom-left, on top of the accessibility button.
  devIndicators: false,
  images: { qualities: [75, 100] },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          {
            key: "Cross-Origin-Opener-Policy",
            value: "same-origin-allow-popups",
          },
        ],
      },
    ];
  },
};

export default nextConfig;

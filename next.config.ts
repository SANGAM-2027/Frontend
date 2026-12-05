import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: { root: __dirname },
  // The About page is now part of the Team page.
  redirects: async () => [{ source: "/about", destination: "/team#about", permanent: false }],
  // The dev-only "N" badge sits bottom-left, on top of the accessibility button.
  devIndicators: false,
  images: { qualities: [75, 100] },
};

export default nextConfig;

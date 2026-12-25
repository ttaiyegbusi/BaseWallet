import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // The results page is the start until the search page exists.
  async redirects() {
    return [
      { source: "/", destination: "/flights", permanent: false },
      // The address the seat page had before flights could be chosen.
      {
        source: "/booking/K3RM9A/seats",
        destination: "/booking/air-france-2026-11-13/seats",
        permanent: false,
      },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;

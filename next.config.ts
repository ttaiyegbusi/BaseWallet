import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  async redirects() {
    return [
      // The address the seat page had before flights could be chosen.
      {
        source: "/booking/K3RM9A/seats",
        destination: "/",
        permanent: false,
      },
      // The address the traveller page had before.
      {
        source: "/booking/:ref/passengers",
        destination: "/booking/:ref/travellers",
        permanent: true,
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

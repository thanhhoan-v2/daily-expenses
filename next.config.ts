import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  experimental: {
    // Keep visited screens on the phone. useAutoReload finds out when they are out of date, and every save clears them.
    staleTimes: { dynamic: 3600, static: 3600 },
    // Without a connection a tap or a save waits and is sent once it is back, instead of leaving for the browser's error page.
    useOffline: true,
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

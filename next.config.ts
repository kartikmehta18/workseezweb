import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  // Files in public/ are otherwise served with max-age=0, so every repeat view revalidates each
  // video and image. Cache media for a week, then refresh in the background. Give a file a new name
  // when its content changes, or visitors may see the old one for up to a week.
  headers() {
    const media = "public, max-age=604800, stale-while-revalidate=86400";
    return ["/heroslide/:path*", "/client-results/:path*", "/work/:path*", "/clients/:path*"].map((source) => ({
      source,
      headers: [{ key: "Cache-Control", value: media }],
    }));
  },
  partialPrefetching: true,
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

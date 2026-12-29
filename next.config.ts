import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // APOD images come from apod.nasa.gov/images-assets.nasa.gov; news images are
    // hotlinked from arbitrary publisher domains by the Spaceflight News API, so a
    // single https wildcard is the only pattern that covers both.
    remotePatterns: [{ protocol: "https", hostname: "**" }],
  },
};

export default nextConfig;

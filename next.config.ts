import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "cdn.prod.website-files.com",
        pathname: "/65c9bb45908bada967384343/**",
      },
    ],
  },
};

export default nextConfig;

import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  images: {
    // Fotky produktů se nemění → dlouhá cache, méně re-validací/transformací.
    minimumCacheTTL: 31536000,
    formats: ["image/webp"],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "utfs.io",
        port: "",
      },
    ],
  },
}

export default nextConfig

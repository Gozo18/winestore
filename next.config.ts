import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  // Stará doména trvale (308) na novou, se zachováním cesty i parametrů.
  // Webhooky se nepřesměrovávají – Stripe přesměrování nenásleduje.
  async redirects() {
    return [
      {
        source: "/:path((?!api/webhooks).*)",
        has: [{ type: "host", value: "(www\\.)?vinarstviiris\\.cz" }],
        destination: "https://www.vinoiris.cz/:path",
        permanent: true,
      },
      {
        source: "/return-policy",
        destination: "/odstoupeni-od-smlouvy",
        permanent: true,
      },
    ]
  },
  // Next jinak posílá <title>, canonical a robots až do <body> (streamování
  // metadat) a Google canonical mimo <head> ignoruje. Platí pro všechny klienty.
  htmlLimitedBots: /.*/,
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

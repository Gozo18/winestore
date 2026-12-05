import type { MetadataRoute } from "next"

// Slušné boty (Google, Bing…) se tímhle řídí; zlé ne – ty je třeba řešit
// na úrovni hostingu (firewall / rate limit). Zakazujeme hlavně cesty, které
// nemají pro vyhledávače žádnou hodnotu a zbytečně zatěžují DB.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/api/",
          "/admin",
          "/kosik",
          "/dodaci-adresa",
          "/platebni-metody",
          "/objednavka",
          "/moje-objednavky",
          "/profil",
          "/uzivatel",
          "/prihlaseni",
          "/registrace",
          "/zapomenute-heslo",
          "/obnova-hesla",
          // filtry/řazení/vyhledávání generují nekonečné množství URL
          "/hledat?",
        ],
      },
      // Agresivní SEO/AI crawlery bez přínosu pro prodej
      {
        userAgent: [
          "AhrefsBot",
          "SemrushBot",
          "MJ12bot",
          "DotBot",
          "PetalBot",
          "Bytespider",
          "CCBot",
          "Amazonbot",
        ],
        disallow: "/",
      },
    ],
  }
}

import type { MetadataRoute } from "next"
import { prisma } from "@/db/prisma"
import { SERVER_URL } from "@/lib/constants"
import { WINE_CATEGORIES } from "@/lib/constants/categories"

// Sitemapa se generuje za běhu a cachuje hodinu, aby build nezávisel na DB.
export const revalidate = 3600

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = SERVER_URL.replace(/\/$/, "")

  const staticPages: MetadataRoute.Sitemap = [
    { url: `${base}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${base}/hledat`, changeFrequency: "weekly", priority: 0.8 },
    ...WINE_CATEGORIES.map((c) => ({
      url: `${base}/vina/${c.slug}`,
      changeFrequency: "weekly" as const,
      priority: 0.9,
    })),
    { url: `${base}/o-nas`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${base}/caste-dotazy`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${base}/akce`, changeFrequency: "weekly", priority: 0.6 },
    { url: `${base}/kontakt`, changeFrequency: "yearly", priority: 0.4 },
    { url: `${base}/obchodni-podminky`, changeFrequency: "yearly", priority: 0.2 },
    { url: `${base}/ochrana-osobnich-udaju`, changeFrequency: "yearly", priority: 0.2 },
    { url: `${base}/odstoupeni-od-smlouvy`, changeFrequency: "yearly", priority: 0.2 },
  ]

  try {
    const products = await prisma.product.findMany({
      select: { slug: true, createdAt: true },
    })
    return [
      ...staticPages,
      ...products.map((p) => ({
        url: `${base}/produkt/${p.slug}`,
        lastModified: p.createdAt,
        changeFrequency: "weekly" as const,
        priority: 0.9,
      })),
    ]
  } catch {
    return staticPages
  }
}

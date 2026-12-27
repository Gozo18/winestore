import HomeHero from "@/components/home-hero"
import ProductList from "@/components/shared/product/product-list"
import {
  getLatestProducts,
  getFeaturedProducts,
} from "@/lib/actions/product.actions"
import ProductCarousel from "@/components/shared/product/product-carousel"
import ViewAllProductsButton from "@/components/view-all-products-button"
import HomepageLinks from "@/components/shared/homepage-links"
import IconBoxes from "@/components/icon-boxes"
import EventsSection from "@/components/shared/events-section"
import type { Metadata } from "next"

export const metadata: Metadata = {
  title: {
    absolute: "Moravská vína přímo od vinaře z Pavlova | Víno Iris",
  },
  description:
    "Rodinné vinařství z Pavlova na Pálavě. Bílá, červená a růžová moravská vína přímo od výrobce – Ryzlink vlašský, Veltlínské zelené, Pálava. Objednejte online.",
  alternates: { canonical: "/" },
  openGraph: {
    title: "Moravská vína přímo od vinaře z Pavlova | Víno Iris",
    description:
      "Rodinné vinařství z Pavlova na Pálavě. Moravská vína přímo od výrobce.",
    url: "/",
    locale: "cs_CZ",
    type: "website",
    images: ["/images/logo_only.png"],
  },
}

const Homepage = async () => {
  const latestProducts = await getLatestProducts()
  const featuredProducts = await getFeaturedProducts()
  // Propagovaný produkt bez banneru nemá v karuselu co zobrazit.
  const banners = featuredProducts.filter((product) => product.banner)

  return (
    <>
      {banners.length > 0 && <ProductCarousel data={banners} />}
      <HomeHero />
      <HomepageLinks />
      <ProductList
        data={latestProducts}
        title="Nejnovější produkty"
        limit={4}
      />
      <ViewAllProductsButton />
      <IconBoxes />
      <EventsSection title="Akce, které si nenecháte ujít" showAllLink />
    </>
  )
}

export default Homepage

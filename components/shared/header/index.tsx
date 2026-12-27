import Link from "next/link"
import Wordmark from "@/components/shared/wordmark"
import Menu from "./menu"
import Search from "./search"
import { DesktopNavLinks } from "./nav-links"
import { getAllProductSlugs } from "@/lib/actions/product.actions"

const Header = async () => {
  const products = await getAllProductSlugs()

  return (
    // Na desktopu je hlavička pořád vidět: ikona košíku je cílem animace
    // (let lahve, odlet zabaleného kartonu). Mobil má spodní lištu.
    <header className="w-full border-b border-gold/40 lg:sticky lg:top-0 lg:z-40 lg:bg-background/95 lg:backdrop-blur supports-[backdrop-filter]:lg:bg-background/80">
      <div className="wrapper flex items-center gap-4 !px-3 !py-3 sm:!px-5 xl:gap-8">
        <Link href="/" className="shrink-0 py-1">
          <Wordmark className="w-[104px] sm:w-[124px] lg:w-[136px]" />
        </Link>
        <nav aria-label="Hlavní menu" className="hidden lg:block">
          <DesktopNavLinks />
        </nav>
        <div className="ml-auto flex min-w-0 flex-1 justify-end">
          <Search products={products} />
        </div>
        <Menu />
      </div>
    </header>
  )
}

export default Header

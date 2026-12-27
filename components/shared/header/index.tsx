import Link from "next/link"
import Image from "next/image"
import { APP_NAME } from "@/lib/constants"
import Menu from "./menu"
import Search from "./search"
import { getAllProductSlugs } from "@/lib/actions/product.actions"

const Header = async () => {
  const products = await getAllProductSlugs()

  return (
    // Na desktopu je hlavička pořád vidět: ikona košíku je cílem animace
    // (let lahve, odlet zabaleného kartonu). Mobil má spodní lištu.
    <header className="w-full border-b lg:sticky lg:top-0 lg:z-40 lg:bg-background/95 lg:backdrop-blur supports-[backdrop-filter]:lg:bg-background/80">
      <div className="wrapper flex-between !px-2.5 sm:!px-5">
        <div className="flex-start">
          <Link href="/" className="flex-start">
            <Image
              src="/images/logo_only.png"
              alt={`${APP_NAME} logo`}
              width={30}
              height={30}
              priority={true}
              className="shrink-0"
            />
            <span className="hidden lg:block font-bold font-cairo text-xl ml-3">
              {APP_NAME}
            </span>
          </Link>
        </div>
        <Search products={products} />
        <Menu />
      </div>
    </header>
  )
}

export default Header

import Link from "next/link"
import { Card } from "../ui/card"
import Image from "next/image"

const links = [
  { href: "/hledat", label: "všechna vína", image: "/images/miniatura.png" },
  {
    href: "/vina/bila",
    label: "bílá vína",
    image: "/images/miniaturabila.png",
  },
  {
    href: "/vina/cervena",
    label: "červená vína",
    image: "/images/miniaturacervena.png",
  },
  {
    href: "/vina/ruzova",
    label: "růžová vína",
    image: "/images/miniaturaruzova.png",
  },
]

const HomepageLinks = () => {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-4 mt-4 md:mt-10">
      {links.map((link) => (
        <Link key={link.href} href={link.href}>
          <Card className="flex flex-col md:flex-row justify-center items-center p-2 md:p-4 shadow-none transition-colors hover:border-gold text-xs sm:text-sm md:text-base uppercase tracking-[0.18em]">
            <Image
              src={link.image}
              alt={link.label}
              width={64}
              height={64}
              className="mb-1 md:mb-0 md:mr-3"
            />
            {link.label}
          </Card>
        </Link>
      ))}
    </div>
  )
}

export default HomepageLinks

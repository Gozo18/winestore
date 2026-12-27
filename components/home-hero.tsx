import Link from "next/link"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import Wordmark from "@/components/shared/wordmark"
import { APP_NAME } from "@/lib/constants"

// Kompozice banneru: nadtitulek, logo, zlatá linka, vpravo kosatec.
const HomeHero = () => (
  <section className="grid items-center gap-3 py-4 md:grid-cols-2 md:py-6">
    <div className="order-2 flex flex-col items-center text-center md:order-1 md:items-start md:pl-6 md:text-left">
      <h1 className="flex flex-col items-center gap-2 md:items-start">
        <span className="eyebrow">Malé vinařství · Pavlov</span>
        <Wordmark className="w-[190px] sm:w-[220px] lg:w-[260px]" />
        <span className="sr-only">
          {APP_NAME} - rodinné vinařství z Pavlova
        </span>
      </h1>
      <span className="gold-rule my-3" />
      <p className="max-w-md text-sm text-muted-foreground md:text-base">
        Víno Iris je malé vinařství z Pavlova, které založil Zdeněk Šilinek.
        Obhospodařujeme dva hektary vinic v kraji, kde víno patří k životu
        stejně jako výhled na Pálavské vrchy.
      </p>
      <div className="mt-4 flex flex-wrap justify-center gap-3">
        <Button asChild>
          <Link href="/hledat">Naše vína</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/o-nas">O vinařství</Link>
        </Button>
      </div>
    </div>
    <Image
      src="/images/kosatec.webp"
      alt=""
      width={1035}
      height={1400}
      unoptimized
      className="order-1 mx-auto h-[150px] w-auto md:order-2 md:h-[280px]"
    />
  </section>
)

export default HomeHero

import Link from "next/link"
import {
  DoorOpen,
  Leaf,
  Moon,
  PartyPopper,
  Sun,
  Wine,
  type LucideIcon,
} from "lucide-react"
import { SEASONAL_EVENTS, type SeasonalIcon } from "@/lib/constants/events"

const ICONS: Record<SeasonalIcon, LucideIcon> = {
  wine: Wine,
  leaf: Leaf,
  sun: Sun,
  moon: Moon,
  cheers: PartyPopper,
  door: DoorOpen,
}

// Rozložení převzaté z webu Vila Pavlov: vlevo úvod, vpravo seznam akcí.
const EventsSection = ({
  heading: Heading = "h2",
  title,
  showAllLink = false,
}: {
  heading?: "h1" | "h2"
  title: string
  showAllLink?: boolean
}) => {
  const ItemHeading = Heading === "h1" ? "h2" : "h3"

  return (
    <section
      id="akce"
      className="my-10 rounded-sm bg-[#221031] px-5 py-10 text-[#f2efe9] md:px-10 md:py-16"
    >
      <div className="grid grid-cols-1 items-start gap-8 min-[920px]:grid-cols-[0.8fr_1.2fr] min-[920px]:gap-16">
        <div className="min-[920px]:sticky min-[920px]:top-28">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#d3a85a]">
            Celý rok v pohybu
          </p>
          <Heading className="mb-5 font-display text-4xl font-semibold leading-tight md:text-4xl">
            {title}
          </Heading>
          <p className="text-[#f2efe9]/75">
            Od jara do podzimu se v Pavlově a okolí děje něco zajímavého.
            Přijeďte ochutnat a projít se vinicemi.
          </p>
          {showAllLink && (
            <Link href="/akce" className="mt-5 inline-block underline">
              Všechny vinařské akce
            </Link>
          )}
        </div>

        <ul className="border-t border-white/20">
          {SEASONAL_EVENTS.map((e) => {
            const Icon = ICONS[e.icon]
            return (
              <li
                key={e.name}
                className="grid grid-cols-[2.6rem_1fr] items-center gap-x-3.5 gap-y-1.5 border-b border-white/20 py-5 pr-3 transition-[padding] duration-300 hover:pl-3 hover:pr-0 min-[520px]:grid-cols-[3rem_6.5rem_1fr] min-[520px]:gap-5"
              >
                <span className="row-span-2 flex h-[2.6rem] w-[2.6rem] items-center justify-center rounded-full bg-white/10 min-[520px]:row-span-1 min-[520px]:h-12 min-[520px]:w-12">
                  <Icon className="h-5 w-5" aria-hidden />
                </span>
                <span className="text-xs font-semibold uppercase tracking-[0.15em] text-[#d3a85a]">
                  {e.when}
                </span>
                <div className="col-start-2 min-[520px]:col-start-auto">
                  <ItemHeading className="font-display text-2xl font-semibold leading-tight md:text-3xl">
                    {e.name}
                  </ItemHeading>
                  <p className="mt-1 text-sm opacity-80">{e.description}</p>
                </div>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}

export default EventsSection

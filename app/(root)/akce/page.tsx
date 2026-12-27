import type { Metadata } from "next"
import Link from "next/link"
import EventsSection from "@/components/shared/events-section"
import { CalendarDays, MapPin } from "lucide-react"
import {
  getUpcomingEvents,
  type WineEvent,
} from "@/lib/constants/events"

const title = "Vinařské akce v Pavlově"
const description =
  "Přehled vinařských akcí v Pavlově a na Pálavě od vinařství Víno Iris: termíny, místa a praktické informace."

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/akce" },
  openGraph: {
    title: `${title} | Víno Iris`,
    description,
    url: "/akce",
    locale: "cs_CZ",
    type: "website",
    images: ["/images/logo_only.png"],
  },
}

const formatDate = (iso: string) =>
  new Date(`${iso}T12:00:00Z`).toLocaleDateString("cs-CZ", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Europe/Prague",
  })

const formatRange = (e: WineEvent) =>
  e.end && e.end !== e.start
    ? `${formatDate(e.start)} – ${formatDate(e.end)}`
    : formatDate(e.start)

const EventsPage = () => {
  const events = getUpcomingEvents()

  const jsonLd = events.map((e) => ({
    "@context": "https://schema.org",
    "@type": "Event",
    name: e.name,
    startDate: e.start,
    endDate: e.end ?? e.start,
    description: e.description,
    location: { "@type": "Place", name: e.place, address: e.place },
    organizer: e.organizer
      ? { "@type": "Organization", name: e.organizer }
      : undefined,
    url: e.url,
  }))

  return (
    <div className="space-y-8">
      {events.length > 0 && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
          }}
        />
      )}
      <EventsSection heading="h1" title={title} />

      {events.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-3xl font-semibold font-display">Nejbližší termíny</h2>
          <ul className="space-y-4">
            {events.map((e) => (
              <li
                key={`${e.name}-${e.start}`}
                className="rounded-lg border p-5 space-y-2"
              >
                <h3 className="text-2xl font-semibold font-display">{e.name}</h3>
                <p className="flex items-center gap-2 text-sm">
                  <CalendarDays className="h-4 w-4 shrink-0" />
                  {formatRange(e)}
                  {e.time && `, ${e.time}`}
                </p>
                <p className="flex items-center gap-2 text-sm">
                  <MapPin className="h-4 w-4 shrink-0" />
                  {e.place}
                </p>
                <p className="text-muted-foreground">{e.description}</p>
                {(e.organizer || e.price) && (
                  <p className="text-sm text-muted-foreground">
                  {[e.organizer && `Pořádá: ${e.organizer}`, e.price]
                    .filter(Boolean)
                    .join(" · ")}
              </p>
                )}
                {e.url && (
                  <a
                    href={e.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline text-sm"
                  >
                    Více informací
                  </a>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}

      <p className="text-sm text-muted-foreground">
          Přesné termíny se rok od roku mění, před cestou si je ověřte u
          pořadatele nebo se{" "}
          <Link href="/kontakt" className="underline text-foreground">
            ozvěte nám
          </Link>
          .
        </p>
    </div>
  )
}

export default EventsPage

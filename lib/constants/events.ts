// Vinařské akce pro stránku /akce.
// SEASONAL_EVENTS: každoroční akce bez přesného data.
// EVENTS: akce s konkrétním termínem, proběhlé se skryjí samy.
//
// Příklad pro EVENTS:
// {
//   name: "Název akce",
//   start: "2027-05-15",        // RRRR-MM-DD
//   end: "2027-05-16",          // nepovinné, jen u vícedenních
//   time: "10:00 – 18:00",      // nepovinné
//   place: "Pavlov",
//   organizer: "Pořadatel",     // nepovinné
//   price: "vstup zdarma",      // nepovinné
//   description: "Dvě až tři věty o akci.",
//   url: "https://…",           // nepovinné, rezervace nebo web pořadatele
// },

export type WineEvent = {
  name: string
  start: string
  end?: string
  time?: string
  place: string
  organizer?: string
  price?: string
  description: string
  url?: string
}

export const EVENTS: WineEvent[] = []

// Převzato z webu Vila Pavlov (data/content.tsx)
export type SeasonalIcon =
  | "wine"
  | "leaf"
  | "sun"
  | "moon"
  | "cheers"
  | "door"

export const SEASONAL_EVENTS: {
  icon: SeasonalIcon
  when: string
  name: string
  description: string
}[] = [
  {
    icon: "wine",
    when: "Velikonoce",
    name: "Velikonoční košt mladých vín",
    description: "Ochutnávka nového ročníku přímo od místních vinařů.",
  },
  {
    icon: "leaf",
    when: "Jaro",
    name: "Jarní otevřené sklepy",
    description: "Vinaři otevírají sklepy a nabízejí vína nového ročníku.",
  },
  {
    icon: "sun",
    when: "Léto",
    name: "Léto otevřených sklepů",
    description: "Sklepy v okolí otevírají dveře po celé léto.",
  },
  {
    icon: "moon",
    when: "Srpen",
    name: "Noční otevřené sklepy",
    description:
      "Podvečerní a noční ochutnávky ve sklepích po celém okolí.",
  },
  {
    icon: "cheers",
    when: "Září",
    name: "Mikulovské vinobraní",
    description:
      "Tradiční vinobraní v Mikulově s průvodem, burčákem a ochutnávkami.",
  },
  {
    icon: "door",
    when: "Listopad",
    name: "Otevřené sklepy",
    description: "Příležitost nahlédnout do sklepů a ochutnat nová vína.",
  },
]

export function getUpcomingEvents(): WineEvent[] {
  // Dnešní datum v českém čase ve tvaru RRRR-MM-DD
  const today = new Date().toLocaleDateString("sv-SE", {
    timeZone: "Europe/Prague",
  })
  return EVENTS.filter((e) => (e.end ?? e.start) >= today).sort((a, b) =>
    a.start.localeCompare(b.start),
  )
}

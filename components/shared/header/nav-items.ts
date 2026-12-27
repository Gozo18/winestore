export const NAV_LINKS = [
  {
    href: "/hledat",
    label: "Naše vína",
    match: ["/hledat", "/vina", "/produkt"],
  },
  { href: "/o-nas", label: "O vinařství", match: ["/o-nas"] },
  { href: "/akce", label: "Akce", match: ["/akce"] },
  { href: "/kontakt", label: "Kontakt", match: ["/kontakt"] },
]

export const isActivePath = (pathname: string, match: string[]) =>
  match.some((m) =>
    m === "/" ? pathname === "/" : pathname === m || pathname.startsWith(`${m}/`),
  )

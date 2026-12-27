"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { House, Grape } from "lucide-react"
import { cn } from "@/lib/utils"
import { isActivePath, NAV_LINKS } from "./nav-items"

/** Desktop: textové odkazy, aktivní stránku značí zlatá linka. */
export function DesktopNavLinks() {
  const pathname = usePathname()

  return (
    <ul className="flex gap-5 xl:gap-9">
      {NAV_LINKS.map((link) => {
        const active = isActivePath(pathname, link.match)
        return (
          <li key={link.href}>
            <Link
              href={link.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "block whitespace-nowrap border-b py-2 text-xs uppercase tracking-[0.2em] transition-colors hover:border-gold",
                active ? "border-gold text-plum" : "border-transparent",
              )}
            >
              {link.label}
            </Link>
          </li>
        )
      })}
    </ul>
  )
}

const TABS = [
  { href: "/", label: "domů", icon: House, match: ["/"] },
  {
    href: "/hledat",
    label: "vína",
    icon: Grape,
    match: ["/hledat", "/vina", "/produkt"],
  },
]

/** Mobil: první dvě položky spodní lišty. */
export function MobileTabs() {
  const pathname = usePathname()

  return TABS.map(({ href, label, icon: Icon, match }) => {
    const active = isActivePath(pathname, match)
    return (
      <Link
        key={href}
        href={href}
        aria-current={active ? "page" : undefined}
        className={cn("tab-item", active && "tab-item-active")}
      >
        <Icon className="h-5 w-5 shrink-0" strokeWidth={1.5} />
        <span>{label}</span>
      </Link>
    )
  })
}

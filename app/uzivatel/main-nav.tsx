"use client"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import React from "react"

const links = [
  {
    title: "Profil",
    href: "/uzivatel/profil",
  },
  {
    title: "Objednávky",
    href: "/uzivatel/objednavky",
  },
]

const MainNav = ({
  className,
  ...props
}: React.HTMLAttributes<HTMLElement>) => {
  const pathname = usePathname()
  return (
    <nav
      className={cn("flex items-center gap-8", className)}
      {...props}
    >
      {links.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          className={cn(
            "-mb-px border-b py-3 text-xs uppercase tracking-[0.2em] transition-colors hover:text-plum",
            pathname.includes(item.href)
              ? "border-gold text-plum"
              : "border-transparent text-muted-foreground"
          )}
        >
          {item.title}
        </Link>
      ))}
    </nav>
  )
}

export default MainNav

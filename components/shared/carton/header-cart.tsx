"use client"

import Link from "next/link"
import { ShoppingCart } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { useCarton } from "./carton-provider"

/** Ikona košíku = záložní cíl letící lahve (když je panel s kartonem skrytý). */
function CartIcon({ className }: { className?: string }) {
  const { lastAdd } = useCarton()
  return (
    <span
      key={lastAdd.id}
      data-carton-target
      className={cn("inline-flex", lastAdd.id > 0 && "carton-bump", className)}
      style={{ animationDelay: `${lastAdd.delay}ms` }}
    >
      <ShoppingCart className={className} />
    </span>
  )
}

/** Desktop: ikona + „košík“ + počet kusů. */
export function HeaderCartDesktop() {
  const { carton } = useCarton()
  const { total } = carton

  return (
    <Button asChild variant="ghost" size="icon" className="relative">
      <Link href="/kosik" aria-label="Košík">
        <CartIcon className="!size-5" />
        {total > 0 && (
          <Badge
            className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-plum px-[3px] text-[10px] tabular-nums text-background hover:bg-plum"
          >
            {total}
          </Badge>
        )}
      </Link>
    </Button>
  )
}

/** Mobilní spodní lišta: ikona + počet kusů. */
export function HeaderCartMobile() {
  const { carton } = useCarton()
  const { total } = carton

  return (
    <Link href="/kosik" className="tab-item">
        <div className="relative">
          <CartIcon className="h-5 w-5" />
          {total > 0 && (
            <Badge
              className="absolute -top-2 -right-2.5 flex justify-center items-center h-4 min-w-4 rounded-full px-[3px] font-mono tabular-nums text-[10px] bg-plum text-background hover:bg-plum"
            >
              {total}
            </Badge>
          )}
        </div>
        <span>košík</span>
    </Link>
  )
}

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
    <Button asChild variant="ghost">
      <Link href="/kosik" className="font-normal">
        <CartIcon /> košík
        {total > 0 && (
          <Badge
            className="flex justify-center items-center h-5 min-w-5 rounded-full px-[5px] font-mono tabular-nums"
            variant="destructive"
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
    <Button
      asChild
      variant="ghost"
      className="flex-1 flex flex-col gap-0.5 h-full rounded-none font-normal text-white/80 hover:text-white hover:bg-white/10"
    >
      <Link href="/kosik">
        <div className="relative">
          <CartIcon className="h-5 w-5" />
          {total > 0 && (
            <Badge
              className="absolute -top-2 -right-2.5 flex justify-center items-center h-4 min-w-4 rounded-full px-[3px] font-mono tabular-nums text-[10px]"
              variant="destructive"
            >
              {total}
            </Badge>
          )}
        </div>
        <span className="text-[11px]">košík</span>
      </Link>
    </Button>
  )
}

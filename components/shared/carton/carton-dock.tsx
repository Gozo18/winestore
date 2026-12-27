"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { ChevronDown, ShoppingCart } from "lucide-react"
import { cn } from "@/lib/utils"
import { CARTON_SIZE } from "@/lib/carton"
import CartonFront from "./carton-front"
import CartonStack from "./carton-stack"
import { cartonCopy } from "./carton-text"
import { useCarton } from "./carton-provider"

// Na těchto stránkách je karton součástí obsahu, panel by jen překážel.
const HIDDEN_ON = [
  "/kosik",
  "/objednavka",
  "/dodaci-adresa",
  "/platebni-metody",
  "/moje-objednavky",
]
const STORAGE_KEY = "carton-dock-collapsed"

/**
 * Plovoucí panel s kartonem: vždy ukazuje, kolik lahví je v kartonu a kolik
 * jich chybí. Sem letí přidaná lahev a tady se karton zabalí.
 */
export default function CartonDock() {
  const pathname = usePathname()
  const { carton, packing, lastAdd } = useCarton()
  const [collapsed, setCollapsed] = useState(false)

  useEffect(() => {
    try {
      setCollapsed(localStorage.getItem(STORAGE_KEY) === "1")
    } catch {}
  }, [])

  const toggle = (value: boolean) => {
    setCollapsed(value)
    try {
      localStorage.setItem(STORAGE_KEY, value ? "1" : "0")
    } catch {}
  }

  if (HIDDEN_ON.some((p) => pathname.startsWith(p))) return null

  const { total, current, full, slots, cartonNo } = carton
  const { title, sub } = cartonCopy(carton, packing)
  const closed = packing !== null
  const exiting = packing?.phase === "exit"

  // Na mobilu zbytečně nezabírá místo, dokud není v košíku nic.
  const visibility = total === 0 ? "hidden lg:block" : "block"

  if (collapsed) {
    return (
      <button
        type="button"
        onClick={() => toggle(false)}
        className={cn(
          "fixed bottom-[4.75rem] right-3 z-40 items-center gap-2 rounded-full border bg-background px-4 py-2 text-sm font-medium shadow-lg hover:bg-accent lg:bottom-5 lg:right-5",
          total === 0 ? "hidden lg:flex" : "flex",
        )}
        aria-label="Zobrazit karton"
      >
        <span className="grid grid-cols-6 gap-[2px]">
          {slots.map((s, i) => (
            <i
              key={i}
              className={cn(
                "block h-3 w-1.5 rounded-sm",
                s ? "bg-amber-700" : "bg-foreground/15",
              )}
            />
          ))}
        </span>
        <span className="font-mono tabular-nums">
          {current}/{CARTON_SIZE}
        </span>
      </button>
    )
  }

  return (
    <aside
      aria-label="Karton na 6 lahví"
      className={cn(
        "carton-dock-in fixed bottom-[4.75rem] left-3 right-3 z-40 rounded-2xl border bg-background/95 p-3 shadow-2xl backdrop-blur lg:bottom-5 lg:left-auto lg:right-5 lg:w-[340px] lg:p-4",
        visibility,
      )}
    >
      <button
        type="button"
        onClick={() => toggle(true)}
        className="absolute right-2 top-2 z-10 rounded-full p-1 text-muted-foreground hover:bg-accent"
        aria-label="Skrýt karton"
      >
        <ChevronDown className="h-4 w-4" />
      </button>

      <div className="flex items-center gap-4 lg:flex-col lg:items-stretch lg:gap-3">
        {/* key = číslo kartonu → po zabalení přijede nový karton zprava */}
        <div className="w-[46%] shrink-0 lg:mx-auto lg:w-full">
          <div key={cartonNo} className={full > 0 ? "cf-enter" : undefined}>
            <CartonFront
              slots={slots}
              closed={closed}
              exiting={exiting}
              delay={lastAdd.delay}
              flightTarget
            />
          </div>
        </div>

        <div className="min-w-0 flex-1 space-y-2 pr-5 lg:pr-0">
          <div aria-live="polite">
            <p className="text-sm font-semibold leading-tight">{title}</p>
            <p className="mt-0.5 text-xs leading-snug text-muted-foreground">
              {sub}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
            <CartonStack count={full} />
            {total > 0 && (
              <Link
                href="/kosik"
                className="ml-auto inline-flex items-center gap-1.5 rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground hover:bg-primary/90"
              >
                <ShoppingCart className="h-3.5 w-3.5" />
                Do košíku
              </Link>
            )}
          </div>
        </div>
      </div>
    </aside>
  )
}

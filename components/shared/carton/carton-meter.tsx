"use client"

import { cn } from "@/lib/utils"
import { CARTON_SIZE } from "@/lib/carton"
import CartonFront from "./carton-front"
import CartonStack from "./carton-stack"
import { cartonCopy } from "./carton-text"
import { useCarton } from "./carton-provider"

/** Karton v hlavním obsahu stránky košíku (tam se plovoucí panel nezobrazuje). */
export default function CartonMeter({ className }: { className?: string }) {
  const { carton, packing, lastAdd } = useCarton()
  const { current, full, slots, cartonNo } = carton
  const { title, sub } = cartonCopy(carton, packing)

  return (
    <div
      className={cn(
        "flex flex-col items-center gap-5 rounded-2xl border bg-card p-4 sm:flex-row sm:gap-8 sm:p-5",
        className,
      )}
    >
      <div className="w-full max-w-[300px] shrink-0">
        <div key={cartonNo} className={full > 0 ? "cf-enter" : undefined}>
          <CartonFront
            slots={slots}
            closed={packing !== null}
            exiting={packing?.phase === "exit"}
            delay={lastAdd.delay}
          />
        </div>
      </div>

      <div className="w-full space-y-3 text-center sm:text-left">
        <div aria-live="polite">
          <p className="text-lg font-semibold">{title}</p>
          <p className="text-sm text-muted-foreground">{sub}</p>
        </div>
        <div
          className="mx-auto h-2 w-full max-w-[260px] overflow-hidden rounded-full bg-muted sm:mx-0"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={CARTON_SIZE}
          aria-valuenow={current}
          aria-label="Zaplněnost kartonu"
        >
          <div
            className="h-full rounded-full bg-primary transition-[width] duration-300"
            style={{
              width: `${(current / CARTON_SIZE) * 100}%`,
              transitionDelay: `${lastAdd.delay}ms`,
            }}
          />
        </div>
        <div className="flex justify-center sm:justify-start">
          <CartonStack count={full} />
        </div>
      </div>
    </div>
  )
}

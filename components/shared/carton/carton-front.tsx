"use client"

import { useEffect, useRef, useState } from "react"
import { cn } from "@/lib/utils"
import { prefersReducedMotion } from "./utils"

type Props = {
  /** Šest přihrádek – URL obrázku lahve nebo null. */
  slots: (string | null)[]
  /** Zavřený karton (víko + páska + razítko). Přepnutí spustí animaci. */
  closed?: boolean
  /** Zavřený karton odjíždí do stohu zabalených. */
  exiting?: boolean
  /** Zpoždění zapadnutí nové lahve (doba letu), ms. */
  delay?: number
  /** První prázdná přihrádka je cíl letu lahve. */
  flightTarget?: boolean
  className?: string
}

function GhostBottle() {
  return (
    <svg
      className="cf-ghost"
      viewBox="0 0 22 100"
      fill="currentColor"
      fillOpacity="0.22"
      stroke="currentColor"
      strokeWidth="1"
      strokeDasharray="3 2.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M8 2h6v27c0 9 7 11 7 23v43q0 4-4 4H5q-4 0-4-4V52c0-12 7-14 7-23z" />
    </svg>
  )
}

/** Karton na 6 lahví zepředu: v kartonu stojí skutečné lahve z košíku. */
export default function CartonFront({
  slots,
  closed = false,
  exiting = false,
  delay = 0,
  flightTarget = false,
  className,
}: Props) {
  const filled = slots.filter(Boolean).length
  // Přihrádky od `newFrom` výš se zaplnily až během zobrazení → zapadnou
  // s animací. Atribut jim zůstává, jinak by ho další překreslení sebralo
  // dřív, než se animace stihne přehrát.
  const [newFrom, setNewFrom] = useState(filled)
  if (filled < newFrom) setNewFrom(filled)

  // Karton lehce poskočí, když do něj lahev dopadne.
  const ref = useRef<HTMLDivElement>(null)
  const prevFilled = useRef(filled)
  useEffect(() => {
    const added = filled > prevFilled.current
    prevFilled.current = filled
    if (!added || prefersReducedMotion()) return
    ref.current?.animate(
      [
        { transform: "translateY(0)" },
        { transform: "translateY(4px)", offset: 0.35 },
        { transform: "translateY(-1px)", offset: 0.7 },
        { transform: "translateY(0)" },
      ],
      { duration: 280, delay: delay + 240, easing: "ease-out" },
    )
  }, [filled, delay])

  return (
    <div
      ref={ref}
      className={cn("cf", className)}
      data-closed={closed}
      data-exit={exiting}
      style={{ ["--carton-delay" as string]: `${delay}ms` }}
    >
      <div className="cf-back" />
      <div className="cf-flap-back" />
      <div className="cf-bottles">
        {slots.map((src, i) => (
          <div
            key={i}
            className="cf-slot"
            data-new={!!src && i >= newFrom}
            {...(flightTarget && i === filled && !src
              ? { "data-carton-slot-target": true }
              : {})}
          >
            {src ? (
              // Záměrně <img>: stejná URL jako karty produktů, bez transformací Vercelu.
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={src}
                alt=""
                loading="lazy"
                decoding="async"
              />
            ) : (
              <GhostBottle />
            )}
          </div>
        ))}
      </div>
      <div className="cf-lid">
        <i />
        <i />
      </div>
      <div className="cf-front">
        <div className="cf-label">
          Víno Iris
          <br />6 lahví
        </div>
      </div>
      <div className="cf-tape" />
      <div className="cf-stamp">ZABALENO</div>
    </div>
  )
}

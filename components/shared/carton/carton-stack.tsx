"use client"

import { cartonsLabel } from "@/lib/carton"

/** Stoh zabalených (zavřených) kartonů s popiskem. */
export default function CartonStack({ count }: { count: number }) {
  if (count <= 0) return null
  const shown = Math.min(count, 3)

  return (
    <div className="flex items-center gap-2.5" title="Zabalené kartony">
      {/* key = počet → při přibytí nového kartonu stoh „cuknul“ */}
      <div
        key={count}
        className="cf-pop relative h-[44px] w-[52px] shrink-0"
        aria-hidden="true"
      >
        {Array.from({ length: shown }).map((_, i) => (
          <div
            key={i}
            className="cf-packed absolute"
            style={{ left: i * 3, top: (shown - 1 - i) * 7 }}
          />
        ))}
      </div>
      <span className="text-xs font-medium leading-tight">
        Zabaleno:
        <br />
        <span className="tabular-nums">{cartonsLabel(count)}</span>
      </span>
    </div>
  )
}

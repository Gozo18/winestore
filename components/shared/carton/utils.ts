function firstVisible(selector: string): HTMLElement | null {
  for (const el of document.querySelectorAll<HTMLElement>(selector)) {
    const r = el.getBoundingClientRect()
    if (r.width > 0 && r.height > 0) return el
  }
  return null
}

/**
 * Cíl letící lahve: nejdřív přesně prázdná přihrádka v kartonu (panel),
 * jinak ikona košíku v hlavičce / spodní liště.
 */
export function findCartonTarget(): HTMLElement | null {
  return (
    firstVisible("[data-carton-slot-target]") ??
    firstVisible("[data-carton-target]")
  )
}

export function prefersReducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches
}

export const FLY_MS = 600

/* Musí odpovídat `.cf-slot img` a `@keyframes cf-drop` v globals.css. */
const SLOT_IMG_WIDTH = 1.95
const SLOT_IMG_BOTTOM = 0.05
const DROP_HEIGHT = 40
/** Poměr výšky a šířky fotky lahve, než se obrázek načte. */
const PHOTO_RATIO = 455 / 256

/**
 * Přiletí kopie lahve z `from` do cíle. Do přihrádky letí ve stejné velikosti,
 * v jaké tam bude stát, a skončí těsně nad ní – zasunutí dohraje CSS.
 * Vrací dobu letu (ms), o kterou se zpozdí zasunutí. 0 = bez letu.
 */
export function flyBottle(from: HTMLElement, src: string): number {
  const target = findCartonTarget()
  if (!target || prefersReducedMotion()) return 0

  const intoSlot = target.hasAttribute("data-carton-slot-target")
  const a = from.getBoundingClientRect()
  const b = target.getBoundingClientRect()

  const img = document.createElement("img")
  // Stejná URL jako u karet produktů (bez optimalizace Vercelu) → už je v cache.
  img.src = src
  img.alt = ""
  img.setAttribute("aria-hidden", "true")

  const width = intoSlot ? b.width * SLOT_IMG_WIDTH : 90
  const ratio = img.naturalWidth
    ? img.naturalHeight / img.naturalWidth
    : PHOTO_RATIO
  const height = width * ratio

  const sx = a.left + a.width / 2 - width / 2
  const sy = a.top + a.height / 2 - height / 2
  const ex = b.left + b.width / 2 - width / 2
  const ey = intoSlot
    ? b.bottom - b.height * SLOT_IMG_BOTTOM - height - DROP_HEIGHT
    : b.top + b.height / 2 - height / 2
  const mx = (sx + ex) / 2
  const my = Math.max(8, Math.min(sy, ey) - 90)

  Object.assign(img.style, {
    position: "fixed",
    left: "0",
    top: "0",
    width: `${width}px`,
    height: `${height}px`,
    objectFit: "contain",
    /* bílé pozadí fotky zmizí, letí jen lahev */
    mixBlendMode: "multiply",
    zIndex: "100",
    pointerEvents: "none",
    willChange: "transform",
  })
  document.body.appendChild(img)

  const anim = img.animate(
    [
      { transform: `translate(${sx}px, ${sy}px) scale(0.6)` },
      {
        transform: `translate(${mx}px, ${my}px) scale(1.15) rotate(-18deg)`,
        offset: 0.45,
      },
      {
        transform: `translate(${ex}px, ${ey}px) scale(${intoSlot ? 1 : 0.2})`,
      },
    ],
    { duration: FLY_MS, easing: "cubic-bezier(0.45, 0, 0.4, 1)" },
  )
  const cleanup = () => img.remove()
  anim.onfinish = cleanup
  anim.oncancel = cleanup

  return FLY_MS
}

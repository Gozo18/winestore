// Logika kartonu na 6 lahví. Čistě odvozeno z obsahu košíku – žádná změna DB.

export const CARTON_SIZE = 6

type BottleLike = { qty: number; image: string }

export type CartonState = {
  /** Celkový počet lahví v košíku. */
  total: number
  /** Kolik kartonů je plně zabaleno (a zobrazeno jako zavřené). */
  full: number
  /** Počet lahví v právě rozdělaném kartonu (0–6). */
  current: number
  /** Šest přihrádek rozdělaného kartonu – obrázek lahve nebo null. */
  slots: (string | null)[]
  /** Kolik lahví chybí do plného kartonu (0 když je plný). */
  remaining: number
  /** Číslo rozdělaného kartonu (1 = první). */
  cartonNo: number
  /**
   * Šestá lahev právě přistála, ale karton ještě nebyl „zabalen“ (UI čeká na
   * dokončení animace). Karton se do té doby zobrazuje otevřený a plný (6/6).
   */
  held: boolean
}

/** Rozbalí položky košíku na plochý seznam obrázků – jedna položka = jedna lahev. */
export function flattenBottles(items: BottleLike[]): string[] {
  const out: string[] = []
  for (const item of items) {
    const qty = Math.max(0, Math.floor(item.qty))
    for (let i = 0; i < qty; i++) out.push(item.image)
  }
  return out
}

/**
 * Zachová pořadí lahví z `prev`: odebrané vypadnou (od konce), nové se zařadí
 * na konec. Když se nic nezměnilo, vrací přímo `prev`.
 */
export function keepBottleOrder(prev: string[], next: string[]): string[] {
  const left = new Map<string, number>()
  for (const image of next) left.set(image, (left.get(image) ?? 0) + 1)

  const out: string[] = []
  for (const image of [...prev, ...next]) {
    const n = left.get(image) ?? 0
    if (n > 0) {
      out.push(image)
      left.set(image, n - 1)
    }
  }

  const same =
    out.length === prev.length && out.every((image, i) => image === prev[i])
  return same ? prev : out
}

export function countBottles(items: BottleLike[]): number {
  return items.reduce((sum, i) => sum + Math.max(0, Math.floor(i.qty)), 0)
}

/**
 * @param packedFull Kolik kartonů už UI považuje za zabalené. Když je počet
 *   lahví násobkem šesti a o jeden karton víc než `packedFull`, karton se drží
 *   otevřený (`held`), aby se stihla přehrát animace zabalení.
 *   Bez parametru se plný karton rovnou považuje za zabalený.
 */
export function getCartonState(
  items: BottleLike[],
  packedFull?: number,
): CartonState {
  const images = flattenBottles(items)
  const total = images.length
  const maxFull = Math.floor(total / CARTON_SIZE)
  const held =
    packedFull !== undefined &&
    total > 0 &&
    total % CARTON_SIZE === 0 &&
    packedFull === maxFull - 1
  const full = held ? maxFull - 1 : maxFull
  const start = full * CARTON_SIZE
  const slots = Array.from(
    { length: CARTON_SIZE },
    (_, i) => images[start + i] ?? null,
  )
  const current = total - start

  return {
    total,
    full,
    current,
    slots,
    remaining: current >= CARTON_SIZE ? 0 : CARTON_SIZE - current,
    cartonNo: full + 1,
    held,
  }
}

/** „1 láhev“, „2 lahve“, „5 lahví“. */
export function bottlesLabel(n: number): string {
  if (n === 1) return "1 láhev"
  if (n >= 2 && n <= 4) return `${n} lahve`
  return `${n} lahví`
}

/** „1 karton“, „2 kartony“, „5 kartonů“. */
export function cartonsLabel(n: number): string {
  if (n === 1) return "1 karton"
  if (n >= 2 && n <= 4) return `${n} kartony`
  return `${n} kartonů`
}

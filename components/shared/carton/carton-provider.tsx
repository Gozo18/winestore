"use client"

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useOptimistic,
  useRef,
  useState,
} from "react"
import type { CartItem } from "@/types"
import {
  CARTON_SIZE,
  CartonState,
  countBottles,
  flattenBottles,
  getCartonState,
  keepBottleOrder,
} from "@/lib/carton"
import { flyBottle } from "./utils"

/** Průběh zabalení kartonu (null = neprobíhá). */
export type Packing = { cartonNo: number; phase: "close" | "exit" }

type OptimisticAction =
  | { type: "add"; item: CartItem }
  | { type: "remove"; productId: string }

function reducer(items: CartItem[], action: OptimisticAction): CartItem[] {
  if (action.type === "add") {
    const exists = items.some((i) => i.productId === action.item.productId)
    return exists
      ? items.map((i) =>
          i.productId === action.item.productId ? { ...i, qty: i.qty + 1 } : i,
        )
      : [...items, { ...action.item, qty: 1 }]
  }
  return items.flatMap((i) =>
    i.productId !== action.productId
      ? [i]
      : i.qty > 1
        ? [{ ...i, qty: i.qty - 1 }]
        : [],
  )
}

type CartonContextValue = {
  carton: CartonState
  /** Probíhá-li zabalení kartonu: víko zaklapnuto / karton odjíždí do stohu. */
  packing: Packing | null
  /** Poslední přidání (id roste) a zpoždění, než lahev „přistane“. */
  lastAdd: { id: number; delay: number }
  /**
   * Optimisticky přidá lahev a pustí animaci letu z elementu `from`.
   * Volat uvnitř `startTransition` (používá useOptimistic).
   */
  add: (item: CartItem, from?: HTMLElement | null) => void
  /** Optimisticky odebere lahev. Volat uvnitř `startTransition`. */
  remove: (productId: string) => void
}

const CartonContext = createContext<CartonContextValue | null>(null)

export function useCarton() {
  const ctx = useContext(CartonContext)
  if (!ctx) throw new Error("useCarton musí být uvnitř <CartonProvider>")
  return ctx
}

// Časování animace zabalení (ms) – od okamžiku přistání šesté lahve.
const T_CLOSE = 450 // lahev zapadla → zaklapne se víko
const T_EXIT = 1900 // víko, páska a razítko → karton odjíždí do stohu
const T_ROLLOVER = 600 // …a po odjezdu přijede nový prázdný karton
const T_DONE = 700

export function CartonProvider({
  initialItems,
  children,
}: {
  initialItems: CartItem[]
  children: React.ReactNode
}) {
  const [items, applyOptimistic] = useOptimistic(initialItems, reducer)

  // Kolik kartonů UI považuje za zabalené. Existující košík = hned zabalené,
  // animace se přehrává jen při přidání šesté lahve během návštěvy.
  const [packedUpTo, setPackedUpTo] = useState(
    () => Math.floor(countBottles(initialItems) / CARTON_SIZE),
  )
  const [lastAdd, setLastAdd] = useState({ id: 0, delay: 0 })
  const [packing, setPacking] = useState<Packing | null>(null)

  const delayRef = useRef(0)
  const timers = useRef<number[]>([])
  const clearTimers = () => {
    timers.current.forEach((t) => window.clearTimeout(t))
    timers.current = []
  }

  // Lahve stojí v kartonu v pořadí, v jakém přibyly (košík je má po produktech).
  const [order, setOrder] = useState(() => flattenBottles(initialItems))
  const nextOrder = keepBottleOrder(order, flattenBottles(items))
  if (nextOrder !== order) setOrder(nextOrder)

  const carton = getCartonState(
    nextOrder.map((image) => ({ image, qty: 1 })),
    packedUpTo,
  )
  const { total, held } = carton
  const prevTotal = useRef(total)

  useEffect(() => {
    const prev = prevTotal.current
    prevTotal.current = total
    if (total === prev) return

    const maxFull = Math.floor(total / CARTON_SIZE)

    if (total > prev && held) {
      // Přidána šestá lahev → zabalit karton.
      const delay = delayRef.current
      delayRef.current = 0
      const cartonNo = maxFull
      const at = (fn: () => void, ms: number) =>
        timers.current.push(window.setTimeout(fn, ms))
      const start = delay + T_CLOSE

      clearTimers()
      at(() => setPacking({ cartonNo, phase: "close" }), start)
      at(
        () => setPacking((p) => (p ? { ...p, phase: "exit" } : p)),
        start + T_EXIT,
      )
      at(
        () => setPackedUpTo((p) => Math.max(p, cartonNo)),
        start + T_EXIT + T_ROLLOVER,
      )
      at(() => setPacking(null), start + T_EXIT + T_ROLLOVER + T_DONE)
      return
    }

    if (total < prev) {
      // Lahev odebrána (nebo se optimistické přidání vrátilo) → zrušit balení.
      clearTimers()
      setPacking(null)
    }
    setPackedUpTo(maxFull)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [total])

  useEffect(() => clearTimers, [])

  const add = useCallback(
    (item: CartItem, from?: HTMLElement | null) => {
      const delay = from ? flyBottle(from, item.image) : 0
      delayRef.current = delay
      setLastAdd((l) => ({ id: l.id + 1, delay }))
      applyOptimistic({ type: "add", item })
    },
    [applyOptimistic],
  )

  const remove = useCallback(
    (productId: string) => applyOptimistic({ type: "remove", productId }),
    [applyOptimistic],
  )

  const value = useMemo(
    () => ({ carton, packing, lastAdd, add, remove }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [items, packedUpTo, packing, lastAdd, add, remove],
  )

  return (
    <CartonContext.Provider value={value}>
      {children}
    </CartonContext.Provider>
  )
}

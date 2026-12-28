// Jeden zdroj pravdy pro výpočet cen objednávky.
// Pokud se logika rozjede mezi UI (rekapitulace na /objednavka) a serverem
// (createOrder), uživatel vidí jednu cenu a v DB se uloží jiná. Tato funkce
// musí být JEDINÉ místo, kde se kombinuje doprava + dobírka + položky.

import { CartItem } from "@/types"
import {
  COD_SURCHARGE,
  DELIVERY_PRICES,
  FREE_SHIPPING_FROM,
} from "./constants"
import { round2 } from "./utils"

export const PICKUP_METHOD = "Osobně na prodejně"
export const COD_METHOD = "Hotovost"

export type OrderTotalsInput = {
  /** Cena všech položek košíku (string s 2 desetinnými místy, jak ji vrací Prisma Decimal). */
  itemsPrice: string | number
  /** Způsob dopravy z uživatelského profilu. */
  deliveryMethod: string | null | undefined
  /** Způsob platby z uživatelského profilu. */
  paymentMethod: string | null | undefined
}

export type OrderTotals = {
  /** Pravda, pokud je vybrán osobní odběr — doprava i dobírka jsou pak zdarma. */
  isPickup: boolean
  /** Pravda, pokud je vybrána platba na dobírku (Hotovost) mimo osobní odběr. */
  isCOD: boolean
  /** Cena samotné dopravy (bez dobírky). */
  deliveryFee: number
  /** Příplatek za dobírku. 0 pro osobní odběr nebo bezhotovostní platbu. */
  codFee: number
  /** Doprava + dobírka jako string s 2 desetinnými místy (formát do DB / Decimal). */
  shippingPrice: string
  /** Položky + doprava + dobírka jako string s 2 desetinnými místy. */
  totalPrice: string
}

/**
 * Spočítá konečné částky objednávky ze stavu košíku a metod ve user profilu.
 *
 * Vrací stringy s 2 desetinnými místy, aby pasovaly přímo do Prisma Decimal
 * sloupců i do zobrazení přes `formatCurrency`.
 */
export function calcOrderTotals({
  itemsPrice,
  deliveryMethod,
  paymentMethod,
}: OrderTotalsInput): OrderTotals {
  const isPickup = deliveryMethod === PICKUP_METHOD
  const isCOD = paymentMethod === COD_METHOD
  const codFee = isCOD && !isPickup ? COD_SURCHARGE : 0
  const deliveryFee =
    deliveryMethod && Number(itemsPrice) < FREE_SHIPPING_FROM
      ? (DELIVERY_PRICES[deliveryMethod] ?? 0)
      : 0

  const shippingPrice = (deliveryFee + codFee).toFixed(2)
  const totalPrice = (Number(itemsPrice) + deliveryFee + codFee).toFixed(2)

  return {
    isPickup,
    isCOD,
    deliveryFee,
    codFee,
    shippingPrice,
    totalPrice,
  }
}

// Calculate cart prices
// Pozn.:
// - Ceny produktů v DB jsou s DPH (gross). `itemsPrice` je tedy také s DPH.
// - `taxPrice` zde drží cenu BEZ DPH (net = gross / 1.21), nikoli částku DPH.
//   Sloupec v DB se historicky jmenuje "taxPrice", ale význam je net.
//   UI to zobrazuje správně jako "Cena bez DPH" (viz /objednavka).
// - `shippingPrice` a `totalPrice` v košíku NEzahrnují dopravu ani dobírku –
//   ty jsou známy až po výběru způsobu doručení/platby a aplikují se
//   při vytváření objednávky v order.actions.ts a v UI na /objednavka.
export const calcCartPrices = (items: CartItem[]) => {
  const itemsPrice = round2(
      items.reduce((acc, item) => acc + Number(item.price) * item.qty, 0),
    ),
    shippingPrice = round2(0),
    taxPrice = round2(itemsPrice / 1.21),
    // V košíku ještě neznáme dopravu → totalPrice = itemsPrice.
    // Finální total se počítá v createOrder() a zobrazuje v /objednavka.
    totalPrice = round2(itemsPrice + shippingPrice)

  return {
    itemsPrice: itemsPrice.toFixed(2),
    shippingPrice: shippingPrice.toFixed(2),
    taxPrice: taxPrice.toFixed(2),
    totalPrice: totalPrice.toFixed(2),
  }
}

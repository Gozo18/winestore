import { bottlesLabel, CartonState } from "@/lib/carton"
import type { Packing } from "./carton-provider"

/** Titulek + věta k ukazateli kartonu – sdílí panel i stránka košíku. */
export function cartonCopy(carton: CartonState, packing: Packing | null) {
  const { total, current, remaining, cartonNo, held } = carton

  if (packing) {
    return {
      title: `Karton č. ${packing.cartonNo} je zabalen!`,
      sub: "Otevíráme další, prázdný karton.",
    }
  }
  if (held) {
    return { title: "Karton je plný!", sub: "Balíme ho…" }
  }
  if (total === 0) {
    return {
      title: "Karton na 6 lahví",
      sub: "Vína balíme po šesti. Přidejte první láhev a naplňte karton.",
    }
  }
  if (current === 0) {
    return {
      title: `Karton č. ${cartonNo} · 0 / 6`,
      sub: "Nový karton je prázdný. Přidejte další vína.",
    }
  }
  return {
    title: `Karton č. ${cartonNo} · ${current} / 6`,
    sub: `Ještě ${bottlesLabel(remaining)} a karton je plný.`,
  }
}

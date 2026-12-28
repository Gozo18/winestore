import { CartItem } from "@/types"

// Sklad se odečítá až po zaplacení, takže láhve z čerstvých nezaplacených
// objednávek se počítají jako rezervované. Starší už nic neblokují.
export const RESERVATION_DAYS = 14

/** První položka, na kterou sklad po odečtení rezervací nestačí. */
export function findShortage(
  items: Pick<CartItem, "productId" | "name" | "qty">[],
  stock: { id: string; stock: number }[],
  reserved: { productId: string; qty: number }[],
) {
  for (const item of items) {
    const inStock = stock.find((p) => p.id === item.productId)?.stock ?? 0
    const taken = reserved
      .filter((r) => r.productId === item.productId)
      .reduce((sum, r) => sum + r.qty, 0)
    const available = Math.max(0, inStock - taken)
    if (item.qty > available) return { name: item.name, available }
  }
  return null
}

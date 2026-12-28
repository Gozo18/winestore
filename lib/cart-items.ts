import { CartItem } from "@/types"

type ProductForCart = {
  id: string
  name: string
  slug: string
  images: string[]
  price: { toString(): string }
}

/** Položka košíku sestavená výhradně z údajů v databázi. */
export function toCartItem(product: ProductForCart, qty: number): CartItem {
  return {
    productId: product.id,
    name: product.name,
    slug: product.slug,
    image: product.images[0],
    price: product.price.toString(),
    qty,
  }
}

/**
 * Přecení položky uloženého košíku podle databáze. `changed` je true, když se
 * liší cena nebo některá položka vypadla – zákazník to pak musí znovu vidět.
 */
export function repriceCartItems(
  items: CartItem[],
  products: ProductForCart[],
) {
  let changed = false

  const repriced = items.flatMap((item) => {
    const product = products.find((p) => p.id === item.productId)
    if (!product || !Number.isInteger(item.qty) || item.qty < 1) {
      changed = true
      return []
    }
    const fresh = toCartItem(product, item.qty)
    if (Number(fresh.price) !== Number(item.price)) changed = true
    return [fresh]
  })

  return { items: repriced, changed }
}

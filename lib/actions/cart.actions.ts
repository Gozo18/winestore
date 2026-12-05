"use server"

import { CartItem } from "@/types"
import { convertToPlainObject, formatError, round2 } from "@/lib/utils"
import { cookies } from "next/headers"
import { prisma } from "@/db/prisma"
import { cartItemSchema, insertCartSchema } from "../validators"
import { revalidatePath } from "next/cache"
import { Prisma } from "@prisma/client"
import { getCurrentUserId } from "@/lib/current-user"

// Calculate cart prices
// Pozn.:
// - Ceny produktů v DB jsou s DPH (gross). `itemsPrice` je tedy také s DPH.
// - `taxPrice` zde drží cenu BEZ DPH (net = gross / 1.21), nikoli částku DPH.
//   Sloupec v DB se historicky jmenuje "taxPrice", ale význam je net.
//   UI to zobrazuje správně jako "Cena bez DPH" (viz /objednavka).
// - `shippingPrice` a `totalPrice` v košíku NEzahrnují dopravu ani dobírku –
//   ty jsou známy až po výběru způsobu doručení/platby a aplikují se
//   při vytváření objednávky v order.actions.ts a v UI na /objednavka.
const calcPrice = (items: CartItem[]) => {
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

export async function addItemToCart(data: CartItem) {
  try {
    // Cart cookie se vytváří líně až tady (návštěvníci bez košíku, hlavně boti,
    // tak nevyvolají žádný DB dotaz).
    const cookieStore = await cookies()
    let sessionCartId = cookieStore.get("sessionCartId")?.value
    if (!sessionCartId) {
      sessionCartId = crypto.randomUUID()
      cookieStore.set("sessionCartId", sessionCartId, {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
      })
    }

    // Get user id (session OR guest cookie)
    const userId = (await getCurrentUserId()) ?? undefined

    // Get cart
    const cart = await getMyCart()

    // Parse and validate item
    const item = cartItemSchema.parse(data)

    // Find product in database
    const product = await prisma.product.findFirst({
      where: {
        id: item.productId,
      },
    })
    if (!product) throw new Error("Produkt nebyl nalezen")

    if (!cart) {
      // Create new cart object
      const newCart = insertCartSchema.parse({
        userId: userId,
        items: [item],
        sessionCartId: sessionCartId,
        ...calcPrice([item]),
      })

      // Add new cart to database
      await prisma.cart.create({
        data: newCart,
      })

      // Revalidate product page
      revalidatePath(`/produkt/${product.slug}`)

      return {
        success: true,
        message: `${product.name} byl přidán do košíku`,
      }
    } else {
      // Check if item already exists in cart
      const existItem = (cart.items as CartItem[]).find(
        (x) => x.productId === item.productId,
      )

      if (existItem) {
        // Check stock
        if (product.stock < existItem.qty + 1) {
          throw new Error("Není dostatek zboží na skladě")
        }
        // Increase the quantity
        ;(cart.items as CartItem[]).find(
          (x) => x.productId === item.productId,
        )!.qty = existItem.qty + 1
      } else {
        // If item does not exist in cart

        // Check stock
        if (product.stock < 1) throw new Error("Není dostatek zboží na skladě")

        // Add item to the cart.items
        cart.items.push(item)
      }

      // Save the cart to the database
      await prisma.cart.update({
        where: { id: cart.id },
        data: {
          items: cart.items as Prisma.CartUpdateitemsInput[],
          ...calcPrice(cart.items as CartItem[]),
        },
      })

      revalidatePath(`/produkt/${product.slug}`)

      return {
        success: true,
        message: `${
          existItem
            ? `Přidána další láhev ${product.name}`
            : `${product.name} byl přidán do košíku`
        }`,
      }
    }
  } catch (error) {
    return {
      success: false,
      message: formatError(error),
    }
  }
}

export async function getMyCart() {
  // Check for cart cookie
  const sessionCartId = (await cookies()).get("sessionCartId")?.value

  // Get user id (session OR guest cookie)
  const userId = (await getCurrentUserId()) ?? undefined

  // Bez cookie a bez uživatele košík nemůže existovat → žádný DB dotaz.
  // (Tohle je cesta, kterou jdou boti: hlavička volá getMyCart() na každé stránce.)
  if (!sessionCartId && !userId) return undefined

  // Get user cart from database
  const cart = await prisma.cart.findFirst({
    where: userId ? { userId: userId } : { sessionCartId: sessionCartId! },
  })

  if (!cart) return undefined

  // Convert decimals and return
  return convertToPlainObject({
    ...cart,
    items: cart.items as CartItem[],
    itemsPrice: cart.itemsPrice.toString(),
    totalPrice: cart.totalPrice.toString(),
    shippingPrice: cart.shippingPrice.toString(),
    taxPrice: cart.taxPrice.toString(),
  })
}

// Remove item from cart
export async function removeItemFromCart(productId: string) {
  try {
    // Check for cart cookie
    const sessionCartId = (await cookies()).get("sessionCartId")?.value

    if (!sessionCartId) throw new Error("Nemůžeme najít košík")

    // Get Product
    const product = await prisma.product.findFirst({
      where: { id: productId },
    })
    if (!product) throw new Error("Produkt nebyl nalezen")

    // Get user cart
    const cart = await getMyCart()
    if (!cart) throw new Error("Košík nebyl nalezen")

    // Check if item exists in cart
    const exist = (cart.items as CartItem[]).find(
      (x) => x.productId === productId,
    )
    if (!exist) throw new Error("Produkt není v košíku")

    // Check if only one in qty
    if (exist.qty === 1) {
      // Remove item from cart
      cart.items = (cart.items as CartItem[]).filter(
        (x) => x.productId !== exist.productId,
      )
    } else {
      // Decrease qty
      ;(cart.items as CartItem[]).find((x) => x.productId === productId)!.qty =
        exist.qty - 1
    }

    // Update cart in database
    await prisma.cart.update({
      where: { id: cart.id },
      data: {
        items: cart.items as Prisma.CartUpdateitemsInput[],
        ...calcPrice(cart.items as CartItem[]),
      },
    })

    revalidatePath(`/produkt/${product.slug}`)

    return {
      success: true,
      message: `${
        exist.qty === 1
          ? `${product.name} byl odstraněn z košíku`
          : `Láhev ${product.name} odebrána z košíku`
      }`,
    }
  } catch (error) {
    return {
      success: false,
      message: formatError(error),
    }
  }
}

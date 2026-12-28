"use server"

import { isRedirectError } from "next/dist/client/components/redirect-error"
import { formatError } from "../utils"
import { auth } from "@/auth"
import { getMyCart } from "./cart.actions"
import { getUserById } from "../users"
import { insertOrderSchema } from "../validators"
import { prisma } from "@/db/prisma"
import { CartItem, PaymentResult, ShippingAddress } from "@/types"
import { revalidatePath, revalidateTag } from "next/cache"
import { PAGE_SIZE, PAYMENT_METHODS } from "../constants"
import { calcCartPrices, calcOrderTotals } from "../pricing"
import { repriceCartItems } from "../cart-items"
import { assertAdmin } from "../auth-guard"
import { updateOrderToPaid } from "../orders"
import { findShortage, RESERVATION_DAYS } from "../stock"
import { Prisma } from "@prisma/client"
import { sendOrderReceived, sendPurchaseReceipt } from "@/email"
import { getCurrentUserId } from "../current-user"
import crypto from "crypto"

// Create order and create the order items
export async function createOrder() {
  try {
    const userId = await getCurrentUserId()
    if (!userId) throw new Error("Uživatel nenalezen.")

    const cart = await getMyCart()

    const user = await getUserById(userId)
    const isGuest = user.role === "guest"

    if (!cart || cart.items.length === 0) {
      return {
        success: false,
        message: "Košík je prázdný.",
        redirectTo: "/kosik",
      }
    }

    // Ceny v uloženém košíku mohou být zastaralé (nebo podvržené dřív), proto
    // se před objednávkou vždy ověřují proti databázi.
    const products = await prisma.product.findMany({
      where: {
        id: { in: (cart.items as CartItem[]).map((item) => item.productId) },
      },
    })
    const { items, changed } = repriceCartItems(
      cart.items as CartItem[],
      products,
    )
    const prices = calcCartPrices(items)

    if (changed || Number(prices.itemsPrice) !== Number(cart.itemsPrice)) {
      await prisma.cart.update({
        where: { id: cart.id },
        data: { items: items as Prisma.CartUpdateitemsInput[], ...prices },
      })
      return {
        success: false,
        message: "Ceny nebo dostupnost v košíku se změnily. Zkontrolujte ho.",
        redirectTo: "/kosik",
      }
    }

    if (!user.address) {
      return {
        success: false,
        message: "Není dodací adresa.",
        redirectTo: "/dodaci-adresa",
      }
    }

    if (!user.paymentMethod || !PAYMENT_METHODS.includes(user.paymentMethod)) {
      return {
        success: false,
        message: "Není vybraná platební metoda.",
        redirectTo: "/platebni-metody",
      }
    }

    if (!user.deliveryMethod) {
      return {
        success: false,
        message: "Není vybraný způsob dopravy.",
        redirectTo: "/platebni-metody",
      }
    }

    const { shippingPrice, totalPrice } = calcOrderTotals({
      itemsPrice: cart.itemsPrice,
      deliveryMethod: user.deliveryMethod,
      paymentMethod: user.paymentMethod,
    })

    // Create order object
    const order = insertOrderSchema.parse({
      userId: user.id,
      shippingAddress: user.address,
      paymentMethod: user.paymentMethod,
      deliveryMethod: user.deliveryMethod,
      itemsPrice: cart.itemsPrice,
      shippingPrice,
      taxPrice: cart.taxPrice,
      totalPrice,
    })

    const accessToken = crypto.randomBytes(24).toString("hex")

    // Create a transaction to create order and order items in database
    // Serializable: dvě souběžné objednávky nesmí obě dostat poslední láhve.
    const insertedOrderId = await prisma.$transaction(async (tx) => {
      const ids = items.map((item) => item.productId)
      const stock = await tx.product.findMany({
        where: { id: { in: ids } },
        select: { id: true, stock: true },
      })
      const reserved = await tx.orderItem.findMany({
        where: {
          productId: { in: ids },
          order: {
            isPaid: false,
            createdAt: {
              gte: new Date(Date.now() - RESERVATION_DAYS * 24 * 60 * 60 * 1000),
            },
          },
        },
        select: { productId: true, qty: true },
      })
      const shortage = findShortage(items, stock, reserved)
      if (shortage) {
        throw new Error(
          `${shortage.name}: dostupných je už jen ${shortage.available} ks. Upravte prosím košík.`,
        )
      }

      // Create order
      const insertedOrder = await tx.order.create({
        data: {
          ...order,
          accessToken,
          guestEmail: isGuest ? user.email : null,
        },
      })
      // Create order items from the cart items
      for (const item of items) {
        await tx.orderItem.create({
          data: {
            ...item,
            price: item.price,
            orderId: insertedOrder.id,
          },
        })
      }
      // Clear cart
      await tx.cart.update({
        where: { id: cart.id },
        data: {
          items: [],
          totalPrice: 0,
          taxPrice: 0,
          shippingPrice: 0,
          itemsPrice: 0,
        },
      })

      return insertedOrder.id
    }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable })

    if (!insertedOrderId) throw new Error("Objednávku se nepodařilo vytvořit.")

    const newOrder = await prisma.order.findFirst({
      where: { id: insertedOrderId },
      include: {
        orderitems: true,
        user: { select: { name: true, email: true } },
      },
    })

    if (newOrder) {
      try {
        console.log("[email] Posílám potvrzení objednávky na:", newOrder.user?.email)
        await sendOrderReceived({
          order: {
            ...newOrder,
            shippingAddress: newOrder.shippingAddress as ShippingAddress,
            paymentResult: newOrder.paymentResult as PaymentResult,
          },
        })
        console.log("[email] Potvrzení odesláno.")
      } catch (emailError) {
        console.error("[email] Chyba při odesílání potvrzení:", emailError)
      }
    }

    const tokenSuffix = isGuest ? `?token=${accessToken}` : ""
    let redirectLink = ""

    if (user.paymentMethod === "Stripe") {
      redirectLink = `/moje-objednavky/${insertedOrderId}${tokenSuffix}#payment-section`
    } else {
      redirectLink = `/moje-objednavky/${insertedOrderId}${tokenSuffix}`
    }

    return {
      success: true,
      message: "Objednávka byla úspěšně vytvořena.",
      redirectTo: redirectLink,
    }
  } catch (error) {
    if (isRedirectError(error)) throw error
    return { success: false, message: formatError(error) }
  }
}

// Get user's orders
export async function getMyOrders({
  limit = PAGE_SIZE,
  page,
}: {
  limit?: number
  page: number
}) {
  const session = await auth()
  if (!session) throw new Error("Uživatel neautorizován.")

  const data = await prisma.order.findMany({
    where: { userId: session?.user?.id },
    orderBy: { createdAt: "desc" },
    take: limit,
    skip: (page - 1) * limit,
  })

  const dataCount = await prisma.order.count({
    where: { userId: session?.user?.id },
  })

  return {
    data,
    totalPages: Math.ceil(dataCount / limit),
  }
}

type SalesDataType = {
  month: string
  totalSales: number
}[]

// Get sales data and order summary
export async function getOrderSummary() {
  await assertAdmin()

  // Get counts for each resource
  const ordersCount = await prisma.order.count()
  const productsCount = await prisma.product.count()
  const usersCount = await prisma.user.count()

  // Calculate the total sales
  const totalSales = await prisma.order.aggregate({
    _sum: { totalPrice: true },
  })

  // Get monthly sales
  const salesDataRaw = await prisma.$queryRaw<
    Array<{ month: string; totalSales: Prisma.Decimal }>
  >`SELECT to_char("createdAt", 'MM/YY') as "month", sum("totalPrice") as "totalSales" FROM "Order" GROUP BY to_char("createdAt", 'MM/YY') ORDER BY min("createdAt")`

  const salesData: SalesDataType = salesDataRaw.map((entry) => ({
    month: entry.month,
    totalSales: Number(entry.totalSales),
  }))

  // Get latest sales
  const latestSales = await prisma.order.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      user: { select: { name: true } },
    },
    take: 6,
  })

  return {
    ordersCount,
    productsCount,
    usersCount,
    totalSales,
    latestSales,
    salesData,
  }
}

// Get all orders
export async function getAllOrders({
  limit = PAGE_SIZE,
  page,
  query,
}: {
  limit?: number
  page: number
  query: string
}) {
  await assertAdmin()

  const queryFilter: Prisma.OrderWhereInput =
    query && query !== "all"
      ? {
          user: {
            name: {
              contains: query,
              mode: "insensitive",
            } as Prisma.StringFilter,
          },
        }
      : {}

  const data = await prisma.order.findMany({
    where: {
      ...queryFilter,
    },
    orderBy: { createdAt: "desc" },
    take: limit,
    skip: (page - 1) * limit,
    include: { user: { select: { name: true } } },
  })

  // Count musí respektovat stejný filtr jako findMany, jinak paginace lže
  // při aktivním vyhledávání (totalPages počítané ze všech objednávek).
  const dataCount = await prisma.order.count({
    where: { ...queryFilter },
  })

  return {
    data,
    totalPages: Math.ceil(dataCount / limit),
  }
}

// Delete an order
export async function deleteOrder(id: string) {
  try {
    await assertAdmin()

    await prisma.order.delete({ where: { id } })

    revalidatePath("/admin/objednavky")

    return {
      success: true,
      message: "Objednávka byla úspěšně smazána.",
    }
  } catch (error) {
    return { success: false, message: formatError(error) }
  }
}

// Update COD order to paid
export async function updateOrderToPaidCOD(orderId: string) {
  try {
    await assertAdmin()

    await updateOrderToPaid({ orderId })

    // Sklad se změnil → zahodit cache produktů
    revalidateTag("products")

    revalidatePath(`/moje-objednavky/${orderId}`)

    return { success: true, message: "Objednávka byla označena jako zaplacená" }
  } catch (error) {
    return { success: false, message: formatError(error) }
  }
}

// Update COD order to delivered
export async function deliverOrder(orderId: string) {
  try {
    await assertAdmin()

    const order = await prisma.order.findFirst({
      where: { id: orderId },
    })

    if (!order) throw new Error("Objednávka nenalezena")
    if (!order.isPaid && order.paymentMethod !== "Hotovost")
      throw new Error("Objednávka není zaplacena")

    await prisma.order.update({
      where: { id: orderId },
      data: {
        isDelivered: true,
        deliveredAt: new Date(),
      },
    })

    const updatedOrder = await prisma.order.findFirst({
      where: { id: orderId },
      include: {
        orderitems: true,
        user: { select: { name: true, email: true } },
      },
    })

    if (updatedOrder) {
      try {
        await sendPurchaseReceipt({
          order: {
            ...updatedOrder,
            shippingAddress: updatedOrder.shippingAddress as ShippingAddress,
            paymentResult: updatedOrder.paymentResult as PaymentResult,
          },
        })
      } catch (emailError) {
        console.error("[email] Chyba při odesílání e-mailu:", emailError)
      }
    }

    revalidatePath(`/moje-objednavky/${orderId}`)

    return {
      success: true,
      message: "Objednávka byla označena jako doručená",
    }
  } catch (error) {
    return { success: false, message: formatError(error) }
  }
}

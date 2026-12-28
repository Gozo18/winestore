// Bez "use server": tyhle funkce nesmí jít zavolat z prohlížeče. Oprávnění
// ověřuje ten, kdo je volá (stránka, webhook, admin akce).
import { prisma } from "@/db/prisma"
import { sendPaymentReceipt } from "@/email"
import { PaymentResult, ShippingAddress } from "@/types"
import { convertToPlainObject } from "./utils"

// Get order by id
export async function getOrderById(orderId: string) {
  const data = await prisma.order.findFirst({
    where: {
      id: orderId,
    },
    include: {
      orderitems: true,
      user: { select: { name: true, email: true } },
    },
  })

  return convertToPlainObject(data)
}

// Update order to paid
// Cache produktů tu nezahazujeme: revalidateTag nejde volat během vykreslování
// stránky. Dělá to volající, který je akce nebo route handler.
export async function updateOrderToPaid({
  orderId,
  paymentResult,
}: {
  orderId: string
  paymentResult?: PaymentResult
}) {
  // Get order from database
  const order = await prisma.order.findFirst({
    where: {
      id: orderId,
    },
    include: {
      orderitems: true,
    },
  })

  if (!order) throw new Error("Objednávka nenalezena.")

  if (order.isPaid) throw new Error("Obednávka již byla zaplacena.")

  // Transaction to update order and account for product stock
  await prisma.$transaction(async (tx) => {
    // Webhook a děkovací stránka běží často současně. Zaplacení si proto smí
    // "zabrat" jen jeden z nich, jinak by se sklad odečetl dvakrát.
    const { count } = await tx.order.updateMany({
      where: { id: orderId, isPaid: false },
      data: { isPaid: true, paidAt: new Date(), paymentResult },
    })
    if (count === 0) throw new Error("Objednávka již byla zaplacena.")

    // Iterate over products and update stock
    for (const item of order.orderitems) {
      await tx.product.update({
        where: { id: item.productId },
        data: { stock: { increment: -item.qty } },
      })
    }
  })

  // Get updated order after transaction
  const updatedOrder = await prisma.order.findFirst({
    where: { id: orderId },
    include: {
      orderitems: true,
      user: { select: { name: true, email: true } },
    },
  })

  if (!updatedOrder) throw new Error("Objednávka nenalezena.")

  // Bez await by serverless funkce mohla skončit dřív, než e-mail odejde.
  // Chyba e-mailu ale nesmí shodit už zapsanou platbu.
  try {
    await sendPaymentReceipt({
      order: {
        ...updatedOrder,
        shippingAddress: updatedOrder.shippingAddress as ShippingAddress,
        paymentResult: updatedOrder.paymentResult as PaymentResult,
      },
    })
  } catch (error) {
    console.error("[email] Chyba při odesílání potvrzení platby:", error)
  }
}

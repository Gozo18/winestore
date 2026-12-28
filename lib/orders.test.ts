import { updateOrderToPaid } from "./orders"
import { prisma } from "@/db/prisma"
import { sendPaymentReceipt } from "@/email"

jest.mock("query-string", () => ({}))
jest.mock("@/email", () => ({ sendPaymentReceipt: jest.fn() }))
jest.mock("@/db/prisma", () => {
  const tx = {
    order: { updateMany: jest.fn() },
    product: { update: jest.fn() },
  }
  return {
    prisma: {
      tx,
      order: { findFirst: jest.fn() },
      $transaction: jest.fn((fn) => fn(tx)),
    },
  }
})

const db = prisma as unknown as {
  order: { findFirst: jest.Mock }
  tx: { order: { updateMany: jest.Mock }; product: { update: jest.Mock } }
}
const send = sendPaymentReceipt as jest.Mock

beforeEach(() => {
  db.order.findFirst.mockResolvedValue({
    id: "o1",
    isPaid: false,
    orderitems: [{ productId: "p1", qty: 2 }],
  })
})

describe("updateOrderToPaid", () => {
  it("odečte sklad a pošle potvrzení", async () => {
    db.tx.order.updateMany.mockResolvedValue({ count: 1 })
    await updateOrderToPaid({ orderId: "o1" })
    expect(db.tx.product.update).toHaveBeenCalledTimes(1)
    expect(send).toHaveBeenCalledTimes(1)
  })

  it("souběžné druhé zaplacení sklad ani e-mail nezopakuje", async () => {
    db.tx.order.updateMany.mockResolvedValue({ count: 0 })
    await expect(updateOrderToPaid({ orderId: "o1" })).rejects.toThrow()
    expect(db.tx.product.update).not.toHaveBeenCalled()
    expect(send).not.toHaveBeenCalled()
  })

  it("chyba e-mailu neshodí zapsanou platbu", async () => {
    db.tx.order.updateMany.mockResolvedValue({ count: 1 })
    send.mockRejectedValueOnce(new Error("Resend"))
    jest.spyOn(console, "error").mockImplementationOnce(() => {})
    await expect(updateOrderToPaid({ orderId: "o1" })).resolves.toBeUndefined()
  })
})

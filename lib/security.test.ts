import { addItemToCart } from "./actions/cart.actions"
import { deleteOrder, updateOrderToPaidCOD } from "./actions/order.actions"
import { createGuestUser, deleteUser, signUpUser, updateUser } from "./actions/user.actions"
import { deleteProduct } from "./actions/product.actions"
import { repriceCartItems } from "./cart-items"
import { prisma } from "@/db/prisma"
import { auth } from "@/auth"

jest.mock("@/auth", () => ({ auth: jest.fn(), signIn: jest.fn(), signOut: jest.fn() }))
jest.mock("@/email", () => ({ sendWelcomeEmail: jest.fn() }))
jest.mock("query-string", () => ({}))
jest.mock("bcrypt-ts-edge", () => ({ hashSync: jest.fn(), compare: jest.fn() }))
jest.mock("@/db/prisma", () => {
  const model = () => ({
    findFirst: jest.fn(), findMany: jest.fn(), create: jest.fn(),
    update: jest.fn(), delete: jest.fn(), count: jest.fn(),
  })
  return {
    prisma: {
      product: model(), cart: model(), order: model(), user: model(),
      $transaction: jest.fn((ops) => Promise.all(ops)),
    },
  }
})
const jar = new Map<string, string>()
jest.mock("next/headers", () => ({
  cookies: async () => ({
    get: (k: string) => (jar.has(k) ? { value: jar.get(k) } : undefined),
    set: (k: string, v: string) => jar.set(k, v),
  }),
}))
jest.mock("next/cache", () => ({
  revalidatePath: jest.fn(), revalidateTag: jest.fn(),
  unstable_cache: (fn: unknown) => fn,
}))

const db = prisma as unknown as Record<string, Record<string, jest.Mock>>
const session = auth as unknown as jest.Mock

const wine = {
  id: "p1", name: "Pálava", slug: "palava", images: ["a.jpg"],
  price: "255", stock: 10,
}

beforeEach(() => jar.clear())

describe("cena v košíku", () => {
  it("ignoruje cenu, název a množství z prohlížeče", async () => {
    db.product.findFirst.mockResolvedValue(wine)
    const res = await addItemToCart({
      productId: "p1", name: "podvrh", slug: "x", image: "x", price: "1.00", qty: 500,
    })
    expect(res.success).toBe(true)
    expect(db.cart.create.mock.calls[0][0].data).toMatchObject({
      items: [{ name: "Pálava", price: "255", qty: 1 }],
      itemsPrice: "255.00",
    })
  })

  it("přecení dříve uloženou podvrženou cenu", () => {
    const { items, changed } = repriceCartItems(
      [{ productId: "p1", name: "a", slug: "a", image: "a", price: "1", qty: 2 }],
      [wine],
    )
    expect(changed).toBe(true)
    expect(items[0]).toMatchObject({ price: "255", qty: 2 })
  })
})

describe.each([["nepřihlášený", null], ["zákazník", { user: { id: "u1", role: "user" } }]])(
  "admin akce – %s",
  (_, value) => {
    it("jsou všechny odmítnuté", async () => {
      session.mockResolvedValue(value)
      const results = await Promise.all([
        deleteOrder("1"),
        updateOrderToPaidCOD("1"),
        deleteUser("1"),
        updateUser({ id: "1", name: "abc", email: "a@b.cz", role: "admin" }),
        deleteProduct("1"),
      ])
      expect(results.map((r) => r.success)).toEqual([false, false, false, false, false])
      expect(db.order.delete).not.toHaveBeenCalled()
      expect(db.order.findFirst).not.toHaveBeenCalled()
      expect(db.user.delete).not.toHaveBeenCalled()
      expect(db.user.update).not.toHaveBeenCalled()
      expect(db.product.delete).not.toHaveBeenCalled()
    })
  },
)

describe("účet hosta", () => {
  const old = { id: "old", email: "a@b.cz", role: "guest", password: null }

  beforeEach(() => {
    session.mockResolvedValue(null)
    db.user.findFirst.mockResolvedValue(old)
    db.user.create.mockResolvedValue({ id: "new" })
  })

  it("cizí prohlížeč nedostane starý záznam", async () => {
    const res = await createGuestUser({ email: "A@b.cz", name: "Kdo" })
    expect(res.userId).toBe("new")
    expect(jar.get("guestUserId")).toBe("new")
    expect(db.user.update.mock.calls[0][0]).toMatchObject({
      where: { id: "old" },
      data: { email: "byvaly-host+old@guest.invalid" },
    })
  })

  it("stejný prohlížeč pokračuje se svým záznamem", async () => {
    jar.set("guestUserId", "old")
    const res = await createGuestUser({ email: "a@b.cz", name: "Kdo" })
    expect(res.userId).toBe("old")
    expect(db.user.create).not.toHaveBeenCalled()
  })

  it("host s nastaveným heslem se musí přihlásit", async () => {
    db.user.findFirst.mockResolvedValue({ ...old, password: "hash" })
    const res = await createGuestUser({ email: "a@b.cz", name: "Kdo" })
    expect(res.success).toBe(false)
  })
})

describe("registrace po nákupu bez účtu", () => {
  const guest = { id: "old", email: "a@b.cz", role: "guest", password: null }
  const form = () => {
    const f = new FormData()
    f.set("name", "Jana")
    f.set("email", "a@b.cz")
    f.set("password", "tajneheslo")
    f.set("confirmPassword", "tajneheslo")
    return f
  }

  beforeEach(() => db.user.findFirst.mockResolvedValue(guest))

  it("cizí prohlížeč si účet hosta nepřivlastní", async () => {
    const res = await signUpUser(null, form())
    expect(res.success).toBe(false)
    expect(db.user.update).not.toHaveBeenCalled()
    expect(db.user.create).not.toHaveBeenCalled()
  })

  it("stejný prohlížeč povýší hosta na účet", async () => {
    jar.set("guestUserId", "old")
    const res = await signUpUser(null, form())
    expect(res.success).toBe(true)
    expect(db.user.update.mock.calls[0][0].data).toMatchObject({ role: "user" })
  })
})

describe("mazání uživatele", () => {
  it("uživatele s objednávkami nesmaže", async () => {
    session.mockResolvedValue({ user: { id: "a", role: "admin" } })
    db.order.count.mockResolvedValue(1)
    expect((await deleteUser("u1")).success).toBe(false)
    expect(db.user.delete).not.toHaveBeenCalled()
  })
})

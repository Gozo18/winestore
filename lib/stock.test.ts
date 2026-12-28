import { findShortage } from "./stock"

const items = [{ productId: "p1", name: "Pálava", qty: 3 }]

describe("findShortage", () => {
  it("dost na skladě", () => {
    expect(findShortage(items, [{ id: "p1", stock: 3 }], [])).toBeNull()
  })

  it("odečte láhve z nezaplacených objednávek", () => {
    expect(
      findShortage(items, [{ id: "p1", stock: 4 }], [{ productId: "p1", qty: 2 }]),
    ).toEqual({ name: "Pálava", available: 2 })
  })
})

import { bottlesLabel, getCartonState, keepBottleOrder } from "./carton"

const item = (qty: number, image = "a.jpg") => ({ qty, image })

describe("getCartonState", () => {
  it("prázdný košík = prázdný karton", () => {
    const s = getCartonState([])
    expect(s).toMatchObject({ total: 0, full: 0, current: 0, remaining: 6 })
    expect(s.slots.every((x) => x === null)).toBe(true)
  })

  it("částečně naplněný karton", () => {
    const s = getCartonState([item(2, "a"), item(2, "b")])
    expect(s.current).toBe(4)
    expect(s.remaining).toBe(2)
    expect(s.slots).toEqual(["a", "a", "b", "b", null, null])
  })

  it("šest lahví bez packedFull = zabalený karton a nový prázdný", () => {
    const s = getCartonState([item(6)])
    expect(s).toMatchObject({ full: 1, current: 0, cartonNo: 2, held: false })
  })

  it("šest lahví s packedFull=0 drží karton otevřený (held)", () => {
    const s = getCartonState([item(6)], 0)
    expect(s).toMatchObject({ full: 0, current: 6, remaining: 0, held: true })
    expect(s.slots.every((x) => x === "a.jpg")).toBe(true)
  })

  it("po zabalení (packedFull=1) se přepne na nový karton", () => {
    const s = getCartonState([item(6)], 1)
    expect(s).toMatchObject({ full: 1, current: 0, held: false })
  })

  it("více kartonů a zbytek", () => {
    const s = getCartonState([item(8, "x"), item(5, "y")], 2)
    expect(s).toMatchObject({ total: 13, full: 2, current: 1 })
    expect(s.slots[0]).toBe("y")
  })

  it("zastaralé packedFull neudrží karton (rozdíl > 1)", () => {
    expect(getCartonState([item(12)], 0).held).toBe(false)
  })
})

describe("bottlesLabel", () => {
  it("skloňuje", () => {
    expect(bottlesLabel(1)).toBe("1 láhev")
    expect(bottlesLabel(3)).toBe("3 lahve")
    expect(bottlesLabel(5)).toBe("5 lahví")
  })
})

describe("keepBottleOrder", () => {
  it("opakovaný produkt přidá na konec, neseskupuje ho", () => {
    expect(keepBottleOrder(["a", "b"], ["a", "a", "b"])).toEqual(["a", "b", "a"])
  })

  it("odebraná lahev vypadne, ostatní zůstanou na místě", () => {
    expect(keepBottleOrder(["a", "b", "a"], ["a", "b"])).toEqual(["a", "b"])
  })

  it("beze změny vrací stejné pole", () => {
    const prev = ["b", "a"]
    expect(keepBottleOrder(prev, ["a", "b"])).toBe(prev)
  })
})

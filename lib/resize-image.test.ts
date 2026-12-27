import { fitWidth } from "./resize-image"

describe("fitWidth", () => {
  it("zmenší široký obrázek se zachováním poměru stran", () => {
    expect(fitWidth(3256, 1312, 1920)).toEqual({ width: 1920, height: 774 })
    expect(fitWidth(1536, 2730, 800)).toEqual({ width: 800, height: 1422 })
  })

  it("menší obrázek nezvětšuje", () => {
    expect(fitWidth(500, 888, 800)).toEqual({ width: 500, height: 888 })
  })
})

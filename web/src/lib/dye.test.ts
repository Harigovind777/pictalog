import { describe, expect, it } from 'vitest'
import { DYES, dyeFor } from './dye'

describe('dyeFor', () => {
  it('gives a catalog the same colour every time', () => {
    expect(dyeFor(7)).toBe(dyeFor(7))
  })

  it('gives neighbouring catalogs different colours', () => {
    const dyes = [1, 2, 3, 4, 5, 6, 7, 8].map((id) => dyeFor(id))
    expect(new Set(dyes).size).toBe(DYES.length)
  })

  it('uses the owner chosen colour when provided, and falls back when null', () => {
    const fallback = dyeFor(1)
    const other = DYES.find((d) => d !== fallback)!
    expect(dyeFor(1, other)).toBe(other)
    expect(dyeFor(1, null)).toBe(fallback)
  })
})

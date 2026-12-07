import { describe, expect, it } from 'vitest'
import { DYES, dyeFor } from './dye'

describe('dyeFor', () => {
  it('gives a catalog the same colour every time', () => {
    expect(dyeFor(7)).toBe(dyeFor(7))
  })

  it('gives neighbouring catalogs different colours', () => {
    const dyes = [1, 2, 3, 4, 5, 6, 7, 8].map(dyeFor)
    expect(new Set(dyes).size).toBe(DYES.length)
  })
})

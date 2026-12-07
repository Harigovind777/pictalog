import { createContext } from 'react'

/** India's natural dye colours (defined in index.css). Each catalog is dyed one: its cover, its masthead, its buttons. */
export const DYES = ['indigo', 'rani', 'turmeric', 'peacock', 'madder', 'henna', 'marigold', 'catechu'] as const
export type Dye = (typeof DYES)[number]

/** A catalog keeps its colour on the owner's screens and its shared page alike. */
export function dyeFor(catalogId: number): Dye {
  return DYES[Math.abs(catalogId) % DYES.length]
}

/** The dye of the catalog on screen, for parts drawn outside its page (the product sheet opens over everything). */
export const DyeContext = createContext<Dye | undefined>(undefined)

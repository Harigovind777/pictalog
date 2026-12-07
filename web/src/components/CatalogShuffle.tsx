import { useEffect, useState } from 'react'
import type { Dye } from '@/lib/dye'
import { cn } from '@/lib/utils'
import speaker from '@/assets/showcase/m-bluetooth-speaker-mini-teal.webp'
import bottle from '@/assets/showcase/m-bouteille-isotherme-noir-mat.webp'
import cinnamon from '@/assets/showcase/m-cinnamon-sticks.webp'
import navy from '@/assets/showcase/m-classic-crew-neck-t-shirt-navy.webp'
import red from '@/assets/showcase/m-classic-crew-neck-t-shirt-red.webp'
import hoodie from '@/assets/showcase/m-hooded-sweatshirt-heather-grey.webp'
import mug from '@/assets/showcase/m-mug-en-c-ramique-blanc.webp'
import chair from '@/assets/showcase/m-nilambur-teak-dining-chair.webp'
import table from '@/assets/showcase/m-nilambur-teak-dining-table.webp'
import board from '@/assets/showcase/m-planche-d-couper-naturel.webp'
import coffeeTable from '@/assets/showcase/m-round-brass-top-coffee-table.webp'
import watch from '@/assets/showcase/m-smart-watch-2-midnight-black.webp'
import teapot from '@/assets/showcase/m-th-i-re-bleu.webp'
import sofa from '@/assets/showcase/m-three-seater-sofa-mustard-yellow.webp'
import turmeric from '@/assets/showcase/m-turmeric-powder.webp'
import earbuds from '@/assets/showcase/m-wireless-earbuds-pro-white.webp'
import pepper from '@/assets/showcase/m-black-pepper-tellicherry.webp'

/**
 * Sample catalogs made of real Pictalog photos: one dye colour, three products of one kind, a name and a line saying
 * what's in it. The names are made up and kept unlike any shop's own catalog names.
 */
const CATALOGS: { dye: Dye; name: string; about: string; photos: [string, string, string] }[] = [
  { dye: 'rani', name: 'Cotton Tees', about: 'Crew necks and hoodies', photos: [red, navy, hoodie] },
  { dye: 'turmeric', name: 'Masala Box', about: 'Turmeric, pepper, cinnamon', photos: [turmeric, pepper, cinnamon] },
  { dye: 'indigo', name: 'Cookware', about: 'Teapot, mug, chopping board', photos: [teapot, mug, board] },
  { dye: 'henna', name: 'Dining Sets', about: 'Chairs, tables, sofas', photos: [chair, table, sofa] },
  { dye: 'peacock', name: 'Audio & Watches', about: 'Speakers, watches, earbuds', photos: [speaker, watch, earbuds] },
  { dye: 'marigold', name: 'Living Room', about: 'Sofas, tables, chairs', photos: [sofa, coffeeTable, chair] },
  { dye: 'madder', name: 'Everyday Wear', about: 'Tees and hoodies', photos: [navy, red, hoodie] },
  { dye: 'catechu', name: 'Tea Time', about: 'Teapots, mugs, flasks', photos: [bottle, mug, teapot] },
]

const SIZE = 4

type Tile = { turns: number; front: number; back: number }

/** Neighbours start on different catalogs: each step along a row moves one catalog on, each step down a row three. */
const START: Tile[] = Array.from({ length: SIZE * SIZE }, (_, i) => {
  const row = Math.floor(i / SIZE)
  const col = i % SIZE
  return { turns: 0, front: (row * 3 + col) % CATALOGS.length, back: 0 }
})

/** The catalog a tile is showing: its front after an even number of flips, its back after an odd one. */
const showing = (t: Tile) => (t.turns % 2 === 0 ? t.front : t.back)

function neighbours(i: number): number[] {
  const row = Math.floor(i / SIZE)
  const col = i % SIZE
  return [
    row > 0 ? i - SIZE : -1,
    row < SIZE - 1 ? i + SIZE : -1,
    col > 0 ? i - 1 : -1,
    col < SIZE - 1 ? i + 1 : -1,
  ].filter((n) => n >= 0)
}

/** Flips one tile to a catalog that neither it nor its neighbours are showing; the new one goes on its hidden side. */
function flip(tiles: Tile[], i: number): Tile[] {
  const taken = new Set([showing(tiles[i]), ...neighbours(i).map((n) => showing(tiles[n]))])
  const free = CATALOGS.map((_, c) => c).filter((c) => !taken.has(c))
  const next = free[Math.floor(Math.random() * free.length)]
  const t = tiles[i]
  const flipped = t.turns % 2 === 0 ? { ...t, back: next } : { ...t, front: next }
  return tiles.map((tile, k) => (k === i ? { ...flipped, turns: t.turns + 1 } : tile))
}

/**
 * Behind the pages: a 4 x 4 wall of sample catalogs, filling the screen, that keeps shuffling. One square flips over like a card to show
 * another catalog (shirts become spices), and now and then a whole row or column flips square by square, like a turn of
 * a Rubik's cube. Rows flip sideways and columns flip over the top. Decoration only; still with "reduce motion".
 */
export function CatalogShuffle({ className }: { className?: string }) {
  const [tiles, setTiles] = useState(START)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const timers = new Set<number>()
    const later = (ms: number, run: () => void) => {
      const id = window.setTimeout(() => {
        timers.delete(id)
        run()
      }, ms)
      timers.add(id)
    }
    let beat = 0
    const tick = () => {
      beat += 1
      if (beat % 4 === 0) {
        // A row or a column, one square after another.
        const line = Math.floor(Math.random() * SIZE)
        const byRow = Math.random() < 0.5
        for (let k = 0; k < SIZE; k++) {
          const i = byRow ? line * SIZE + k : k * SIZE + line
          later(k * 110, () => setTiles((ts) => flip(ts, i)))
        }
      } else {
        later(0, () => setTiles((ts) => flip(ts, Math.floor(Math.random() * ts.length))))
      }
      later(1100, tick)
    }
    later(900, tick)
    return () => timers.forEach(clearTimeout)
  }, [])

  return (
    <div className={cn('catalog-shuffle pointer-events-none fixed inset-0 -z-10 overflow-hidden select-none', className)} aria-hidden>
      {/* Four by four, filling the screen edge to edge whatever its shape. */}
      <div className="catalog-shuffle-wall absolute inset-0 grid grid-cols-4 grid-rows-4">
        {tiles.map((t, i) => {
          // Squares in even rows flip sideways, the others over the top, so a row turn and a column turn look different.
          const axis = Math.floor(i / SIZE) % 2 === 0 ? 'Y' : 'X'
          return (
            <div key={i} className="catalog-shuffle-tile">
              <div className="catalog-shuffle-card" style={{ transform: `rotate${axis}(${t.turns * 180}deg)` }}>
                <Side catalog={t.front} />
                <Side catalog={t.back} style={{ transform: `rotate${axis}(180deg)` }} />
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

/**
 * One side of a square: a catalog's dye, its name and what's in it, and three of its products: one large photo with
 * two small ones beside it, as big as the square's shape allows (index.css).
 */
function Side({ catalog, style }: { catalog: number; style?: React.CSSProperties }) {
  const c = CATALOGS[catalog]
  return (
    <div data-dye={c.dye} className="catalog-shuffle-side bg-dye text-on-dye" style={style}>
      <div className="catalog-shuffle-words">
        <p className="font-masthead">{c.name}</p>
        <p>{c.about}</p>
      </div>
      <div className="catalog-shuffle-photos">
        {c.photos.map((src, k) => (
          <span key={k} className="overflow-hidden bg-studio">
            <img src={src} alt="" decoding="async" className="size-full object-cover" />
          </span>
        ))}
      </div>
    </div>
  )
}

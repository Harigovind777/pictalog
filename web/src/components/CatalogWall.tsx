import { useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { Link } from 'react-router'
import { assetUrl } from '@/lib/api'
import { dyeFor } from '@/lib/dye'
import { shelfMemory } from '@/lib/page-transitions'
import { catalogQuery } from '@/lib/queries'
import type { CatalogSummary } from '@/lib/types'
import { CatalogCover } from './CatalogCover'

const dateFormat = new Intl.DateTimeFormat(undefined, { day: 'numeric', month: 'short', year: 'numeric' })

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`

/** The owner's catalogs as a wall of dyed covers. Opening one grows its cover into the catalog's masthead. */
export function CatalogWall({ catalogs }: { catalogs: CatalogSummary[] }) {
  const queryClient = useQueryClient()
  // Coming back from a catalog, its cover is the one that shrinks back into place.
  const [opening, setOpening] = useState(shelfMemory.catalogId)

  // Touching or pointing at a cover starts fetching its catalog, so it usually opens with no wait at all.
  const prefetch = (id: number) => void queryClient.prefetchQuery(catalogQuery(id))

  return (
    <section aria-label="Catalogs" className="mx-auto w-full max-w-7xl px-4 sm:px-6">
      <ul className="grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3 sm:gap-x-5 sm:gap-y-8 lg:grid-cols-4">
        {catalogs.map((c, i) => (
          <li key={c.id}>
            <Link
              to={`/catalogs/${c.id}`}
              viewTransition
              onClick={() => {
                shelfMemory.catalogId = c.id
                setOpening(c.id)
              }}
              onPointerEnter={() => prefetch(c.id)}
              onPointerDown={() => prefetch(c.id)}
              onFocus={() => prefetch(c.id)}
              className="group grid gap-2.5 rounded-[1.125rem] bg-white p-1.5 pb-3 shadow-[0_1px_2px_rgb(27_33_96/0.06)] outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4"
            >
              <CatalogCover
                dye={dyeFor(c.id, c.dye)}
                covers={c.covers.map((cover) => ({ ...cover, url: assetUrl(cover.url) ?? cover.url }))}
                emptyText={c.product_count === 0 ? 'Upload a product list to fill this catalog' : 'Photos are on their way'}
                title={c.name}
                morph={opening === c.id}
                eager={i < 8}
                className="aspect-[4/5] rounded-[0.875rem] transition-[filter] duration-200 group-hover:brightness-[1.06]"
              />
              <p className="px-1.5 text-sm leading-snug text-muted-foreground">
                {plural(c.product_count, 'product', 'products')}
                {c.variant_count > c.product_count && ` in ${plural(c.variant_count, 'size or colour', 'sizes and colours')}`}
                <span className="max-sm:hidden">, updated {dateFormat.format(new Date(c.updated_at + 'Z'))}</span>
              </p>
            </Link>
          </li>
        ))}

      </ul>
    </section>
  )
}

import { Search } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useCallback, useMemo, useState } from 'react'
import { categories, filterProducts } from '@/lib/catalog'
import type { Product } from '@/lib/types'
import { cn } from '@/lib/utils'
import { type ProductActions, ProductCard } from './ProductCard'
import { ProductDetail } from './ProductDetail'

type Props = ProductActions & {
  products: Product[]
  currency: string
}

/** A search hint drawn from this catalog, so it shows the kind of thing people can type. */
function searchHint(products: Product[]): string {
  const colour = products.flatMap((p) => p.variants).find((v) => v.colour)?.colour
  const code = products.flatMap((p) => p.variants).find((v) => v.sku)?.sku
  if (colour) return `Search names, codes or colours like ${colour.toLowerCase()}`
  if (code) return `Search names or codes like ${code}`
  return 'Search products'
}

/** Search, category filter and the product grid. Shared by the owner's catalog view and the public page. */
export function CatalogBrowser({ products, currency, ...actions }: Props) {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<string | null>(null)
  const [open, setOpen] = useState<{ id: number; index: number } | null>(null)
  const allCategories = useMemo(() => categories(products), [products])
  const shown = useMemo(() => filterProducts(products, query, category), [products, query, category])
  const hint = useMemo(() => searchHint(products), [products])
  const openProduct = open && products.find((p) => p.id === open.id)
  const close = useCallback(() => setOpen(null), [])

  return (
    <div className="grid gap-6">
      <div className="frost flex flex-col gap-3 rounded-[0.875rem] p-1.5 sm:flex-row sm:items-center sm:gap-5">
        <label className="relative block sm:w-96">
          <span className="sr-only">Search products</span>
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-[1.125rem] -translate-y-1/2 text-muted-foreground" aria-hidden />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={hint}
            className="h-11 w-full rounded-[0.625rem] border border-input bg-white pr-3 pl-10 text-[0.9375rem] outline-none placeholder:text-muted-foreground/80 focus-visible:border-dye focus-visible:ring-2 focus-visible:ring-dye/25"
          />
        </label>
        {allCategories.length > 1 && (
          <div className="no-scrollbar -mx-4 flex gap-1 overflow-x-auto px-4 py-1 sm:mx-0 sm:px-0" role="group" aria-label="Categories">
            {[null, ...allCategories].map((c) => (
              <button
                key={c ?? 'all'}
                type="button"
                aria-pressed={category === c}
                onClick={() => setCategory(c)}
                className={cn(
                  'relative h-9 shrink-0 rounded-full px-4 text-[0.9375rem] font-medium transition-colors outline-ring first-letter:uppercase focus-visible:outline-2',
                  category === c ? 'text-on-dye' : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                )}
              >
                {category === c && (
                  <motion.span
                    layoutId="category-pill"
                    transition={{ type: 'spring', bounce: 0.2, duration: 0.5 }}
                    className="absolute inset-0 rounded-full bg-dye"
                  />
                )}
                <span className="relative">{c ?? 'All'}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {shown.length === 0 ? (
        <p className="frost rounded-[1.25rem] py-16 text-center text-muted-foreground">No products match “{query}”. Try fewer words, or a code.</p>
      ) : (
        // Filtering slides the remaining products into their new places. Long catalogs skip that, and products far
        // down the page aren't drawn until they're near.
        <div className="relative grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3 sm:gap-x-5 sm:gap-y-9 lg:grid-cols-4">
          <AnimatePresence mode="popLayout" initial={false}>
            {shown.map((p) => (
              <motion.div
                key={p.id}
                layout={shown.length <= 80 ? 'position' : false}
                initial={{ opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.94 }}
                transition={{ type: 'spring', bounce: 0.12, duration: 0.5 }}
                className="[contain-intrinsic-size:auto_20rem] [content-visibility:auto]"
              >
                <ProductCard
                  product={p}
                  currency={currency}
                  onOpen={(index) => setOpen({ id: p.id, index })}
                  {...actions}
                />
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      <AnimatePresence>
        {openProduct && (
          <ProductDetail
            key={openProduct.id}
            product={openProduct}
            currency={currency}
            startIndex={open.index}
            onClose={close}
            {...actions}
          />
        )}
      </AnimatePresence>
    </div>
  )
}

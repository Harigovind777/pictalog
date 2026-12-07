import { CatalogCover } from '@/components/CatalogCover'
import { SHOWCASE } from '@/lib/showcase'
import { cn } from '@/lib/utils'

/** Four small covers made from real Pictalog photos and the price-list rows they came from. Decoration only. */
export function SampleCovers({ className }: { className?: string }) {
  return (
    <div className={cn('grid w-full max-w-md grid-cols-2 gap-3 sm:gap-4', className)} aria-hidden>
      {SHOWCASE.map((s, i) => (
        <div key={s.src} className={cn('grid gap-2 rounded-[1.125rem] bg-white p-1.5 pb-2.5 shadow-sm', i % 2 === 1 && 'translate-y-8')}>
          <CatalogCover
            dye={s.dye}
            covers={[{ url: s.src, generated: true }]}
            title={s.row[0]}
            eager
            className="aspect-[4/5] rounded-[0.875rem]"
          />
          <p className="truncate px-1.5 text-xs text-muted-foreground">{s.row.join(', ')}</p>
        </div>
      ))}
    </div>
  )
}

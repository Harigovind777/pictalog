import { cn } from '@/lib/utils'

/**
 * "Pictalog", set in Anek, condensed and heavy, with the i-dot drawn as a ring: a camera lens. The ring is rani pink;
 * on a rani-pink slab pass `plain` and it takes the text colour.
 */
export function Wordmark({ className, plain }: { className?: string; plain?: boolean }) {
  return (
    <span className={cn('inline-flex items-baseline text-xl font-extrabold tracking-[-0.02em] [font-stretch:87.5%]', className)}>
      P
      <span className="relative inline-block">
        ı
        <span
          className={cn(
            'absolute top-[0.14em] left-1/2 size-[0.3em] -translate-x-1/2 rounded-full border-[0.08em]',
            plain ? 'border-current' : 'border-brand',
          )}
          aria-hidden
        />
      </span>
      ctalog
    </span>
  )
}

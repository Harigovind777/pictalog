import { Check } from 'lucide-react'
import { DYE_LABELS, DYES, type Dye } from '@/lib/dye'
import { cn } from '@/lib/utils'

type Props = {
  /** The chosen dye, or null when using the catalog's automatic colour. */
  value: Dye | null
  /** Fallback dye shown as active when `value` is null (e.g. the catalog's id-based default). */
  fallback?: Dye
  onChange: (dye: Dye | null) => void
  id?: string
}

/** Swatch picker for India's eight natural catalog dyes. */
export function DyePicker({ value, fallback, onChange, id }: Props) {
  const active = value ?? fallback ?? null
  return (
    <div id={id} className="grid gap-2.5">
      <div role="radiogroup" aria-label="Catalog colour" className="grid grid-cols-8 gap-2">
        {DYES.map((dye) => {
          const selected = active === dye
          return (
            <button
              key={dye}
              type="button"
              role="radio"
              aria-checked={selected}
              aria-label={DYE_LABELS[dye]}
              title={DYE_LABELS[dye]}
              data-dye={dye}
              onClick={() => onChange(value === dye && !fallback ? null : dye)}
              className={cn(
                'grid aspect-square place-items-center rounded-full bg-dye text-on-dye transition-transform outline-none',
                'hover:scale-105 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
                selected && 'ring-2 ring-ink ring-offset-2',
              )}
            >
              {selected && <Check className="size-4 stroke-[2.75]" aria-hidden />}
            </button>
          )
        })}
      </div>
      <div className="flex items-center justify-between gap-2 text-sm text-muted-foreground">
        <span>
          {active ? (
            <>
              <span className="font-medium text-foreground">{DYE_LABELS[active]}</span>
              {value === null && ' (default)'}
            </>
          ) : (
            'Picked automatically if left blank'
          )}
        </span>
        {value !== null && (
          <button
            type="button"
            onClick={() => onChange(null)}
            className="text-xs font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
          >
            Use default
          </button>
        )}
      </div>
    </div>
  )
}

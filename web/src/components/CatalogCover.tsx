import type { ReactNode } from 'react'
import type { Dye } from '@/lib/dye'
import { textProps } from '@/lib/script'
import type { Cover } from '@/lib/types'
import { cn } from '@/lib/utils'

type Props = {
  covers: Cover[]
  dye: Dye
  className?: string
  emptyText?: string
  /** This cover grows into the catalog's masthead (or back into the wall of covers) when moving between them. */
  morph?: boolean
  /** Load the photos straight away: the cover is on screen from the start. */
  eager?: boolean
  /** The catalog's name, set large across the top. */
  title?: ReactNode
}

/** A catalog's cover: dyed in the catalog's colour, its name across the top and up to three of its products below. */
export function CatalogCover({ covers, dye, className, emptyText = 'No photos yet', morph, eager, title }: Props) {
  const shown = covers.slice(0, 3)
  return (
    <div
      data-dye={dye}
      className={cn('relative overflow-hidden bg-dye text-on-dye [container-type:inline-size]', className)}
      style={morph ? { viewTransitionName: 'catalog-cover' } : undefined}
    >
      {title && (
        // On the way into the catalog, the name flies up into the masthead's headline. It's only as wide as its
        // words, like the headline, so one becomes the other.
        <h2
          {...textProps(typeof title === 'string' ? title : null)}
          className="absolute top-[7%] left-[7%] line-clamp-3 max-w-[86%] font-masthead text-[14cqw] break-words"
          style={morph ? { viewTransitionName: 'catalog-title' } : undefined}
        >
          {title}
        </h2>
      )}
      {shown.length === 0 ? (
        <p className="absolute inset-x-[7%] bottom-[7%] text-sm font-medium opacity-80">{emptyText}</p>
      ) : (
        // One photo stands large in the corner; with two, they sit side by side; with three, the first is large and
        // the other two stack beside it, so every photo stays big enough to see on a phone.
        <div
          className={cn(
            'absolute right-[7%] bottom-[7%] grid gap-[3cqw]',
            shown.length === 1 && 'w-[56%] grid-cols-1',
            shown.length === 2 && 'left-[7%] grid-cols-2',
            shown.length === 3 && 'left-[7%] grid-cols-3 grid-rows-2',
          )}
        >
          {shown.map((cover, i) => (
            <span
              key={cover.url}
              className={cn(
                'aspect-square overflow-hidden rounded-[2cqw]',
                cover.generated ? 'bg-studio' : 'bg-white',
                shown.length === 3 && i === 0 && 'col-span-2 row-span-2',
              )}
            >
              <img
                src={cover.url}
                alt=""
                loading={eager ? 'eager' : 'lazy'}
                decoding="async"
                className={cn('size-full', cover.generated ? 'object-cover' : 'object-contain p-[6%]')}
              />
            </span>
          ))}
        </div>
      )}
    </div>
  )
}

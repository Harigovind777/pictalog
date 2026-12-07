import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { ImageGenerationLoader } from '@/components/ui/image-generation-loader'
import { assetUrl } from '@/lib/api'
import type { Variant } from '@/lib/types'
import { cn } from '@/lib/utils'

type Props = {
  variant: Variant
  alt: string
  helperOnline?: boolean
  readOnly?: boolean
  onGenerate?: () => void
  onUpload?: () => void
  /** The detail view shows the full-size photo; grids use the thumbnail. */
  full?: boolean
  className?: string
}

/** The square photo area of a product, in every state an image can be in. */
export function ImageSlot({ variant, alt, helperOnline, readOnly, onGenerate, onUpload, full, className }: Props) {
  const [broken, setBroken] = useState<string | null>(null)
  const src = assetUrl(full ? (variant.image_url ?? variant.thumb_url) : (variant.thumb_url ?? variant.image_url))
  const base = cn('relative aspect-square w-full overflow-hidden rounded-[0.625rem]', className)

  if (variant.image_status === 'ready' && src && broken !== src) {
    // AI photos are made on the studio grey and fill the tile exactly as made. A photo the owner uploaded or linked
    // keeps its own shape, centred on white.
    const generated = variant.image_source === 'generated'
    return (
      <div className={cn(base, generated ? 'bg-studio' : 'bg-white ring-1 ring-line ring-inset')}>
        <img
          src={src}
          alt={alt}
          loading="lazy"
          decoding="async"
          onError={() => setBroken(src)}
          className={cn('size-full', generated ? 'object-cover' : 'object-contain p-[5%]')}
        />
      </div>
    )
  }

  if (readOnly) {
    // Viewers of a shared catalog don't need to know why a photo is missing.
    return (
      <div className={cn(base, 'grid content-end bg-studio')}>
        <p className="p-4 text-sm text-ink/60">Photo coming soon</p>
      </div>
    )
  }

  if (variant.image_status === 'queued' || variant.image_status === 'generating') {
    // Only animate while the photo is being made; a photo waiting its turn is a quiet grey tile.
    const waiting = helperOnline === false
    const making = variant.image_status === 'generating'
    return (
      <div className={cn(base, 'grid place-items-end bg-studio')} role="status">
        {making && !waiting && (
          <ImageGenerationLoader
            colors={['color-mix(in srgb, var(--dye) 30%, white)', 'var(--dye)']}
            effect="shimmer"
            duration={3200}
            overlayOpacity={0.12}
            bandHeight={56}
          />
        )}
        <p className="relative flex w-full items-center gap-2 p-4 text-sm font-medium text-ink/75">
          {making && <span className="pulse-dot size-2 rounded-full bg-haldi ring-2 ring-white" aria-hidden />}
          {making ? 'Making this photo…' : waiting ? 'Waiting for your Mac' : 'Next in line'}
        </p>
      </div>
    )
  }

  const message =
    variant.image_status === 'not_enough_detail'
      ? 'We can’t picture this yet'
      : variant.image_status === 'failed'
        ? "This photo didn't come out"
        : broken
          ? "The image link doesn't work"
          : 'No photo yet'
  return (
    <div className={cn(base, 'grey-card grid content-end')}>
      <div className="grid gap-2 p-4 sm:p-5">
        <p className="text-sm font-semibold">{message}</p>
        {variant.image_status === 'not_enough_detail' && !readOnly && (
          <p className="text-xs leading-relaxed text-muted-foreground">Add a name or description so we know what to photograph.</p>
        )}
        {!readOnly && (
          <div className="flex flex-wrap gap-1.5 pt-1">
            {onGenerate && (
              <Button size="sm" variant="outline" onClick={onGenerate}>
                {variant.image_status === 'failed' ? 'Try again' : variant.image_status === 'not_enough_detail' ? 'Try anyway' : 'Make a photo'}
              </Button>
            )}
            {onUpload && (
              <Button size="sm" variant="ghost" onClick={onUpload}>
                Upload photo
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

import { useQuery } from '@tanstack/react-query'
import { Download } from 'lucide-react'
import { Link, useParams } from 'react-router'
import { CatalogBrowser } from '@/components/CatalogBrowser'
import { CatalogShuffle } from '@/components/CatalogShuffle'
import { Wordmark } from '@/components/Wordmark'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { assetUrl, getPublic, publicPdfUrl } from '@/lib/api'
import { coversOf } from '@/lib/catalog'
import { DyeContext, dyeFor } from '@/lib/dye'
import { textProps } from '@/lib/script'

export function PublicCatalog() {
  const token = useParams().token ?? ''
  const { data: catalog, error } = useQuery({ queryKey: ['public', token], queryFn: () => getPublic(token), retry: false })

  if (error) {
    return (
      <main className="mx-auto grid min-h-svh max-w-md content-center px-4 text-center">
        <div className="frost grid gap-3 rounded-[1.25rem] p-8">
          <h1 className="font-display text-5xl">This catalog isn't available</h1>
          <p className="text-muted-foreground">It isn't shared, or the link has been turned off. Ask whoever sent it for a new link.</p>
        </div>
      </main>
    )
  }

  const logo = assetUrl(catalog?.logo_url)
  const covers = coversOf(catalog?.products ?? []).map((c) => ({ ...c, url: assetUrl(c.url) ?? c.url }))
  const dye = catalog ? dyeFor(catalog.id, catalog.dye) : undefined
  return (
    <div className="min-h-svh">
      <CatalogShuffle />
      <main className="grid gap-8 pb-12 sm:gap-10 sm:pb-16">
        {catalog ? (
          <header data-dye={dye} className="bg-dye pt-safe text-on-dye">
            <div className="mx-auto grid max-w-7xl gap-x-12 gap-y-6 px-4 pt-6 pb-8 sm:px-6 sm:pt-8 sm:pb-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)] lg:items-end">
              <p className="flex items-center gap-3 text-[1.0625rem] font-semibold lg:col-span-2">
                {logo && <img src={logo} alt="" className="size-10 rounded-full bg-white object-contain p-1" />}
                {catalog.company_name}
              </p>
              <div className="grid content-end gap-6">
                <div className="grid gap-3">
                  <h1 {...textProps(catalog.name)} className="font-masthead text-[3.75rem] break-words sm:text-[6rem] lg:text-[7.5rem]">
                    {catalog.name}
                  </h1>
                  <p className="text-[1.0625rem] text-on-dye/90">
                    {catalog.products.length} {catalog.products.length === 1 ? 'product' : 'products'}
                  </p>
                </div>
                <Button variant="dye" asChild className="w-fit">
                  <a href={publicPdfUrl(token)} download>
                    <Download />
                    Download PDF
                  </a>
                </Button>
              </div>
              {covers.length > 0 && (
                <div className="grid grid-cols-3 gap-2 max-lg:max-w-md sm:gap-3" aria-hidden>
                  {covers.slice(0, 3).map((c) => (
                    <span key={c.url} className={c.generated ? 'aspect-square overflow-hidden rounded-[0.5rem] bg-studio' : 'aspect-square overflow-hidden rounded-[0.5rem] bg-white'}>
                      <img src={c.url} alt="" decoding="async" className={c.generated ? 'size-full object-cover' : 'size-full object-contain p-[6%]'} />
                    </span>
                  ))}
                </div>
              )}
            </div>
          </header>
        ) : (
          <Skeleton className="h-72 rounded-none sm:h-80" />
        )}
        {catalog && (
          <div data-dye={dye} className="mx-auto w-full max-w-7xl px-4 sm:px-6">
            <DyeContext value={dye}>
              <CatalogBrowser products={catalog.products} currency={catalog.currency} readOnly />
            </DyeContext>
          </div>
        )}
      </main>
      {/* Every shared catalog invites its viewers to make their own. */}
      <footer className="mx-auto max-w-7xl px-4 pb-safe sm:px-6">
        <div className="mb-6 grid gap-6 rounded-[0.875rem] bg-brand px-6 py-10 text-white sm:px-12 sm:py-14 md:grid-cols-[1.2fr_0.8fr] md:items-end">
          <div className="grid gap-4">
            <p className="inline-flex items-baseline gap-2 text-white/80">
              Made with <Wordmark plain className="text-[1.375rem] text-white" />
            </p>
            <h2 className="font-display text-5xl sm:text-6xl">Your price list could look like this</h2>
            <p className="max-w-md text-[1.0625rem] leading-relaxed text-white/80">
              Upload a spreadsheet, PDF or a photo of a printed list, and get a studio photo for every product.
            </p>
          </div>
          <Button variant="inverse" size="lg" asChild className="w-full sm:w-fit md:justify-self-end">
            <Link to="/signup">Make your own catalog</Link>
          </Button>
        </div>
      </footer>
    </div>
  )
}

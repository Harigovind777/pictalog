import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ChevronLeft, Download, MoreHorizontal } from 'lucide-react'
import { motion } from 'motion/react'
import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { toast } from 'sonner'
import { CatalogBrowser } from '@/components/CatalogBrowser'
import { DyePicker } from '@/components/DyePicker'
import { useHelperOnline } from '@/components/HelperStatus'
import { ShareDialog } from '@/components/ShareDialog'
import { UploadButton, UploadDropzone } from '@/components/UploadButton'
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter,
  AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Skeleton } from '@/components/ui/skeleton'
import { assetUrl, deleteCatalog, pdfUrl, regenerate, updateCatalog, uploadVariantPhoto } from '@/lib/api'
import { coversOf, imageProgress, isWorking } from '@/lib/catalog'
import { easeOut } from '@/lib/motion'
import { shelfMemory } from '@/lib/page-transitions'
import { DyeContext, dyeFor, type Dye } from '@/lib/dye'
import { downloadWithAuth } from '@/lib/links'
import { catalogQuery } from '@/lib/queries'
import { textProps } from '@/lib/script'
import type { Catalog } from '@/lib/types'

export function CatalogView() {
  const id = Number(useParams().id)
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const helperOnline = useHelperOnline()
  const { data: catalog, error } = useQuery({
    ...catalogQuery(id),
    refetchInterval: (query) => (query.state.data && isWorking(query.state.data.counts) ? 3000 : false),
  })
  const [editing, setEditing] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const covers = useMemo(
    () => coversOf(catalog?.products ?? []).map((c) => ({ ...c, url: assetUrl(c.url) ?? c.url })),
    [catalog?.products],
  )

  // Going back to the shelf lands on this catalog's cover.
  useEffect(() => {
    shelfMemory.catalogId = id
  }, [id])

  const refresh = () => queryClient.invalidateQueries({ queryKey: ['catalog', id] })
  const regen = useMutation({ mutationFn: regenerate, onSuccess: refresh, onError: (e) => toast.error(e.message) })
  const photo = useMutation({
    mutationFn: ({ variantId, file }: { variantId: number; file: File }) => uploadVariantPhoto(variantId, file),
    onSuccess: () => {
      toast.success('Photo added')
      void refresh()
    },
    onError: (e) => toast.error(e.message),
  })
  const remove = useMutation({
    mutationFn: () => deleteCatalog(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['catalogs'] })
      shelfMemory.catalogId = null
      navigate('/', { replace: true, viewTransition: true })
      toast.success('Catalog deleted')
    },
  })

  if (error) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <p className="frost rounded-[1.25rem] p-5 text-destructive">{error.message}</p>
      </div>
    )
  }
  if (!catalog) {
    return (
      <main className="grid gap-8 pb-10">
        <div data-dye={dyeFor(id)} className="h-72 bg-dye sm:h-80" />
        <div className="mx-auto grid w-full max-w-7xl grid-cols-2 gap-3 px-4 sm:grid-cols-4 sm:gap-5 sm:px-6">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="aspect-square rounded-[0.625rem]" />
          ))}
        </div>
      </main>
    )
  }

  const variantCount = catalog.products.reduce((n, p) => n + p.variants.length, 0)
  const progress = imageProgress(catalog.counts)
  const making = progress.done < progress.total && isWorking(catalog.counts)
  const dye = dyeFor(catalog.id, catalog.dye)

  async function downloadPdf() {
    try {
      await downloadWithAuth(pdfUrl(id), `${catalog!.name}.pdf`)
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'The download failed.')
    }
  }

  const status = making
    ? helperOnline === false
      ? 'Waiting for your Mac to wake up'
      : 'Making your photos'
    : null

  const counts =
    catalog.products.length === 0
      ? 'No products yet'
      : `${catalog.products.length} ${catalog.products.length === 1 ? 'product' : 'products'}` +
        (variantCount > catalog.products.length ? ` in ${variantCount} sizes and colours` : '') +
        (catalog.share_enabled ? '. Anyone with the link can view it.' : '')

  return (
    <main className="grid gap-7 pb-12 sm:gap-10 sm:pb-16">
      {/* The catalog's dyed masthead. The cover it was opened from grows into it. */}
      <header data-dye={dye} className="bg-dye text-on-dye" style={{ viewTransitionName: 'catalog-cover' }}>
        <div className="mx-auto grid max-w-7xl gap-x-12 gap-y-6 px-4 pt-4 pb-7 sm:px-6 sm:pt-5 sm:pb-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)] lg:items-end">
          <Link
            to="/"
            viewTransition
            className="-ml-1 inline-flex w-fit items-center gap-0.5 rounded-md py-1 pr-2 text-[0.9375rem] font-medium text-on-dye/90 transition-colors outline-on-dye hover:text-on-dye focus-visible:outline-2 lg:col-span-2"
          >
            <ChevronLeft className="size-4" />
            All catalogs
          </Link>

          <div className="grid content-end gap-6">
            <div className="grid gap-3">
              <h1
                {...textProps(catalog.name)}
                className="w-fit max-w-full font-masthead text-[3.75rem] break-words [view-transition-name:catalog-title] sm:text-[6rem] lg:text-[7.5rem]"
              >
                {catalog.name}
              </h1>
              <p className="text-[1.0625rem] text-on-dye/90">{counts}</p>
            </div>

            {status && (
              <div className="grid max-w-md gap-2" role="status">
                <div className="flex justify-between gap-4 text-[0.9375rem]">
                  <span className="inline-flex items-center gap-2 font-semibold">
                    <span
                      className={helperOnline === false ? 'size-2 rounded-full bg-on-dye/40' : 'pulse-dot size-2 rounded-full bg-haldi ring-2 ring-on-dye/60'}
                      aria-hidden
                    />
                    {status}
                  </span>
                  <span className="text-on-dye/90 tabular-nums">
                    {progress.done} of {progress.total}
                  </span>
                </div>
                <div className="h-1 overflow-hidden rounded-full bg-on-dye/20">
                  <motion.div
                    initial={false}
                    animate={{ scaleX: progress.done / progress.total }}
                    transition={{ duration: 0.8, ease: easeOut }}
                    className="h-full origin-left rounded-full bg-on-dye"
                  />
                </div>
              </div>
            )}

            <div className="flex flex-wrap gap-2 max-sm:[&>button]:px-3">
              {catalog.products.length > 0 && (
                <>
                  <UploadButton catalogId={id} label="Upload new file" shortLabel="Upload" variant="dye" />
                  <ShareDialog catalog={catalog} variant="dye-outline" />
                  <Button variant="dye-outline" onClick={downloadPdf}>
                    <Download />
                    PDF
                  </Button>
                </>
              )}
              <CatalogMenu onEdit={() => setEditing(true)} onDelete={() => setConfirmDelete(true)} />
            </div>
          </div>

          {covers.length > 0 && (
            // A few of its products, as they'll look in the grid below.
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

      <div data-dye={dye} className="mx-auto w-full max-w-7xl px-4 sm:px-6">
        {catalog.products.length === 0 ? (
          <UploadDropzone catalogId={id} />
        ) : (
          <DyeContext value={dye}>
            <CatalogBrowser
              products={catalog.products}
              currency={catalog.currency}
              helperOnline={helperOnline}
              onRegenerate={(variantId) => regen.mutate(variantId)}
              onUpload={(variantId, file) => photo.mutate({ variantId, file })}
            />
          </DyeContext>
        )}
      </div>

      <EditCatalogDialog key={editing ? `edit-${catalog.id}` : 'closed'} catalog={catalog} open={editing} onOpenChange={setEditing} />
      <AlertDialog open={confirmDelete} onOpenChange={setConfirmDelete}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete “{catalog.name}”?</AlertDialogTitle>
            <AlertDialogDescription>
              All its products and images are removed, and its share link stops working. This can't be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep catalog</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={() => remove.mutate()}>
              Delete catalog
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </main>
  )
}

function CatalogMenu({ onEdit, onDelete }: { onEdit: () => void; onDelete: () => void }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="dye-outline" size="icon" aria-label="More catalog options">
          <MoreHorizontal />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onSelect={onEdit}>Catalog details & colour</DropdownMenuItem>
        <DropdownMenuItem variant="destructive" onSelect={onDelete}>
          Delete catalog
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function EditCatalogDialog({ catalog, open, onOpenChange }: { catalog: Catalog; open: boolean; onOpenChange: (o: boolean) => void }) {
  const queryClient = useQueryClient()
  const [name, setName] = useState(catalog.name)
  const [currency, setCurrency] = useState(catalog.currency)
  const [dye, setDye] = useState<Dye | null>(catalog.dye)

  const mutation = useMutation({
    mutationFn: () => updateCatalog(catalog.id, { name: name.trim(), currency: currency.trim(), dye }),
    onSuccess: (updated) => {
      queryClient.setQueryData(['catalog', catalog.id], updated)
      void queryClient.invalidateQueries({ queryKey: ['catalogs'] })
      onOpenChange(false)
      toast.success('Catalog saved')
    },
    onError: (e) => toast.error(e.message),
  })

  function submit(event: FormEvent) {
    event.preventDefault()
    mutation.mutate()
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <form onSubmit={submit} className="grid gap-5">
          <DialogHeader>
            <DialogTitle>Catalog details</DialogTitle>
          </DialogHeader>
          <div className="grid gap-2">
            <Label htmlFor="edit-name">Name</Label>
            <Input id="edit-name" value={name} onChange={(e) => setName(e.target.value)} required />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="edit-currency">Currency symbol</Label>
            <Input id="edit-currency" value={currency} onChange={(e) => setCurrency(e.target.value)} maxLength={8} className="w-28" />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="edit-dye">Colour</Label>
            <DyePicker id="edit-dye" value={dye} fallback={dyeFor(catalog.id)} onChange={setDye} />
          </div>
          <DialogFooter>
            <Button type="submit" size="lg" disabled={mutation.isPending || !name.trim()}>
              Save
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

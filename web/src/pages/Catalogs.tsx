import { useMutation, useQuery } from '@tanstack/react-query'
import { Plus } from 'lucide-react'
import { motion } from 'motion/react'
import { Fragment, useEffect, useState, type FormEvent } from 'react'
import { createPortal } from 'react-dom'
import { useNavigate } from 'react-router'
import { toast } from 'sonner'
import { CatalogWall } from '@/components/CatalogWall'
import { DyePicker } from '@/components/DyePicker'
import { SampleCovers } from '@/components/SampleCovers'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Skeleton } from '@/components/ui/skeleton'
import { useMediaQuery } from '@/hooks/use-media-query'
import { createCatalog } from '@/lib/api'
import type { Dye } from '@/lib/dye'
import { firstLanguagesVisit, LANGUAGES } from '@/lib/languages'
import { fadeInUp, stagger } from '@/lib/motion'
import { shelfMemory } from '@/lib/page-transitions'
import { catalogsQuery } from '@/lib/queries'

export function Catalogs() {
  const { data, isLoading, error } = useQuery(catalogsQuery)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    // Told once, after signing in: people who stay signed in never see the languages on the sign-in page.
    if (firstLanguagesVisit()) {
      toast("Your lists can be in India's languages", { description: <LanguagesNews />, duration: 12_000 })
    }
  }, [])

  return (
    <main className="grid gap-7 pt-6 pb-12 sm:gap-10 sm:pt-10 sm:pb-16">
      {data && data.length === 0 ? (
        <section className="mx-auto grid w-full max-w-7xl items-center gap-10 px-4 sm:px-6 md:grid-cols-[1.1fr_0.9fr] md:gap-14">
          <motion.div variants={stagger} initial="hidden" animate="visible" className="frost grid max-w-xl gap-6 rounded-[1.25rem] p-6 sm:p-9">
            <motion.h1 variants={fadeInUp} className="font-display text-[3.25rem] sm:text-7xl lg:text-[5.5rem]">
              Make your first catalog
            </motion.h1>
            <motion.p variants={fadeInUp} className="text-lg leading-relaxed text-muted-foreground">
              Give it a name, then upload your product list. Every product, in every size and colour, gets its own
              studio photo, like these.
            </motion.p>
            <motion.div variants={fadeInUp}>
              <Button size="lg" onClick={() => setOpen(true)} className="w-full sm:w-auto">
                <Plus />
                New catalog
              </Button>
            </motion.div>
          </motion.div>
          <SampleCovers className="mx-auto pb-8" />
        </section>
      ) : (
        <TitlePill onNew={data ? () => setOpen(true) : undefined} />
      )}

      {isLoading && (
        <div className="mx-auto grid w-full max-w-7xl grid-cols-2 gap-3 px-4 sm:grid-cols-3 sm:gap-5 sm:px-6 lg:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="aspect-[4/5] rounded-[0.875rem]" />
          ))}
        </div>
      )}
      {error && (
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6">
          <p className="frost rounded-[1.25rem] p-5 text-destructive">{error.message}</p>
        </div>
      )}

      {data && data.length > 0 && <CatalogWall catalogs={data} />}

      <NewCatalogDialog open={open} onOpenChange={setOpen} />
    </main>
  )
}

/**
 * The page's name with its main action beside it, in a glass pill only as wide as what it holds. On wider screens it
 * sits in the top bar just before the Mac's status; on phones, where the bar has no room, at the top of the page.
 */
function TitlePill({ onNew }: { onNew?: () => void }) {
  const wide = useMediaQuery('(min-width: 768px)')
  const [slot, setSlot] = useState<HTMLElement | null>(null)
  useEffect(() => setSlot(document.getElementById('header-slot')), [])
  const pill = (
    <div className={wide ? 'frost flex w-fit items-center gap-8 rounded-full py-1 pr-1 pl-5' : 'frost flex w-fit items-center gap-6 rounded-full py-2 pr-2 pl-6'}>
      <h1 className={wide ? 'font-display text-[1.75rem]' : 'font-display text-[2rem]'}>Your catalogs</h1>
      {onNew && (
        <Button size={wide ? 'default' : 'lg'} onClick={onNew} className="shrink-0 rounded-full max-md:px-4">
          <Plus />
          <span className="md:hidden">New</span>
          <span className="max-md:hidden">New catalog</span>
        </Button>
      )}
    </div>
  )
  if (wide) return slot ? createPortal(pill, slot) : null
  return <div className="mx-auto w-full max-w-7xl px-4 sm:px-6">{pill}</div>
}

const NEWS = ['hi', 'ta', 'bn', 'ur']

function LanguagesNews() {
  const shown = LANGUAGES.filter((l) => NEWS.includes(l.lang))
  return (
    <>
      Upload a list in{' '}
      {shown.map((l) => (
        <Fragment key={l.lang}>
          <bdi lang={l.lang}>{l.native}</bdi>,{' '}
        </Fragment>
      ))}
      or {LANGUAGES.length - 1 - shown.length} more besides English. Names stay in their own script.
    </>
  )
}

function NewCatalogDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [currency, setCurrency] = useState('₹')
  const [dye, setDye] = useState<Dye | null>(null)
  const mutation = useMutation({
    mutationFn: () => createCatalog(name.trim(), currency.trim(), dye),
    onSuccess: (catalog) => {
      shelfMemory.catalogId = catalog.id
      navigate(`/catalogs/${catalog.id}`, { viewTransition: true })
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
            <DialogTitle>New catalog</DialogTitle>
            <DialogDescription>You'll upload your product list on the next screen.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-2">
            <Label htmlFor="catalog-name">Name</Label>
            <Input id="catalog-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Summer 2026" required autoFocus />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="catalog-currency">Currency symbol</Label>
            <Input id="catalog-currency" value={currency} onChange={(e) => setCurrency(e.target.value)} maxLength={8} className="w-28" />
            <p className="text-sm text-muted-foreground">Added to prices that are written as plain numbers.</p>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="catalog-dye">Colour</Label>
            <DyePicker id="catalog-dye" value={dye} onChange={setDye} />
          </div>
          <DialogFooter>
            <Button type="submit" size="lg" disabled={mutation.isPending || !name.trim()}>
              {mutation.isPending ? 'Creating…' : 'Create catalog'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

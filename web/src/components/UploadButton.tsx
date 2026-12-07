import { Upload } from 'lucide-react'
import { useRef, useState, type DragEvent } from 'react'
import { useNavigate } from 'react-router'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { SectionLabel } from '@/components/SectionLabel'
import { uploadImport } from '@/lib/api'
import { cn } from '@/lib/utils'

const ACCEPT = '.xlsx,.xlsm,.xls,.ods,.csv,.tsv,.json,.docx,.pdf,.txt,.md,.png,.jpg,.jpeg,.webp,.heic,image/*'

function useUpload(catalogId: number) {
  const navigate = useNavigate()
  const [busy, setBusy] = useState(false)
  async function upload(file: File | undefined) {
    if (!file) return
    setBusy(true)
    try {
      const imp = await uploadImport(catalogId, file)
      navigate(`/catalogs/${catalogId}/imports/${imp.id}`, { viewTransition: true })
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'The upload failed.')
    } finally {
      setBusy(false)
    }
  }
  return { busy, upload }
}

function FileInput({ inputRef, onFile }: { inputRef: React.RefObject<HTMLInputElement | null>; onFile: (f?: File) => void }) {
  return (
    <input
      ref={inputRef}
      type="file"
      accept={ACCEPT}
      hidden
      onChange={(e) => {
        onFile(e.target.files?.[0])
        e.target.value = ''
      }}
    />
  )
}

type UploadButtonProps = {
  catalogId: number
  label?: string
  /** Shown instead of the label on phones. */
  shortLabel?: string
  variant?: React.ComponentProps<typeof Button>['variant']
}

export function UploadButton({ catalogId, label = 'Upload file', shortLabel, variant }: UploadButtonProps) {
  const input = useRef<HTMLInputElement>(null)
  const { busy, upload } = useUpload(catalogId)
  return (
    <>
      <Button variant={variant} onClick={() => input.current?.click()} disabled={busy} aria-label={busy ? undefined : label}>
        <Upload />
        {busy ? (
          'Reading file…'
        ) : shortLabel ? (
          <>
            <span className="sm:hidden">{shortLabel}</span>
            <span className="max-sm:hidden">{label}</span>
          </>
        ) : (
          label
        )}
      </Button>
      <FileInput inputRef={input} onFile={upload} />
    </>
  )
}

const FORMATS = ['Excel', 'CSV', 'Word', 'PDF', 'Photo of a price list']

/** Big drop area for an empty catalog, in the catalog's colour. The whole area takes a dropped file. */
export function UploadDropzone({ catalogId }: { catalogId: number }) {
  const input = useRef<HTMLInputElement>(null)
  const { busy, upload } = useUpload(catalogId)
  const [over, setOver] = useState(false)

  function onDrop(event: DragEvent) {
    event.preventDefault()
    setOver(false)
    void upload(event.dataTransfer.files[0])
  }

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault()
        setOver(true)
      }}
      onDragLeave={() => setOver(false)}
      onDrop={onDrop}
      className={cn(
        'grid justify-items-center gap-7 rounded-[0.875rem] border-2 border-dashed px-6 py-14 text-center transition-colors duration-200 sm:py-20',
        over ? 'border-dye bg-[color-mix(in_srgb,var(--dye)_10%,white)]' : 'border-dye/40 bg-[color-mix(in_srgb,var(--dye)_4%,white)]',
      )}
    >
      <div className="grid max-w-lg justify-items-center gap-4">
        <SectionLabel>Step 1 of 2</SectionLabel>
        <h2 className="font-display text-5xl sm:text-6xl">Add your products</h2>
        <p className="text-[1.0625rem] leading-relaxed text-muted-foreground">
          Drop your product list here, or choose the file. You'll check what we found before anything is added, then
          every product gets its photo.
        </p>
      </div>
      <Button size="lg" className="bg-dye text-on-dye hover:bg-dye/90" onClick={() => input.current?.click()} disabled={busy}>
        <Upload />
        {busy ? 'Reading file…' : over ? 'Drop it here' : 'Choose a file'}
      </Button>
      <ul className="flex flex-wrap justify-center gap-1.5" aria-label="Files you can use">
        {FORMATS.map((f) => (
          <li key={f} className="rounded-full border bg-white px-3 py-1 text-sm text-muted-foreground">
            {f}
          </li>
        ))}
      </ul>
      <FileInput inputRef={input} onFile={upload} />
    </div>
  )
}

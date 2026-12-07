import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'motion/react'
import { useRef, useState } from 'react'
import { Link, Navigate, Outlet, ScrollRestoration, useNavigation } from 'react-router'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { assetUrl, uploadLogo } from '@/lib/api'
import { useAuth } from '@/lib/auth'
import { cn } from '@/lib/utils'
import { easeOut } from '@/lib/motion'
import { HelperStatus } from './HelperStatus'
import { CatalogShuffle } from './CatalogShuffle'
import { Wordmark } from './Wordmark'

export function AppShell() {
  const { user, loading, logout, setUser } = useAuth()
  const logoInput = useRef<HTMLInputElement>(null)
  const { scrollY } = useScroll()
  const [scrolled, setScrolled] = useState(false)
  useMotionValueEvent(scrollY, 'change', (y) => setScrolled(y > 8))
  const navigating = useNavigation().state === 'loading'

  if (loading) return <div className="min-h-svh" />
  if (!user) return <Navigate to="/login" replace />

  async function onLogo(file: File | undefined) {
    if (!file) return
    try {
      setUser(await uploadLogo(file))
      toast.success('Logo updated')
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Could not upload the logo.')
    }
  }

  const logo = assetUrl(user.logo_url)
  return (
    <div className="min-h-svh">
      <CatalogShuffle />
      {/* Each screen's data is fetched before it slides in. If that takes a moment, a hairline fills across the top. */}
      <AnimatePresence>
        {navigating && (
          <motion.div
            initial={{ scaleX: 0, opacity: 0 }}
            animate={{ scaleX: 0.85, opacity: 1, transition: { duration: 2.4, ease: easeOut, opacity: { delay: 0.15 } } }}
            exit={{ scaleX: 1, opacity: 0, transition: { duration: 0.35 } }}
            className="fixed inset-x-0 top-0 z-50 h-0.5 origin-left bg-brand"
            aria-hidden
          />
        )}
      </AnimatePresence>
      {/* A glass bar in its own row, so it never covers a page's title; the wall of catalogs shows through it, blurred.
          A hairline shows once the page scrolls. It stays still while screens slide underneath it. */}
      <header
        className={cn(
          'frost-bar sticky top-0 z-30 border-b px-safe pt-safe transition-colors duration-200 [view-transition-name:app-header]',
          scrolled ? 'border-line' : 'border-transparent',
        )}
      >
        <div className="mx-auto flex h-[4.5rem] max-w-7xl items-center gap-3 px-4 sm:px-6">
          <Link to="/" className="-ml-1 rounded-md px-1 focus-visible:outline-2 focus-visible:outline-ring">
            <Wordmark className="text-[1.75rem]" />
          </Link>
          <div className="ml-auto flex items-center gap-2">
            {/* A page can put its own title and main action here, just before the Mac's status (the home screen does). */}
            <div id="header-slot" className="mr-2 lg:mr-3" />
            <HelperStatus />
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="gap-2.5 pr-3 pl-1 text-ink">
                  {logo ? (
                    <img src={logo} alt="" className="size-8 rounded-full bg-white object-contain ring-1 ring-line" />
                  ) : (
                    <span className="grid size-8 place-items-center rounded-full bg-ink text-[0.9375rem] font-bold text-white">
                      {user.company_name.slice(0, 1).toUpperCase()}
                    </span>
                  )}
                  <span className="hidden max-w-40 truncate sm:inline">{user.company_name}</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel className="font-normal">
                  <div className="truncate font-medium">{user.company_name}</div>
                  <div className="truncate text-xs text-muted-foreground">{user.email}</div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onSelect={() => logoInput.current?.click()}>
                  {logo ? 'Change logo' : 'Add your logo'}
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={logout}>Sign out</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <input
              ref={logoInput}
              type="file"
              accept="image/*"
              hidden
              onChange={(e) => {
                void onLogo(e.target.files?.[0])
                e.target.value = ''
              }}
            />
          </div>
        </div>
      </header>
      <Outlet />
      {/* New screens open at the top; going back returns to where you were. */}
      <ScrollRestoration />
    </div>
  )
}

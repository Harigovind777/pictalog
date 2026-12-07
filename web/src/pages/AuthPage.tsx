import { motion } from 'motion/react'
import { useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate } from 'react-router'
import { LanguageList } from '@/components/LanguageList'
import { Wordmark } from '@/components/Wordmark'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useAuth } from '@/lib/auth'
import { fadeInUp, stagger } from '@/lib/motion'
import { DYES } from '@/lib/dye'
import { GALLERY } from '@/lib/showcase'
import { cn } from '@/lib/utils'

export function AuthPage({ mode }: { mode: 'login' | 'signup' }) {
  const { user, login, signup } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [company, setCompany] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  if (user) return <Navigate to="/" replace />

  async function submit(event: FormEvent) {
    event.preventDefault()
    setError(null)
    setBusy(true)
    try {
      if (mode === 'signup') await signup(email, password, company)
      else await login(email, password)
      navigate('/', { replace: true })
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong.')
    } finally {
      setBusy(false)
    }
  }

  const isSignup = mode === 'signup'
  return (
    <main className="grid min-h-svh lg:grid-cols-[1.1fr_0.9fr]">
      {/* On phones the wall of products is a band across the top. It's background, not content. */}
      <div className="relative h-48 overflow-hidden lg:hidden" aria-hidden>
        <ProductWall className="absolute -top-10 -left-6 w-[150%] grid-cols-6" />
        <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-white via-white/70 to-transparent" />
      </div>

      <section className="flex flex-col gap-10 px-5 pb-8 sm:px-12 lg:py-12">
        <Wordmark className="text-[1.75rem]" />
        <motion.div variants={stagger} initial="hidden" animate="visible" className="mx-auto grid w-full max-w-md gap-8 lg:my-auto">
          <motion.div variants={fadeInUp} className="grid gap-5">
            {isSignup ? (
              <h1 className="font-display text-[3.5rem] sm:text-[5rem]">Your price list, photographed</h1>
            ) : (
              <h1 className="font-display text-[3.5rem] sm:text-[5rem]">Welcome back</h1>
            )}
            <p className="text-[1.0625rem] leading-relaxed text-muted-foreground">
              {isSignup
                ? "Upload a spreadsheet, PDF or a photo of a printed list, in English or any of 15 of India's languages. Pictalog makes a studio photo of every product, in every size and colour, and turns them into a catalog you can share."
                : 'Your catalogs are where you left them.'}
            </p>
          </motion.div>
          <motion.form variants={fadeInUp} onSubmit={submit} className="grid gap-4">
            {isSignup && (
              <div className="grid gap-2">
                <Label htmlFor="company">Company name</Label>
                <Input id="company" value={company} onChange={(e) => setCompany(e.target.value)} required autoComplete="organization" />
              </div>
            )}
            <div className="grid gap-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={isSignup ? 8 : undefined}
                autoComplete={isSignup ? 'new-password' : 'current-password'}
              />
              {isSignup && <p className="text-sm text-muted-foreground">At least 8 characters.</p>}
            </div>
            {error && (
              <p role="alert" className="text-sm text-destructive">
                {error}
              </p>
            )}
            <Button type="submit" size="lg" className="mt-2 w-full" disabled={busy}>
              {busy ? (isSignup ? 'Creating account…' : 'Signing in…') : isSignup ? 'Create account' : 'Sign in'}
            </Button>
          </motion.form>
          <motion.p variants={fadeInUp} className="text-sm text-muted-foreground">
            {isSignup ? 'Already have an account? ' : 'New to Pictalog? '}
            <Link to={isSignup ? '/login' : '/signup'} className="font-semibold text-brand underline-offset-4 hover:underline">
              {isSignup ? 'Sign in' : 'Create an account'}
            </Link>
          </motion.p>
          <motion.section variants={fadeInUp} aria-labelledby="languages" className="grid gap-3 border-t pt-6">
            <h2 id="languages" className="font-semibold">
              Lists in your language
            </h2>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Your product list can be in English or any of these languages of India. Names, sizes and colours stay
              in your language and script.
            </p>
            <LanguageList />
            <p className="text-xs text-muted-foreground">
              Santali and Manipuri lists can be spreadsheets or typed text; photos of them can't be read yet.
            </p>
          </motion.section>
        </motion.div>
        <p className="text-xs text-muted-foreground">Product photos are made by AI from your product details.</p>
      </section>

      <aside className="relative hidden overflow-hidden lg:sticky lg:top-0 lg:block lg:h-svh" aria-hidden>
        <ProductWall className="absolute inset-0 grid-cols-4 content-start p-3" />
        <p className="absolute inset-x-3 bottom-3 rounded-[0.75rem] bg-white px-6 py-5 text-[1.0625rem] text-ink">
          Every photo here was made by Pictalog from one row of a price list.
        </p>
      </aside>
    </main>
  )
}

/** Real Pictalog photos, each on a dyed tile: a wall of colour. The photos repeat, in other colours, to fill it. */
function ProductWall({ className }: { className?: string }) {
  const tiles = Array.from({ length: 30 }, (_, i) => {
    const g = GALLERY[i % GALLERY.length]
    return { src: g.src, dye: DYES[(i + Math.floor(i / GALLERY.length) * 3) % DYES.length] }
  })
  return (
    <div className={cn('grid gap-3', className)}>
      {tiles.map((g, i) => (
        <div key={i} data-dye={g.dye} className="grid aspect-square place-items-center rounded-[0.75rem] bg-dye p-[13%]">
          <img src={g.src} alt="" className="aspect-square w-full rounded-[0.5rem] bg-studio object-cover" />
        </div>
      ))}
    </div>
  )
}

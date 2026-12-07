import { cn } from '@/lib/utils'

/** A small status line above a headline: a dot and a few words. `live` turns the dot turmeric and makes it pulse. */
export function SectionLabel({ children, live, className }: { children: React.ReactNode; live?: boolean; className?: string }) {
  return (
    <p className={cn('inline-flex w-fit items-center gap-2 text-[0.9375rem] font-medium text-muted-foreground', className)}>
      <span className={cn('size-2 rounded-full', live ? 'pulse-dot bg-haldi' : 'bg-dye')} aria-hidden />
      {children}
    </p>
  )
}

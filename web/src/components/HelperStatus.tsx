import { useQuery } from '@tanstack/react-query'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { helperStatus } from '@/lib/api'
import { cn } from '@/lib/utils'

export function useHelperOnline(): boolean | undefined {
  const { data } = useQuery({ queryKey: ['helper'], queryFn: helperStatus, refetchInterval: 10_000 })
  return data?.online
}

export function HelperStatus() {
  const online = useHelperOnline()
  if (online === undefined) return null
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span
          tabIndex={0}
          className="inline-flex h-9 min-w-9 items-center justify-center gap-2 rounded-full border bg-white px-2.5 text-[0.9375rem] text-muted-foreground outline-ring focus-visible:outline-2 sm:px-3.5"
        >
          <span className={cn('size-2.5 rounded-full', online ? 'pulse-dot bg-haldi' : 'bg-greycard/60')} />
          <span className="max-sm:sr-only">{online ? 'Your Mac is on' : 'Your Mac is off'}</span>
        </span>
      </TooltipTrigger>
      <TooltipContent className="max-w-64">
        {online
          ? 'Your Mac is ready to make photos and read your files.'
          : "Photos and files wait here until your Mac is back on. Nothing is lost."}
      </TooltipContent>
    </Tooltip>
  )
}

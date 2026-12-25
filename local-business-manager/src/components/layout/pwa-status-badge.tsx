import { CircleCheck, Wifi, WifiOff } from 'lucide-react'
import { usePwaStatus } from '@/pwa/pwa-provider'
import { cn } from '@/lib/utils'

interface StatusView {
  label: string
  title: string
  icon: typeof Wifi
  tone: string
}

export function PwaStatusBadge() {
  const { online, offlineReady } = usePwaStatus()

  let view: StatusView
  if (!online) {
    view = {
      label: 'Offline · working locally',
      title:
        'No internet connection. The cached app shell and your local data remain available on this device.',
      icon: WifiOff,
      tone: 'border-amber-300/25 bg-amber-300/10 text-amber-100',
    }
  } else if (offlineReady) {
    view = {
      label: 'Offline ready',
      title:
        'App shell cached on this device. Business data stays in this browser — no cloud sync.',
      icon: CircleCheck,
      tone: 'border-brand-cyan/30 bg-brand-cyan/10 text-cyan-100',
    }
  } else {
    view = {
      label: 'Online',
      title:
        'Connected. Offline caching is being prepared or is unavailable in this browser session.',
      icon: Wifi,
      tone: 'border-white/10 bg-white/[0.04] text-muted-foreground',
    }
  }

  const Icon = view.icon

  return (
    <div
      role="status"
      aria-label={view.label}
      title={view.title}
      className={cn(
        'flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs',
        view.tone,
      )}
    >
      <Icon className="size-3.5 shrink-0" aria-hidden="true" />
      <span className="hidden sm:inline">{view.label}</span>
    </div>
  )
}

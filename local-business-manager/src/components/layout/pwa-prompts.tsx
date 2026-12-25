import { CircleCheck, RefreshCw, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { usePwaStatus } from '@/pwa/pwa-provider'

export function PwaPrompts() {
  const {
    offlineJustReady,
    needRefresh,
    dismissOfflineReady,
    dismissNeedRefresh,
    applyUpdate,
  } = usePwaStatus()

  if (!offlineJustReady && !needRefresh) return null

  return (
    <div className="pointer-events-none fixed inset-x-4 bottom-4 z-50 flex flex-col items-end gap-2 sm:inset-x-auto sm:right-5 sm:bottom-5 sm:w-96">
      {needRefresh && (
        <section
          role="status"
          aria-labelledby="pwa-update-title"
          className="glass-card pointer-events-auto w-full rounded-2xl p-4 text-card-foreground shadow-xl"
        >
          <div className="flex items-start gap-3">
            <span
              className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg border border-brand-cyan/25 bg-brand-cyan/10 text-brand-cyan"
              aria-hidden="true"
            >
              <RefreshCw className="size-4" />
            </span>
            <div className="min-w-0 flex-1">
              <h2 id="pwa-update-title" className="text-sm font-semibold">
                Update available
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                A new version is ready. Finish or save your current work, then
                reload to update.
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <Button size="sm" onClick={() => void applyUpdate()}>
                  Reload to update
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={dismissNeedRefresh}
                >
                  Later
                </Button>
              </div>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label="Dismiss update notification"
              onClick={dismissNeedRefresh}
            >
              <X aria-hidden="true" />
            </Button>
          </div>
        </section>
      )}

      {offlineJustReady && (
        <section
          role="status"
          aria-labelledby="pwa-offline-title"
          className="glass-card pointer-events-auto flex w-full items-start gap-3 rounded-2xl p-4 text-card-foreground shadow-xl"
        >
          <span
            className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg border border-brand-cyan/25 bg-brand-cyan/10 text-brand-cyan"
            aria-hidden="true"
          >
            <CircleCheck className="size-4" />
          </span>
          <div className="min-w-0 flex-1">
            <h2 id="pwa-offline-title" className="text-sm font-semibold">
              Ready to work offline
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              The app shell is cached on this device. Your business data stays
              local.
            </p>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label="Dismiss offline notification"
            onClick={dismissOfflineReady}
          >
            <X aria-hidden="true" />
          </Button>
        </section>
      )}
    </div>
  )
}

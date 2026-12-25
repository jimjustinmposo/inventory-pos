import { useCallback, useMemo, useState } from 'react'
import { useRegisterSW } from 'virtual:pwa-register/react'

export interface PwaRegistrationState {
  /** True when the app shell is cached and can launch offline. */
  offlineReady: boolean
  /** True on the first install completion, to show a one-off notification. */
  offlineJustReady: boolean
  /** True when a new service worker is waiting for the user to apply it. */
  needRefresh: boolean
  dismissOfflineReady: () => void
  dismissNeedRefresh: () => void
  applyUpdate: () => Promise<void>
}

export function usePwaRegistration(): PwaRegistrationState {
  const [swReady, setSwReady] = useState(() => {
    if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) {
      return false
    }
    return Boolean(navigator.serviceWorker.controller)
  })

  const {
    offlineReady: [offlineJustReady, setOfflineJustReady],
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    immediate: true,
    onRegisteredSW(_swScriptUrl, registration) {
      if (!registration) return
      if (registration.active) {
        setSwReady(true)
        return
      }

      const trackWorker = (worker: ServiceWorker | null | undefined) => {
        if (!worker) return
        if (worker.state === 'activated') {
          setSwReady(true)
          return
        }
        const handleStateChange = () => {
          if (worker.state === 'activated') {
            setSwReady(true)
            worker.removeEventListener('statechange', handleStateChange)
          }
        }
        worker.addEventListener('statechange', handleStateChange)
      }

      trackWorker(registration.installing)
      trackWorker(registration.waiting)
      registration.addEventListener('updatefound', () => {
        trackWorker(registration.installing)
      })
    },
    onRegisterError(error) {
      console.warn('[pwa] Service worker registration failed:', error)
    },
  })

  const dismissOfflineReady = useCallback(() => {
    setOfflineJustReady(false)
  }, [setOfflineJustReady])

  const dismissNeedRefresh = useCallback(() => {
    setNeedRefresh(false)
  }, [setNeedRefresh])

  const applyUpdate = useCallback(async () => {
    // Sends skipWaiting to the waiting worker. The plugin reloads the page only
    // after the new worker takes control, and only because the user asked.
    await updateServiceWorker(true)
  }, [updateServiceWorker])

  return useMemo(
    () => ({
      offlineReady: swReady || offlineJustReady,
      offlineJustReady,
      needRefresh,
      dismissOfflineReady,
      dismissNeedRefresh,
      applyUpdate,
    }),
    [
      swReady,
      offlineJustReady,
      needRefresh,
      dismissOfflineReady,
      dismissNeedRefresh,
      applyUpdate,
    ],
  )
}

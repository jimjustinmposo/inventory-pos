import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { usePwaRegistration } from './use-pwa-registration'

export interface PwaStatusValue {
  online: boolean
  offlineReady: boolean
  offlineJustReady: boolean
  needRefresh: boolean
  dismissOfflineReady: () => void
  dismissNeedRefresh: () => void
  applyUpdate: () => Promise<void>
}

const PwaStatusContext = createContext<PwaStatusValue | null>(null)

export function useOnlineStatus(): boolean {
  const [online, setOnline] = useState(() =>
    typeof navigator === 'undefined' ? true : navigator.onLine,
  )

  useEffect(() => {
    const handleOnline = () => setOnline(true)
    const handleOffline = () => setOnline(false)

    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)
    setOnline(navigator.onLine)

    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
    }
  }, [])

  return online
}

export function PwaProvider({ children }: { children: ReactNode }) {
  const registration = usePwaRegistration()
  const online = useOnlineStatus()

  const value = useMemo<PwaStatusValue>(
    () => ({ ...registration, online }),
    [registration, online],
  )

  return (
    <PwaStatusContext.Provider value={value}>
      {children}
    </PwaStatusContext.Provider>
  )
}

export function usePwaStatus(): PwaStatusValue {
  const value = useContext(PwaStatusContext)
  if (!value) {
    throw new Error('usePwaStatus must be used within a PwaProvider')
  }
  return value
}

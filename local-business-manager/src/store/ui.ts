import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface UiState {
  /** Desktop sidebar collapsed to an icon rail. Persisted per browser profile. */
  sidebarCollapsed: boolean
  /** Mobile navigation drawer visibility (ephemeral). */
  mobileNavOpen: boolean
  toggleSidebar: () => void
  setMobileNavOpen: (open: boolean) => void
}

export const useUiStore = create<UiState>()(
  persist(
    (set) => ({
      sidebarCollapsed: false,
      mobileNavOpen: false,
      toggleSidebar: () =>
        set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
      setMobileNavOpen: (open) => set({ mobileNavOpen: open }),
    }),
    {
      name: 'lbm-ui',
      partialize: (state) => ({ sidebarCollapsed: state.sidebarCollapsed }),
    },
  ),
)

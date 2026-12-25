import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router'
import {
  ChevronRight,
  Database,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react'
import { findNavItem } from '@/app/navigation'
import { Button } from '@/components/ui/button'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from '@/components/ui/sheet'
import { useUiStore } from '@/store/ui'
import { cn } from '@/lib/utils'
import { PwaPrompts } from './pwa-prompts'
import { PwaStatusBadge } from './pwa-status-badge'
import { SidebarContent } from './sidebar-nav'

export function AppShell() {
  const location = useLocation()
  const sidebarCollapsed = useUiStore((state) => state.sidebarCollapsed)
  const mobileNavOpen = useUiStore((state) => state.mobileNavOpen)
  const toggleSidebar = useUiStore((state) => state.toggleSidebar)
  const setMobileNavOpen = useUiStore((state) => state.setMobileNavOpen)

  const currentItem = findNavItem(location.pathname)
  const currentLabel = currentItem?.label ?? 'Page not found'

  // Close the mobile drawer whenever navigation occurs.
  useEffect(() => {
    setMobileNavOpen(false)
  }, [location.pathname, setMobileNavOpen])

  return (
    <div className="min-h-dvh">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-lg focus:border focus:border-brand-cyan/50 focus:bg-popover focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-foreground focus:shadow-lg"
      >
        Skip to content
      </a>

      <aside
        id="app-sidebar"
        aria-label="Sidebar"
        className={cn(
          'glass-sidebar fixed inset-y-0 left-0 z-30 hidden flex-col border-r lg:flex',
          sidebarCollapsed ? 'w-[4.5rem]' : 'w-64',
        )}
      >
        <SidebarContent collapsed={sidebarCollapsed} />
      </aside>

      <Sheet open={mobileNavOpen} onOpenChange={setMobileNavOpen}>
        <SheetContent
          id="mobile-navigation"
          side="left"
          className="glass-sidebar w-72 max-w-[85vw] gap-0 p-0 text-sidebar-foreground sm:max-w-xs"
        >
          <SheetTitle className="sr-only">Navigation</SheetTitle>
          <SheetDescription className="sr-only">
            Primary navigation for Local Business Manager
          </SheetDescription>
          <SidebarContent
            collapsed={false}
            onNavigate={() => setMobileNavOpen(false)}
          />
        </SheetContent>
      </Sheet>

      <div
        className={cn(
          'flex min-h-dvh min-w-0 flex-col transition-[padding] duration-200',
          sidebarCollapsed ? 'lg:pl-[4.5rem]' : 'lg:pl-64',
        )}
      >
        <header className="glass-header sticky top-0 z-20 flex h-14 shrink-0 items-center gap-2 border-b px-3 sm:px-5">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="lg:hidden"
            onClick={() => setMobileNavOpen(true)}
            aria-label="Open navigation menu"
            aria-expanded={mobileNavOpen}
            aria-controls="mobile-navigation"
          >
            <Menu aria-hidden="true" />
          </Button>

          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="hidden text-muted-foreground hover:text-foreground lg:inline-flex"
            onClick={toggleSidebar}
            aria-label={
              sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'
            }
            aria-expanded={!sidebarCollapsed}
            aria-controls="app-sidebar"
          >
            {sidebarCollapsed ? (
              <PanelLeftOpen aria-hidden="true" />
            ) : (
              <PanelLeftClose aria-hidden="true" />
            )}
          </Button>

          <nav
            aria-label="Breadcrumb"
            className="flex min-w-0 flex-1 items-center gap-1.5 text-sm"
          >
            <span className="hidden text-muted-foreground sm:inline">
              Workspace
            </span>
            <ChevronRight
              className="hidden size-3.5 shrink-0 text-muted-foreground/70 sm:block"
              aria-hidden="true"
            />
            <span className="truncate font-medium text-foreground">
              {currentLabel}
            </span>
          </nav>

          <PwaStatusBadge />

          <div
            className="hidden items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-xs text-muted-foreground md:flex"
            title="All business data stays in this browser profile. There is no cloud sync."
          >
            <Database
              className="size-3.5 shrink-0 text-brand-cyan"
              aria-hidden="true"
            />
            <span>Local-only data</span>
          </div>
        </header>

        <main
          id="main-content"
          tabIndex={-1}
          className="flex-1 px-4 py-6 sm:px-6 lg:px-8"
        >
          <div className="mx-auto w-full max-w-6xl">
            <Outlet />
          </div>
        </main>
      </div>

      <PwaPrompts />
    </div>
  )
}

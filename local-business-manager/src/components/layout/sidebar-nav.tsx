import { Link, NavLink } from 'react-router'
import { ShieldCheck, Store } from 'lucide-react'
import { navGroups } from '@/app/navigation'
import { cn } from '@/lib/utils'

interface SidebarContentProps {
  collapsed: boolean
  onNavigate?: () => void
}

export function SidebarContent({ collapsed, onNavigate }: SidebarContentProps) {
  return (
    <div className="flex h-full min-h-0 flex-col">
      <div
        className={cn(
          'flex h-16 shrink-0 items-center border-b border-sidebar-border',
          collapsed ? 'justify-center px-2' : 'gap-3 px-4',
        )}
      >
        <Link
          to="/"
          onClick={onNavigate}
          aria-label="Local Business Manager — Dashboard"
          title={collapsed ? 'Local Business Manager' : undefined}
          className="flex min-w-0 items-center gap-3 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
        >
          <span className="brand-mark flex size-9 shrink-0 items-center justify-center rounded-xl text-white">
            <Store className="size-[18px]" aria-hidden="true" />
          </span>
          {!collapsed && (
            <span className="min-w-0">
              <span className="block truncate text-sm font-semibold tracking-tight text-sidebar-foreground">
                Local Business
              </span>
              <span className="block truncate text-[11px] font-medium tracking-[0.14em] text-muted-foreground uppercase">
                Manager
              </span>
            </span>
          )}
        </Link>
      </div>

      <nav
        aria-label="Primary"
        className={cn(
          'min-h-0 flex-1 overflow-y-auto py-4',
          collapsed ? 'px-2' : 'px-3',
        )}
      >
        <div className="space-y-5">
          {navGroups.map((group) => (
            <div key={group.label}>
              <p
                className={cn(
                  'mb-1.5 px-2.5 text-[10px] font-semibold tracking-[0.16em] text-muted-foreground/80 uppercase',
                  collapsed && 'sr-only',
                )}
              >
                {group.label}
              </p>
              <ul className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon
                  return (
                    <li key={item.to}>
                      <NavLink
                        to={item.to}
                        end={item.to === '/'}
                        onClick={onNavigate}
                        title={collapsed ? item.label : undefined}
                        className={({ isActive }) =>
                          cn(
                            'group relative flex h-10 items-center gap-3 rounded-lg px-2.5 text-sm font-medium transition-colors',
                            'text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
                            'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
                            collapsed && 'justify-center px-0',
                            isActive &&
                              'bg-gradient-to-r from-brand-indigo/25 via-brand-indigo/10 to-brand-cyan/10 text-white ring-1 ring-brand-indigo/30 ring-inset hover:bg-sidebar-accent',
                          )
                        }
                      >
                        {({ isActive }) => (
                          <>
                            <span
                              aria-hidden="true"
                              className={cn(
                                'absolute top-1/2 left-0 h-5 w-0.5 -translate-y-1/2 rounded-full bg-brand-cyan opacity-0 transition-opacity',
                                isActive && 'opacity-100',
                              )}
                            />
                            <Icon
                              className={cn(
                                'size-[18px] shrink-0 text-muted-foreground transition-colors group-hover:text-foreground',
                                isActive && 'text-brand-cyan',
                              )}
                              aria-hidden="true"
                            />
                            <span className={cn('truncate', collapsed && 'sr-only')}>
                              {item.label}
                            </span>
                          </>
                        )}
                      </NavLink>
                    </li>
                  )
                })}
              </ul>
            </div>
          ))}
        </div>
      </nav>

      <div className="shrink-0 border-t border-sidebar-border p-3">
        <div
          className={cn(
            'flex items-center gap-2.5 rounded-lg border border-white/8 bg-white/[0.03] px-2.5 py-2',
            collapsed && 'justify-center px-2',
          )}
          title={
            collapsed
              ? 'Local-only workspace. Data stays in this browser profile.'
              : undefined
          }
        >
          <ShieldCheck
            className="size-4 shrink-0 text-brand-cyan"
            aria-hidden="true"
          />
          <div className={cn('min-w-0', collapsed && 'sr-only')}>
            <p className="truncate text-xs font-medium text-sidebar-foreground">
              Local-only workspace
            </p>
            <p className="truncate text-[11px] text-muted-foreground">
              Data stays on this device
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

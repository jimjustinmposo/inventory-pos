import type { ReactNode } from 'react'
import { Check, Info, type LucideIcon } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

interface PageHeaderProps {
  eyebrow: string
  phase: string
  title: string
  description: string
}

export function PageHeader({
  eyebrow,
  phase,
  title,
  description,
}: PageHeaderProps) {
  return (
    <header className="space-y-2.5">
      <div className="flex flex-wrap items-center gap-2">
        <Badge
          variant="outline"
          className="border-brand-indigo/35 bg-brand-indigo/10 text-indigo-100"
        >
          {phase}
        </Badge>
        <span className="text-[11px] font-semibold tracking-[0.18em] text-muted-foreground uppercase">
          {eyebrow}
        </span>
      </div>
      <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
        {title}
      </h1>
      <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
        {description}
      </p>
    </header>
  )
}

interface EmptyModuleCardProps {
  icon: LucideIcon
  title: string
  message: string
  children?: ReactNode
}

export function EmptyModuleCard({
  icon: Icon,
  title,
  message,
  children,
}: EmptyModuleCardProps) {
  return (
    <div className="glass-card flex flex-col items-center gap-4 rounded-xl px-6 py-10 text-center sm:py-12">
      <div className="flex size-12 items-center justify-center rounded-xl border border-white/10 bg-gradient-to-br from-brand-indigo/25 to-brand-cyan/10 text-brand-cyan">
        <Icon className="size-6" aria-hidden="true" />
      </div>
      <div className="space-y-1.5">
        <h2 className="text-base font-medium text-foreground">{title}</h2>
        <p className="mx-auto max-w-md text-sm leading-relaxed text-muted-foreground">
          {message}
        </p>
      </div>
      {children}
    </div>
  )
}

interface CapabilityListProps {
  phase: string
  capabilities: string[]
}

export function CapabilityList({ phase, capabilities }: CapabilityListProps) {
  return (
    <section aria-labelledby="planned-capabilities-heading" className="space-y-3">
      <h2
        id="planned-capabilities-heading"
        className="text-sm font-medium text-foreground"
      >
        Planned for {phase}
      </h2>
      <ul className="grid gap-2 sm:grid-cols-2">
        {capabilities.map((capability) => (
          <li
            key={capability}
            className="glass-card flex items-start gap-2.5 rounded-lg px-3 py-2.5 text-sm text-muted-foreground"
          >
            <Check
              className="mt-0.5 size-4 shrink-0 text-brand-cyan"
              aria-hidden="true"
            />
            <span>{capability}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}

interface ModulePlaceholderProps {
  icon: LucideIcon
  eyebrow: string
  phase: string
  title: string
  description: string
  emptyTitle: string
  emptyMessage: string
  capabilities: string[]
  note?: string
  className?: string
}

export function ModulePlaceholder({
  icon,
  eyebrow,
  phase,
  title,
  description,
  emptyTitle,
  emptyMessage,
  capabilities,
  note,
  className,
}: ModulePlaceholderProps) {
  return (
    <div className={cn('space-y-6', className)}>
      <PageHeader
        eyebrow={eyebrow}
        phase={phase}
        title={title}
        description={description}
      />
      <EmptyModuleCard
        icon={icon}
        title={emptyTitle}
        message={emptyMessage}
      />
      <CapabilityList phase={phase} capabilities={capabilities} />
      {note && (
        <div className="flex items-start gap-2.5 rounded-lg border border-white/8 bg-white/[0.03] px-3.5 py-3 text-xs leading-relaxed text-muted-foreground">
          <Info
            className="mt-0.5 size-4 shrink-0 text-muted-foreground"
            aria-hidden="true"
          />
          <p>{note}</p>
        </div>
      )}
    </div>
  )
}

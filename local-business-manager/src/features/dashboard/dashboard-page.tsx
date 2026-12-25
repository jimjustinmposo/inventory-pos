import { Link } from 'react-router'
import {
  ArrowUpRight,
  CircleDollarSign,
  LayoutDashboard,
  ReceiptText,
  TrendingUp,
  Wallet,
} from 'lucide-react'
import {
  CapabilityList,
  EmptyModuleCard,
  PageHeader,
} from '@/components/layout/module-placeholder'
import { Badge } from '@/components/ui/badge'

const placeholderStats = [
  {
    label: "Today's sales",
    value: '—',
    hint: 'No transactions yet',
    icon: CircleDollarSign,
  },
  {
    label: 'Refunds & voids',
    value: '—',
    hint: 'No refunds yet',
    icon: ReceiptText,
  },
  {
    label: 'Expenses',
    value: '—',
    hint: 'No expenses yet',
    icon: Wallet,
  },
  {
    label: 'Estimated net profit',
    value: '—',
    hint: 'Awaiting financial data',
    icon: TrendingUp,
  },
]

const capabilities = [
  'Daily sales and refund totals',
  'Gross profit and expense summary',
  'Salary cost and outstanding pay',
  'Low-stock alerts and backup status',
]

export function DashboardPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Overview"
        phase="Phase 8"
        title="Dashboard"
        description="Daily sales, refunds, expenses, gross profit, salary costs and low-stock alerts at a glance."
      />

      <section aria-label="Summary placeholders">
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {placeholderStats.map((stat) => {
            const Icon = stat.icon
            return (
              <li key={stat.label} className="glass-card rounded-xl p-4">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-xs font-medium text-muted-foreground">
                    {stat.label}
                  </p>
                  <span className="flex size-8 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-brand-cyan">
                    <Icon className="size-4" aria-hidden="true" />
                  </span>
                </div>
                <p
                  className="mt-3 text-2xl font-semibold tracking-tight text-foreground"
                  aria-label={`${stat.label}: no data yet`}
                >
                  {stat.value}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">{stat.hint}</p>
              </li>
            )
          })}
        </ul>
      </section>

      <EmptyModuleCard
        icon={LayoutDashboard}
        title="Your workspace shell is ready"
        message="Live figures will populate the dashboard once inventory, POS, expenses and payroll modules are implemented. No data leaves this browser."
      >
        <div className="flex flex-wrap items-center justify-center gap-2">
          <Badge
            variant="outline"
            className="border-white/10 bg-white/[0.03] text-muted-foreground"
          >
            Local-only data
          </Badge>
          <Badge
            variant="outline"
            className="border-white/10 bg-white/[0.03] text-muted-foreground"
          >
            No cloud sync
          </Badge>
        </div>
      </EmptyModuleCard>

      <CapabilityList phase="Phase 8" capabilities={capabilities} />

      <div className="flex flex-wrap gap-3">
        <Link
          to="/pos"
          className="inline-flex items-center gap-1.5 rounded-lg border border-brand-indigo/30 bg-brand-indigo/15 px-3 py-2 text-sm font-medium text-indigo-100 transition-colors hover:bg-brand-indigo/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          Open Point of Sale
          <ArrowUpRight className="size-4" aria-hidden="true" />
        </Link>
        <Link
          to="/inventory"
          className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-white/[0.08] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          Open Inventory
          <ArrowUpRight className="size-4" aria-hidden="true" />
        </Link>
      </div>
    </div>
  )
}

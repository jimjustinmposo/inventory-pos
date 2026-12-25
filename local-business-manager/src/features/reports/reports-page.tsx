import { BarChart3 } from 'lucide-react'
import { ModulePlaceholder } from '@/components/layout/module-placeholder'

export function ReportsPage() {
  return (
    <ModulePlaceholder
      icon={BarChart3}
      eyebrow="Back office"
      phase="Phase 8"
      title="Reports"
      description="Revenue, refunds, COGS, gross profit, operating expenses, payroll and estimated net profit — calculated from authoritative local records."
      emptyTitle="No report data yet"
      emptyMessage="Reports will be calculated from local sales, inventory, expense and payroll data once those modules are implemented."
      capabilities={[
        'Date-range filters for every report',
        'Revenue, refunds, COGS and gross profit shown separately',
        'Expenses, salary expense and actual salary payments',
        'CSV export matching on-screen totals',
      ]}
      note="Sales revenue, COGS, expenses, salary expense and actual salary payments are always reported as separate figures."
    />
  )
}

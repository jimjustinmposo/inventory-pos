import { Wallet } from 'lucide-react'
import { ModulePlaceholder } from '@/components/layout/module-placeholder'

export function ExpensesPage() {
  return (
    <ModulePlaceholder
      icon={Wallet}
      eyebrow="Back office"
      phase="Phase 6"
      title="Expenses"
      description="Track operating expenses by category, vendor, date and paid status — stored in integer minor units."
      emptyTitle="No expenses recorded"
      emptyMessage="Expense records and summaries will appear here starting in Phase 6."
      capabilities={[
        'Expense categories and vendors',
        'Paid / unpaid status tracking',
        'Date, category and vendor filters',
        'Summaries that reconcile with records',
      ]}
      note="Expense corrections will be auditable and never silently overwrite history."
    />
  )
}

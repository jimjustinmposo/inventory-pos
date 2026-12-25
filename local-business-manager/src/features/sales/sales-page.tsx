import { ReceiptText } from 'lucide-react'
import { ModulePlaceholder } from '@/components/layout/module-placeholder'

export function SalesPage() {
  return (
    <ModulePlaceholder
      icon={ReceiptText}
      eyebrow="Operations"
      phase="Phase 5"
      title="Sales & Refunds"
      description="Receipt history with immutable completed sales and linked refund or void records."
      emptyTitle="No receipts yet"
      emptyMessage="Completed sales and linked refunds will appear here once checkout is implemented."
      capabilities={[
        'Paginated, searchable receipt history',
        'Partial and full linked refunds',
        'Restock option with stock movements',
        'Receipt detail view with original totals preserved',
      ]}
      note="Completed sales are never edited or deleted. Refunds and voids are added as linked records."
    />
  )
}

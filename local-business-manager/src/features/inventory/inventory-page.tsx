import { Package } from 'lucide-react'
import { ModulePlaceholder } from '@/components/layout/module-placeholder'

export function InventoryPage() {
  return (
    <ModulePlaceholder
      icon={Package}
      eyebrow="Operations"
      phase="Phase 4"
      title="Inventory"
      description="Products, categories, suppliers, stock receiving, adjustments and an auditable movement ledger."
      emptyTitle="No products yet"
      emptyMessage="Products and stock movements will be managed here starting in Phase 4."
      capabilities={[
        'Product catalogue with SKU and barcode search',
        'Stock receiving and adjustments',
        'Movement ledger for every stock change',
        'Low-stock alerts and stock valuation',
      ]}
      note="Every stock change will create a movement record so displayed stock reconciles with the ledger."
    />
  )
}

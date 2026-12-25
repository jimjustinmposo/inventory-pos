import { ShoppingCart } from 'lucide-react'
import { ModulePlaceholder } from '@/components/layout/module-placeholder'

export function PosPage() {
  return (
    <ModulePlaceholder
      icon={ShoppingCart}
      eyebrow="Operations"
      phase="Phase 5"
      title="Point of Sale"
      description="Keyboard-first checkout with fast product search, a persistent cart, discounts, configurable tax and a clear total."
      emptyTitle="Checkout workspace coming soon"
      emptyMessage="The POS workspace will be built in Phase 5 on top of the inventory and data layers."
      capabilities={[
        'Barcode and SKU search',
        'Persistent cart across reloads',
        'Line and order discounts with configurable tax',
        'Atomic cash checkout with duplicate protection',
      ]}
      note="Checkout will save the sale, line-item snapshots, payment and stock movements in one database transaction."
    />
  )
}

# Data Model — Local Business Manager

All money fields are integers in **minor units** (e.g., fils). All timestamps are ISO-8601 strings (UTC) unless noted. IDs are UUID strings. Dexie schema versions will be added incrementally; every version upgrade preserves data.

## Stores and indexes (target model)

| Store | Purpose | Core fields | Indexes / constraints |
|---|---|---|---|
| `settings` | Key-value configuration & counters | `key`, `value`, `updatedAt` | PK `key` |
| `categories` | Product categories | `id`, `name`, `createdAt` | PK `id`, unique `&name` |
| `suppliers` | Suppliers | `id`, `name`, `phone`, `email`, `notes`, `createdAt` | PK `id`, index `name` |
| `products` | Product catalog & stock balance | `id`, `sku`, `barcode?`, `name`, `categoryId?`, `supplierId?`, `costMinor`, `priceMinor`, `taxRateBps`, `stockQty`, `lowStockThreshold`, `active`, `createdAt`, `updatedAt` | PK `id`, unique `&sku`, unique `&barcode`, index `name`, `categoryId`, `active` |
| `stockMovements` | Auditable stock ledger | `id`, `productId`, `signedQty`, `reason` (`receive`, `sale`, `refund`, `adjustment`, `void`, `initial`), `referenceId?`, `referenceType?`, `note?`, `createdAt`, `unitCostMinor?` | PK `id`, index `productId`, `createdAt`, `[productId+createdAt]`, `referenceId` |
| `sales` | Completed sale header | `id`, `receiptNumber`, `checkoutKey`, `status` (`completed`, `partially_refunded`, `refunded`, `voided`), `subtotalMinor`, `discountMinor`, `taxMinor`, `totalMinor`, `cogsMinor`, `paidMinor`, `changeMinor`, `taxInclusive`, `customerNote?`, `createdAt` | PK `id`, unique `&checkoutKey`, unique `&receiptNumber`, index `createdAt`, `status` |
| `saleItems` | Immutable line snapshots | `id`, `saleId`, `productId`, `sku`, `name`, `qty`, `priceMinor`, `costMinor`, `discountMinor`, `taxRateBps`, `taxMinor`, `lineTotalMinor` | PK `id`, index `saleId`, `productId` |
| `payments` | Payment records (sale payments and refund payouts) | `id`, `saleId?`, `refundId?`, `method` (`cash`, `card_external`, ...), `direction` (`in`, `out`), `amountMinor`, `createdAt` | PK `id`, index `saleId`, `refundId`, `createdAt` |
| `refunds` | Linked refund/void records | `id`, `refundNumber`, `saleId`, `requestKey`, `type` (`refund`, `void`), `reason`, `amountMinor`, `taxMinor`, `restock`, `createdAt` | PK `id`, unique `&requestKey`, unique `&refundNumber`, index `saleId`, `createdAt` |
| `refundItems` | Refund line links | `id`, `refundId`, `saleItemId`, `productId`, `qty`, `priceMinor`, `costMinor`, `discountMinor`, `taxMinor`, `amountMinor` | PK `id`, index `refundId`, `saleItemId`, `productId` |
| `expenseCategories` | Expense categories | `id`, `name`, `active` | PK `id`, unique `&name` |
| `expenses` | Expense records | `id`, `categoryId?`, `vendor`, `description?`, `amountMinor`, `incurredAt`, `status` (`paid`, `unpaid`), `paidAt?`, `createdAt`, `updatedAt`, `voidedAt?` | PK `id`, index `incurredAt`, `status`, `categoryId`, `vendor` |
| `employees` | Employee profiles | `id`, `code`, `name`, `baseSalaryMinor`, `active`, `createdAt`, `updatedAt` | PK `id`, unique `&code`, index `name`, `active` |
| `payrollPeriods` | Pay periods | `id`, `label`, `startDate`, `endDate`, `status` (`open`, `closed`), `createdAt` | PK `id`, index `startDate`, `endDate` |
| `payrollEntries` | Salary obligations per employee/period | `id`, `employeeId`, `periodId`, `entryKey`, `grossMinor`, `deductionsMinor`, `advancesAppliedMinor`, `netMinor`, `note?`, `createdAt` | PK `id`, unique `&entryKey`, index `employeeId`, `periodId` |
| `salaryAdvances` | Advances paid to employee | `id`, `employeeId`, `advanceKey`, `amountMinor`, `date`, `note?`, `createdAt` | PK `id`, unique `&advanceKey`, index `employeeId`, `date` |
| `salaryPayments` | Actual salary payments | `id`, `employeeId`, `payrollEntryId?`, `paymentKey`, `amountMinor`, `date`, `method`, `note?`, `createdAt` | PK `id`, unique `&paymentKey`, index `employeeId`, `payrollEntryId`, `date` |
| `salaryDeductions` | Deduction records | `id`, `employeeId`, `payrollEntryId?`, `deductionKey`, `amountMinor`, `date`, `reason`, `createdAt` | PK `id`, unique `&deductionKey`, index `employeeId`, `payrollEntryId` |
| `auditLog` | Audit trail of mutations | `id`, `action`, `entity`, `entityId`, `meta?`, `createdAt` | PK `id`, index `createdAt`, `entity`, `[entity+entityId]` |

Notes:
- `taxRateBps` stores basis points (e.g., 500 = 5%).
- `products.stockQty` is the materialized balance; `stockMovements.signedQty` is authoritative ledger. Reconciliation checks `stockQty == Σ signedQty` per product.
- `sales.status` transitions only through linked refund records; sale amount fields never mutate.
- `payrollEntries.netMinor = grossMinor − deductionsMinor − advancesAppliedMinor`. Amounts paid are tracked in `salaryPayments`; outstanding = Σ net − Σ payments (attributed per employee/period).
- Settings keys (initial): `businessName`, `businessAddress`, `businessPhone`, `currency` (`AED`), `currencyMinorFactor` (`100`), `defaultTaxRateBps` (`500`), `pricesTaxInclusive` (`false`), `allowNegativeStock` (`false`), `receiptCounter` (per-day map), `lastBackupAt`, `schemaVersion`.

## Versioned schema plan

- **v1** (Phase 3 baseline): `settings`, `auditLog` + core tables needed by later phases may be introduced incrementally per phase via new Dexie versions. Each new version adds stores/indexes non-destructively using `.upgrade()` where data transformation is needed.
- Migration tests seed records at the previous version, open the new version, and assert all records survive and new indexes/fields are populated.
- No auto-reset, no destructive clears. On migration failure, the error propagates and the database is left as-is.

## Backup bundle format (Phase 3)

```json
{
  "format": "local-business-manager-backup",
  "formatVersion": 1,
  "schemaVersion": 1,
  "appVersion": "0.1.0",
  "exportedAt": "2026-01-01T00:00:00.000Z",
  "counts": { "products": 10, "sales": 5 },
  "data": { "settings": [], "products": [], "...": [] }
}
```

Validation: Zod schema check on envelope + each record shape, referential checks where practical (e.g., saleItems.saleId exists, stockMovements.productId exists), counts match array lengths. Checksum optional but recommended (SHA-256 of canonical JSON `data`) for corruption detection.

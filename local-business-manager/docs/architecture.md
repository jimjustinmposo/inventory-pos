# Architecture — Local Business Manager PWA

## 1. Overview

A client-only, offline-first React PWA. Browser-local IndexedDB via Dexie.js is the single source of truth on one workstation/browser profile. There is no server component, no cloud database, no sync, and no telemetry.

```
UI (React + Tailwind + shadcn/ui + Lucide)
   │  components display/collect; forms via React Hook Form + Zod
   ▼
Feature services (pure calculations: money, tax, totals, payroll, reports)
   │
   ▼
Repositories / transactions (Dexie access; multi-store writes in db.transaction)
   │
   ▼
IndexedDB (Dexie schema vN, versioned migrations, audit log, settings)
```

- **Components** display and collect inputs only.
- **Services** own pure calculations and business rules (integer minor-unit math, rounding, totals, reconciliation, CSV).
- **Repositories** own Dexie queries; **transactions** own atomic multi-store writes (`db.transaction('rw', ...)`).
- **Zustand** owns ephemeral UI state (e.g., POS cart draft persisted to localStorage for reload safety, sidebar state, toasts).
- **React Router** owns routes; feature folders under `src/features/`.

## 2. Tech stack and project structure

- React + TypeScript + Vite
- Tailwind CSS + shadcn/ui + Lucide React
- Dexie.js + dexie-react-hooks (IndexedDB)
- React Hook Form + Zod
- Zustand, Recharts, React Router
- vite-plugin-pwa (Phase 2)
- Vitest + React Testing Library + Playwright

```
local-business-manager/
  docs/                 requirements, architecture, data-model, test-plan, phase-log
  public/icons/         PWA icons (192/512 + maskable)
  src/
    app/                app entry, router, providers, error boundary
    components/ui/      shadcn/ui primitives
    components/layout/  app shell: sidebar, header, offline indicator, update prompt
    features/
      dashboard/ pos/ inventory/ sales/ expenses/ employees/ payroll/ reports/ settings/
    db/
      schema.ts         Dexie table typings and schema versions
      migrations.ts     versioned upgrade functions (never destructive)
      repositories/     typed data access per domain
      transactions/     atomic checkout/refund/stock/payroll transactions
    services/           pure business logic (money, tax, receipt numbers, reports, csv, backup)
    styles/             global CSS / design tokens
    tests/              test setup and shared fixtures
  e2e/                  Playwright specs
  vite.config.ts        Vite + Vitest + PWA config
```

## 3. Data layer and migrations

- Dexie database name: `local-business-manager`.
- Schema versions are declared in `src/db/schema.ts`; each upgrade uses `.upgrade(tx => ...)` to add/transform records non-destructively.
- Never call `deleteDatabase`, `db.delete()`, `table.clear()`, `table.bulkDelete()`, or loop over tables clearing them. No auto-reset on schema mismatch/migration error; surface the error and instruct the user to restore from validated backup.
- Stable string/UUID IDs (crypto.randomUUID with fallback) for entities; indexes for common lookups (sku, barcode, name, categoryId, checkoutKey unique, receiptNumber unique, dates, foreign keys).
- Compound indexes for date-range history queries; pagination via offset/limit or cursor on indexed fields.
- All writes that affect stock and money are wrapped in a single Dexie transaction covering all affected stores (e.g., checkout covers `sales`, `saleItems`, `payments`, `stockMovements`, `products`, `auditLog`, `settings` counters).
- Unique index on `sales.checkoutKey` plus an in-transaction existence check guarantees duplicate-submit protection.
- Stock balances: `products.stockQty` (or derived per-product location) is updated in the same transaction as each `stockMovements` insert; reconciliation service verifies `product.stockQty == sum(stockMovements.signedQty)`.
- Completed sales are immutable: never update/delete `sales` financial fields or `saleItems`; refund/void writes new `refunds`/`refundItems` and linked movement records.
- Audit log records key mutations (`action`, `entity`, `entityId`, `createdAt`, optional `meta`).

## 4. Money and rounding

- Integer minor units only (`Minor` type alias; arithmetic in integers or safe integer ratios rounded explicitly).
- `services/money.ts` provides: parse major→minor (string-based, no float drift), format minor→major, allocate discount across lines proportionally with remainder distribution (largest remainder), half-up rounding.
- Line tax = roundHalfUp(postDiscountMinor * rateBps / 10000). Totals are sums of line values; order-level tax = sum of line tax.

## 5. Critical transactions

### Checkout (`db/transactions/checkout.ts`)
1. Validate cart & payment; compute totals via pure service.
2. Open one `db.transaction('rw', [sales, saleItems, payments, stockMovements, products, auditLog, settings], ...)`.
3. Check `checkoutKey` uniqueness; if duplicate, return existing sale (idempotent) rather than double-writing.
4. Re-read each product inside the transaction; recheck stock policy (block negative unless explicitly allowed); verify price/cost snapshot rules.
5. Insert sale (status `completed`), saleItems (price/cost/discount/tax/qty snapshots), payment, stockMovements (negative qty per item), update product stock, audit log, increment receipt counter atomically.
6. Any thrown error aborts the whole transaction (no partial writes).

### Refund (`db/transactions/refund.ts`)
1. Open transaction covering sales, saleItems, refunds, refundItems, stockMovements, products, payments (if cash-out recorded), auditLog, settings.
2. Validate refundable quantities against prior refunds for each sale item.
3. Insert refund + refundItems; optionally restock via positive stockMovements; update original sale status via linked record semantics; never delete history.
4. Idempotency via unique refund request key.

### Stock receiving / adjustment
- Transaction covering products, stockMovements, auditLog; movement signedQty; product balance updated atomically; invalid qty rejected.

### Payroll postings
- Salary entries, advances, deductions, payments each separate records; unique idempotency keys prevent duplicate postings; outstanding = net − paid; transaction covers payroll entries/payments/audit log.

## 6. Backup & restore

- Export: full JSON bundle with `schemaVersion`, `exportedAt`, `appVersion`, per-table record arrays, and a checksum/integrity summary. No network.
- Restore: parse & validate against Zod schema first (version, structure, referential sanity, checksum). Require explicit user confirmation (including a dry-run summary in a temporary validation database or in-memory validation). Apply inside a single Dexie transaction; on any error abort so existing data stays intact.
- "Test restore" validates a backup file without touching the app database.
- Persistent storage (`navigator.storage.persist()`) requested when available; show `navigator.storage.estimate()` usage and warnings.

## 7. PWA shell

- `vite-plugin-pwa` with `registerType: 'prompt'` (safe update prompt; never auto-reload during work), Workbox precache of app shell assets. Runtime caching not needed for business data (local only).
- Manifest: `display: standalone`, icons 192/512 + maskable, theme/background dark charcoal.
- Offline-ready indicator driven by online/offline events + service worker ready state.
- No external font/CDN dependencies required at runtime (bundle fonts or use system stack) so offline shell renders fully.

## 8. UI architecture

- App shell: accessible sidebar navigation, header with business name, offline-ready badge, storage/backup indicator, update prompt.
- CSS variables/design tokens for dark glass theme; Tailwind utility classes; shadcn/ui primitives customized to theme.
- Motion respects `prefers-reduced-motion`.
- Tablet & 1366×768 responsive breakpoints; sidebar collapses to drawer on narrow widths.

## 9. Risks and mitigations

| Risk | Mitigation |
|---|---|
| Browser data eviction / user clearing site data | Request persistent storage; visible backup reminders; tested validated restore |
| Duplicate checkout from double-click/multi-tab | Unique `checkoutKey`, in-transaction existence check; disabled busy state; idempotent return |
| Partial writes on failure | Single Dexie transaction per critical write; rollback on error |
| Float money errors | Integer minor units; string parsing; explicit half-up rounding |
| Migration data loss | Versioned `.upgrade()` only; tests with seeded previous-version records; no auto-reset |
| Corrupt backup overwriting data | Validate first (Zod + checksum), explicit confirmation, transactional apply, abort on error |
| Service worker serving stale/mid-update | Prompt-based update; user-triggered reload |
| Performance with realistic data | Indexed queries, date-range compound indexes, memoized selectors, pagination, avoid full scans per render |

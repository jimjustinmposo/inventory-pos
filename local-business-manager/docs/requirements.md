# Requirements — Local Business Manager PWA

## 1. Purpose

Local Business Manager is a fast, offline-first, installable web application (PWA) for a **single workstation / single browser profile**. It manages point of sale (POS), sales and refunds, inventory, expenses, employee salary tracking, and reports.

The first release has **no cloud backend, no server database, no sync, and no telemetry**. All business data is stored locally in the browser's IndexedDB (via Dexie.js).

## 2. Scope (first release)

| Module | In scope |
|---|---|
| Dashboard | Daily sales, refunds, expenses, gross profit, salary costs, low-stock alerts, storage/backup status |
| Inventory | Products, categories, suppliers, SKU/barcode search, cost/selling prices, stock receiving, adjustments, movement ledger, low-stock thresholds |
| POS | Keyboard-first product search, cart, line/order discounts, configurable tax, cash checkout, receipts, sales history, linked refunds/voids |
| Expenses | Categories, vendor, amount, date, paid/unpaid status, filters, summaries, auditable corrections |
| Employees & Salary | Employee profiles, pay periods, salary entries, advances, deductions, payments, outstanding balances |
| Reports | Revenue, refunds, COGS, gross profit, operating expenses, payroll expense, actual salary payments, estimated net profit, stock valuation, CSV export |
| Settings | Business details, currency, tax configuration, local backup/restore, storage status, audit log |
| PWA | Installable manifest, 192/512 icons including maskable, offline app shell, offline-ready indicator, safe update prompt |

Out of scope for the first release (Phase 10 optional): receipt printers, barcode hardware testing, purchase orders, stocktake, cashier shifts, light theme, multi-device sync.

## 3. Users and operating assumptions

- One workstation, one browser profile, one business.
- Browser-local roles are **not** a strong security boundary; OS account protection and exported-backup protection are the real controls.
- Data does not sync between devices or browser profiles. Changing origin/profile or clearing site data removes data unless restored from a validated backup.
- Installed PWA persistence is best-effort; persistent storage is requested when supported, and visible backup reminders are shown.
- Salary tracking is **not** a certified payroll or statutory compliance product.

## 4. Resolved design decisions

| Question | Decision |
|---|---|
| Currency & minor units | Configurable currency; default **AED** with **fils** (2 decimal places, factor 100). All money stored as integer minor units. |
| Rounding rule | Half-up to nearest minor unit, applied per line for tax and discount allocations; totals are sums of rounded line values. |
| Tax model | Configurable tax rates (default 5% VAT, can be set to 0 / disabled). Prices are tax-exclusive by default; tax-inclusive mode is a per-sale/setting option. Tax computed on post-discount line amount, rounded half-up per line. |
| Negative stock policy | **Block by default** at checkout when insufficient stock exists (rechecked inside the transaction). A setting `allowNegativeStock` may relax this for checkout/adjustments with a warning; default `false`. Receiving stock always increases. |
| Receipt numbering | Sequential per workstation: `R-YYYYMMDD-NNNNNN`; refunds `REF-YYYYMMDD-NNNNNN`; voids linked to original receipt. Numbers generated inside the checkout/refund transaction and never reused. |
| Refund / void rules | Completed sales are immutable. Refunds create new linked records (`refunds`, `refundItems`) with quantities, amounts, reason, and restock flag; void is a full-value refund record referencing the original sale. Original sale status may change to `refunded`/`partially_refunded`/`voided` only via a linked record; totals of the original stay intact. |
| Payroll cadence & rules | Configurable pay periods (default monthly) with start/end dates. Each salary entry stores gross, deductions, advances applied, net (gross − deductions − advances applied). Advances and payments are separate records; amounts owed (net) are kept separate from amounts paid. No statutory tax/social-insurance claims. |
| Browser support | Current evergreen Chromium desktop (Chrome/Edge) as primary installable target; Firefox and Safari desktop supported for browser use within Baseline widely-available web APIs. Test viewports 1366×768 and tablet (~768–1024 px). |

## 5. Business correctness requirements (non-negotiable)

1. Money is stored as integer minor units with explicit rounding rules (no floating-point money math).
2. Sale line items snapshot price, cost, discount, tax, and quantity at checkout.
3. Checkout saves sale, items, payment, and stock movements **atomically in ONE Dexie transaction** covering all affected stores.
4. Unique checkout keys prevent duplicate checkout; stock is rechecked inside the transaction.
5. Completed sales are immutable; refunds/voids are linked records, never deletions.
6. Every stock change creates an auditable movement; stock balances reconcile with the movement ledger.
7. Sales revenue, COGS, gross profit, expenses, salary expense, and actual salary payments are reported separately.
8. Salary advances, deductions, obligations, and payments stay separate; no statutory payroll compliance claims.
9. Common searches are indexed; history is paginated; schema upgrades are versioned and tested with existing records.
10. No destructive database operations in app code: no `indexedDB.deleteDatabase()`, `db.delete()`, `table.clear()`, `table.bulkDelete()`, or full-table clears. Migrations preserve records. Backup restore validates first, requires explicit confirmation, and leaves existing data intact on failure.
11. Backup export/restore is available locally; persistent storage is requested when supported; storage warnings are visible.

## 6. Offline / PWA requirements

- Production build (`pnpm build && pnpm preview`) installs as a standalone PWA and launches offline after initial caching.
- Service worker caches the app shell; no business data is sent over the network.
- Offline-ready indicator shown; safe update prompt (user-triggered reload on new service worker) without auto-reloading mid-transaction.
- Manifest includes name, short_name, start_url, display `standalone`, theme/background colors, and 192/512 icons plus maskable variants.

## 7. UX requirements

- Premium dark glass UI: charcoal/navy base, subtle indigo/cyan accents, thin borders, translucent sidebar/cards; blur used sparingly (no full-screen blur or decorative animation loops).
- POS is keyboard-first: fast search, large totals, persistent cart, clear checkout, visible focus indicators.
- Accessible contrast, semantic landmarks, labeled controls, reduced-motion support, readable data tables, responsive at 1366×768 and tablet widths.

## 8. Security and local-data limits

- Browser-only role checks are convenience only, not a security boundary.
- Protect the OS account and exported backup files; backups contain full business data in plain JSON unless the user encrypts the file externally.
- Avoid incognito/private mode for real data.
- Storage eviction / site-data clearing can destroy data; persistent storage is requested where supported and users are prompted to keep periodic backups.
- No network transmission of business data; no analytics/telemetry.

## 9. Acceptance criteria (overall release)

- All modules implemented per the phase roadmap (`docs/PLAN.md`).
- `pnpm run verify` passes (typecheck, production build, unit tests); Playwright E2E passes for required flows.
- Production PWA installs, launches standalone, reloads offline, and runs complete workflows offline.
- Backup export/restore drill passes; corrupt backups are rejected; restore failure leaves data intact.
- Checkout/refund/stock/payroll/report totals reconcile against controlled fixture data.
- No destructive DB operations; versioned migrations preserve existing records.
- `docs/phase-log.md` records each completed phase with checkpoint commits.

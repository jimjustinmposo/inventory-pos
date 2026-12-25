# Test Plan — Local Business Manager PWA

## Test layers

| Layer | Tooling | Scope |
|---|---|---|
| Unit | Vitest | Pure services: money parsing/formatting/rounding, discount allocation, tax calcs, receipt numbers, refund eligibility, payroll math, report aggregation, CSV export, backup validation, Zod schemas |
| Component | Vitest + React Testing Library + jest-dom | UI primitives, layout navigation, forms validation, empty/loading/error states, accessibility basics (labels, roles, keyboard) |
| Integration (DB) | Vitest + fake-indexeddb (isolated uniquely named test DB) | Repositories, Dexie transactions (checkout atomicity, rollback, duplicate checkout key, stock reconciliation, refund links, migrations preserving records, backup/restore failure safety) |
| E2E | Playwright | Full workflows: navigation shell, PWA install/offline (production preview), POS checkout + refund, backup export/restore, offline operation, responsive 1366×768 + tablet |

Test DBs in integration tests must be isolated, uniquely named, and only deleted at the end of that test (allowed exception). Never touch the app database name in tests.

## Per-phase test coverage

### Phase 0 — Docs & skeleton
- Smoke test: app placeholder renders without crashing.
- `pnpm run verify` runs typecheck + production build + unit tests.

### Phase 1 — Foundation & glass UI
- Layout renders sidebar/header/navigation; routes render module placeholders.
- Keyboard focus visibility, accessible nav landmark, skip-to-content link.
- Smoke tests for routing (React Router) and reduced-motion CSS presence.

### Phase 2 — PWA install & offline shell
- Manifest fields (name, standalone, icons 192/512 + maskable) validated; service worker registered in production build.
- Playwright production preview: load app, wait for SW ready, go offline, reload → app shell renders.
- Update prompt behavior tested (new SW triggers prompt, no auto-reload).

### Phase 3 — IndexedDB & backup baseline
- Migration tests: seed old-version records (via raw Dexie version), upgrade to new version, assert records preserved.
- Backup export contains all stores/counts + schemaVersion; corrupt/tampered backup rejected by validation.
- Restore validation failure leaves existing data unchanged; confirmed valid restore replaces/applies transactionally.
- Persistent storage request called when supported; storage estimate displayed; no destructive DB API usage (also grep-based guard test).

### Phase 4 — Inventory
- Product CRUD validation (duplicate SKU/barcode, non-negative prices, required fields).
- Receiving and adjustment create movements and update stock atomically.
- Invalid quantity rejected; negative stock blocked unless setting allows; reconciliation `stockQty == Σ movements` across fixtures.
- Search by SKU/barcode/name; low-stock alert threshold.
- Offline persistence (reload retains data).

### Phase 5 — POS & sales
- Money/tax/discount unit tests including rounding half-up and remainder allocation.
- Checkout happy path: sale, saleItems snapshots, payment, stock movements in one transaction; totals & change correct.
- Double-submit/duplicate checkoutKey returns existing sale, no duplicate writes.
- Failure injection (e.g., stock shortage/forced error) rolls back all writes (no partial sale/movements).
- Stock recheck inside transaction: concurrent stock change prevents oversell when not allowed.
- Refund partial/full: linked records, refundable qty limits, optional restock movements, sale immutable, void flow.
- Receipt history pagination/search; receipts immutable.

### Phase 6 — Expenses
- CRUD, filters by date/status/category/vendor, paid/unpaid transitions.
- Summaries reconcile with records; void/correction auditable; integer minor units.
- Regression: POS/inventory tests still pass.

### Phase 7 — Salary tracking
- Employee CRUD, period management, entry calculation (gross − deductions − advances = net).
- Advances/payments/deductions separate records; duplicate posting keys rejected; outstanding balance = net − paid.
- Offline persistence; no statutory compliance claims in UI copy.

### Phase 8 — Dashboard & reports
- Controlled fixture dataset with known totals: revenue, refunds, COGS, gross profit, expenses, payroll expense, actual salary payments, estimated net profit, stock valuation.
- Date filter boundaries (inclusive start, exclusive/inclusive end defined), CSV export matches on-screen totals.
- Performance: queries avoid full scans; sample realistic data volume renders within budget.

### Phase 9 — Hardening & release
- Full unit/integration/E2E regression.
- Multi-tab duplicate checkout guard; SW update flow; storage warnings/backup reminders; keyboard accessibility pass.
- Production PWA on localhost/HTTPS: install, standalone, offline reload, complete workflows offline.

## Test data rules

- Use fictional data only (e.g., "Test Widget", "Demo Employee"). Never real customer or employee salary data.
- Fixtures live in `src/tests/fixtures/` with deterministic IDs/values for reconciliation assertions.

## Commands

- `pnpm run verify` — `tsc --noEmit && vite build && vitest run`
- `pnpm run test` — `vitest run`
- `pnpm run e2e` — Playwright (added when E2E specs are introduced, Phase 2+)

## Acceptance for every phase

- `pnpm run verify` passes from `local-business-manager/` (and root delegation).
- Phase-specific E2E passes where required.
- No skipped/deleted tests to force green.
- `docs/phase-log.md` updated; checkpoint commit created.

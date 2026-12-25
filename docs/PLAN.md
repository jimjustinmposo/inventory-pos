# PLAN — Local Business Manager: Installable Web App (PWA)

> Authored from the master specification `docs/LOCAL_BUSINESS_SYSTEM_PWA_OPENCODE_GUIDE.md`.
> Workers: this file is authoritative over chat history. Follow it phase by phase.

## Goal

Build a fast, offline-first, installable web application (PWA) for a single workstation/browser profile that manages POS, sales, expenses, inventory, employee salary tracking, and reports, with a premium glass-style UI. First release has no cloud database or synchronization.

- App root: `local-business-manager/`
- Stack: React + TypeScript + Vite, Tailwind CSS + shadcn/ui + Lucide React, Dexie.js + dexie-react-hooks (IndexedDB), React Hook Form + Zod, Zustand, Recharts, React Router, vite-plugin-pwa, Vitest + React Testing Library + Playwright, pnpm.
- Not using: Tauri, Electron, SQLite, Cloudflare D1, Supabase, Firebase, cloud sync, or any server database.

## Definition of Done

1. `local-business-manager/` contains the complete PWA per the master guide, with all modules: Dashboard, Inventory, POS, Sales/Refunds, Expenses, Employees/Salary, Reports, Settings/Backup.
2. `pnpm run verify` passes from `local-business-manager/` (TypeScript typecheck + production `vite build` + Vitest unit tests; Playwright E2E for required flows).
3. `pnpm build && pnpm preview` produces an installable, offline-capable PWA: manifest, 192/512 maskable icons, service worker app-shell caching, offline-ready indicator, safe update prompt.
4. Backup export/restore with validation and explicit confirmation is implemented and tested; persistent storage is requested when supported; storage warnings are visible.
5. All business correctness requirements below are enforced and covered by tests.
6. `docs/phase-log.md` records every completed phase; git checkpoint commits exist for each phase.
7. Production PWA verified on localhost/HTTPS: install, standalone launch, offline reload, update prompt, and complete workflows with the network disconnected.

## Non-negotiable invariants

- Money is stored as integer minor units (e.g., fils) with explicit rounding rules.
- Sale line items snapshot price, cost, discount, tax, and quantity at checkout.
- Checkout saves sale, items, payment, and stock movements atomically in ONE Dexie transaction across all affected stores.
- Unique checkout keys prevent duplicate checkout; stock is rechecked inside the transaction.
- Completed sales are immutable; refunds/voids are linked records, never deletions of history.
- Every stock change creates an auditable movement; stock balances reconcile with the movement ledger.
- Sales revenue, COGS, gross profit, expenses, salary expense, and actual salary payments are reported separately.
- Salary advances, deductions, obligations, and payments stay separate; no statutory payroll compliance claims.
- Index common searches, paginate history, and test schema upgrades with existing records.

## No destructive database operations (hard rule)

- NEVER delete, drop, clear, reset, or recreate the IndexedDB database or its object stores in app code.
- NEVER call `indexedDB.deleteDatabase()`, `db.delete()`, `table.clear()`, `table.bulkDelete()`, or clear all tables in app code.
- Only an isolated, uniquely named temporary test database inside a test may be deleted, at the end of that test.
- Migrations are versioned and must preserve existing records; never auto-reset on schema mismatch or migration error.
- Backup restore validates first, requires explicit confirmation, and must leave existing data intact if restore fails.
- No destructive shell/git commands (`rm -rf`, `git reset --hard`, `git clean -fd`, force push) without explicit user approval.

## Verification contract

- From the repo root, `pnpm run verify` delegates to `pnpm --dir local-business-manager run verify`.
- `local-business-manager/package.json` must define `"verify"` running typecheck + production build + unit tests, e.g. `"verify": "tsc --noEmit && vite build && vitest run"`.
- Add Playwright E2E for checkout, refunds, backup/restore, and offline/PWA flows where the phase requires them.
- Never weaken or delete tests to make verification pass.
- Iteration limit: `ralph --max-iterations 30` (loop runs one phase at a time; `<promise>COMPLETE</promise>` signals the current phase is done).

## Persistent progress tracking

- Update `local-business-manager/docs/phase-log.md` after every phase with: date, phase, changes, tests run, results, follow-ups.
- Ralph Wiggum loop runtime state lives in `.ralph/` (git-ignored): `ralph-loop.state.json`, `ralph-history.json`, `ralph-context.md`, and `ralph-tasks.md` when using `--tasks`.
- After each completed phase, create a git checkpoint commit: `git add -A && git commit -m "checkpoint: Phase N — <short summary>"`.

## Milestones

### Phase 0 — Requirements and architecture (docs only)

- Create `local-business-manager/docs/requirements.md`, `docs/architecture.md`, `docs/test-plan.md` (and `docs/data-model.md` if useful).
- Specify single-workstation installable offline PWA with browser-local IndexedDB, POS, inventory, expenses, salary tracking, reports.
- Document tax, receipt, refund, negative-stock, and payroll assumptions, security limits, and acceptance criteria.
- Also set up the Vite React TypeScript project skeleton in `local-business-manager/` and a `verify` script so the verification contract can run (no feature CRUD yet).
- Acceptance: docs exist; `pnpm run verify` runs (typecheck/build/tests pass on the starter); no business features implemented.

### Phase 1 — Foundation and glass UI

- Configure React TypeScript Vite, Tailwind, shadcn/ui, `@/` aliases, global CSS, routing, Zustand.
- Build premium dark glass UI shell: accessible sidebar, header, routing, empty module pages.
- Add typecheck, build, test scripts and basic smoke tests.
- Acceptance: clean build, usable 1366×768 layout, navigation works; no database CRUD yet.

### Phase 2 — PWA install and offline shell

- Add vite-plugin-pwa, manifest, 192/512 icons including maskable, offline app-shell caching, offline-ready status, safe update prompt.
- Test production build on localhost/HTTPS: install, standalone launch, offline reload, update behavior.
- Acceptance: installed app launches offline after initial caching; no cloud sync.

### Phase 3 — IndexedDB and backup baseline

- Typed Dexie stores, indexes, versioned schema upgrades, repositories, local storage status.
- Validated backup export and restore with explicit confirmation and separate test restore; request persistent storage; warn about site-data clearing/eviction.
- Test reload, restart, and upgrade persistence; corrupt backups rejected.
- Acceptance: backup/restore drill passes; existing records survive reload/migration; no destructive DB operations.

### Phase 4 — Inventory

- Products, categories, suppliers, SKU/barcode search, stock receiving, adjustments, movement ledger, low-stock alerts.
- Transactional updates and audit history.
- Tests: duplicate SKU, invalid quantity, negative-stock policy, reconciliation, offline persistence.
- Acceptance: displayed stock reconciles with movement history.

### Phase 5 — POS and sales

- Keyboard-first POS, product search, cart, discounts, tax, cash checkout, receipt history, linked refunds.
- Commit sale, items, payment, and stock movements atomically in Dexie; recheck stock inside the transaction; unique checkout keys.
- Tests: double-submit, rollback, refunds, offline operation.
- Acceptance: checkout and refund totals/stock reconcile; no partial transactions.

### Phase 6 — Expenses

- Expense categories and records with date, vendor, amount, paid/unpaid status, filters, summaries; integer minor units; auditable corrections.
- Tests: totals and persistence; do not alter working POS/inventory behavior.
- Acceptance: expense summaries reconcile with records.

### Phase 7 — Salary tracking

- Employees, pay periods, salary entries, advances, deductions, payments, outstanding balances.
- Amounts owed separate from amounts paid; prevent duplicate postings; auditable history; no statutory compliance claims.
- Tests: calculations and offline persistence.
- Acceptance: gross, net, paid, and outstanding amounts reconcile.

### Phase 8 — Dashboard and reports

- Dashboard and reports from authoritative Dexie data, date filters, CSV export.
- Separate revenue, refunds, COGS, gross profit, expenses, payroll, estimated net profit.
- Use realistic fixture data to verify totals and performance; avoid full-database scans on every render.
- Acceptance: all report figures match controlled fixture records.

### Phase 9 — Hardening and release

- Review local browser-data security limits, backup reminders, storage warnings, migration safety, multi-tab duplicate checkout, service-worker update behavior, keyboard accessibility, performance with realistic data.
- Build and verify the production PWA on HTTPS: install, disconnect network, test complete workflows.
- Acceptance: full regression, install, offline, and recovery checks pass; no cloud services.

### Phase 10 — Optional later (out of scope for first release)

Receipt printers, barcode hardware testing, purchase orders, stocktake, cashier shifts, light theme. Multi-computer shared records require a new architecture.

## Open questions to resolve in Phase 0 docs

- Default currency and minor-unit precision (e.g., fils vs cents).
- Tax configuration model (rates, inclusive/exclusive, rounding).
- Negative-stock policy (block vs allow with warning).
- Receipt numbering scheme and refund/void rules.
- Payroll period cadence and deduction/advance rules.
- Browser support/Baseline target for the PWA.

Record decisions in `local-business-manager/docs/requirements.md` and `NOTES_AND_LEARNINGS.md`; do not block the loop on these unless they prevent implementation.

## Model and tooling notes

- Loop runner: `@th0rgal/ralph-wiggum` (`ralph` CLI, requires Bun) driving OpenCode. Example:
  `ralph --prompt-file docs/RALPH_PROMPT.md --max-iterations 30 --model opencode/deepseek-v4.1-flash-free`
- Model: DeepSeek V4.1 Flash 1214 (`opencode/deepseek-v4.1-flash-free`), also set as the default model in `opencode.json`.
- Use `modern-web-guidance` skill, Context7, `google-developer-knowledge` MCP, and `chrome-devtools` MCP as described in `AGENTS.md`.
- Use fictional test data only; never real customer/employee salary data.

# Local Business Manager: Installable Web App (PWA)
## Recommended stack and OpenCode phase-by-phase vibe coding guide

**Goal:** A fast, offline-first, installable web application for POS, sales, expenses, inventory and employee salary tracking, with a simple premium glass-style UI. **First release:** one workstation/browser profile, no cloud database or synchronization.

## 1. Chosen technology

| Layer | Choice |
|---|---|
| App | React + TypeScript + Vite |
| Installable offline app | Progressive Web App (PWA), `vite-plugin-pwa` |
| Local database | IndexedDB, managed with Dexie.js + dexie-react-hooks |
| UI | Tailwind CSS + shadcn/ui + Lucide React |
| Forms | React Hook Form + Zod |
| UI state | Zustand |
| Charts | Recharts |
| Routing | React Router |
| Tests | Vitest + React Testing Library + Playwright |
| Coding assistant | **OpenCode** in VS Code terminal |
| Version control | Git; package manager: pnpm |

**Not using:** Tauri, Electron, SQLite, Cloudflare D1, Supabase, Firebase, cloud sync, or a server database. The browser stores the business data locally in IndexedDB. The PWA can be installed through a supported browser, but this is not a traditional `.exe` installer.

## 2. Selected FREE OpenCode models

| Role | Model | Purpose |
|---|---|---|
| **PLAN** | **DeepSeek V4.1 Flash 1214** | Requirements, architecture, database and phase plans |
| **UI / Design** | **Nemotron 3.5 Super VL** | Visual layout ideas, screenshot review, glassmorphism polish |
| **CODE / Build** | **DeepSeek V4.1 Flash 1214** | Implement React, TypeScript, Dexie and PWA |
| **Debugging** | **DeepSeek V4.1 Flash 1214** | Errors, regressions, calculations |
| **Quick coding fallback** | **MiMo-V2.6-Flash** | Small isolated changes |

These are the project's chosen models, not a guarantee of benchmark superiority. Free model availability and limits can change. Use `/models` inside OpenCode to select the matching Free variant; use `opencode models` to inspect exact provider/model IDs before putting them into configuration. Never guess an ID from a display name.

### OpenCode workflow
1. Run `opencode` in the project directory.
2. Select **DeepSeek V4.1 Flash 1214** and the **Plan** agent. Ask for an implementation plan and tests before editing.
3. Switch to **Build** with **DeepSeek V4.1 Flash 1214** to implement one approved phase.
4. Switch to **Nemotron 3.5 Super VL** for screenshot-based UI review. Return to DeepSeek for coding and testing.
5. Use DeepSeek for debugging; MiMo-V2.6-Flash only for small fallback changes.
6. After each phase, test, inspect changes, commit to Git and update `docs/phase-log.md`.

OpenCode supports project-level configuration and agent-specific models. Follow its installed-version schema if creating `opencode.json` or custom agents. Avoid putting real customer or employee salary data into hosted free-model prompts.

## 3. PWA behavior and local data risks

- A manifest and service worker make the web app installable and cache its app shell for offline operation.
- The initial deployment and installation normally use an HTTPS website; localhost is suitable for development.
- All sales, inventory, expense and salary records remain in browser-local IndexedDB; no business-data network calls.
- **Each browser profile, device and website origin has its own data.** This version does not share data between cashier devices.
- Clearing browser site data, changing website origin/profile, or browser storage eviction may delete records. Installing a PWA does not remove these risks.
- Request persistent storage when supported; provide visible backup reminders, export/import, integrity validation and a tested restore procedure **before real use**.
- Avoid using incognito/private mode for production records.
- Browser-only role restrictions are not strong security boundaries. Protect the OS account and exported backups. Payroll tracking is not a certified payroll/compliance product.

## 4. Core modules

1. **Dashboard:** Daily sales, refunds, expenses, gross profit, salary costs, low-stock alerts.
2. **Inventory:** Products, SKU/barcode, categories, suppliers, cost/selling prices, stock-in and adjustments, movement history.
3. **POS:** Fast search/barcode entry, cart, discounts, configurable taxes, checkout, receipts, refunds, sales history.
4. **Expenses:** Categories, vendor, amount, date, status, filters and summaries.
5. **Employees and salary:** Profiles, pay periods, advances, deductions, salary due, payments, outstanding balances.
6. **Reports:** Revenue, COGS, gross profit, operating expenses, payroll, estimated net profit, stock valuation, CSV export.
7. **Settings:** Business details, currency, tax configuration, local backup/restore, storage status and audit log.

## 5. Business correctness requirements

- Money stored as **integer minor units** (for example fils), with explicit rounding rules.
- Sale line items snapshot price, cost, discount, tax and quantity at checkout.
- Checkout atomically saves sale, items, payment and stock movements in **one Dexie transaction** covering all affected stores.
- Prevent duplicate checkout with unique checkout keys and recheck stock within the transaction.
- Keep completed sales immutable; use linked refund/void records rather than deleting history.
- All stock changes create auditable movements; reconcile stock balances with the ledger.
- Distinguish sales revenue, COGS, gross profit, expenses, salary expense and actual salary payments.
- Keep salary advances, deductions, obligations and payments separate.
- Index common searches, paginate history and test schema upgrades with existing records.
- Configure local tax/payroll assumptions explicitly and obtain professional compliance review before production use.

## 6. Premium glass UI rules

- Dark charcoal/navy base, subtle indigo/cyan accents, thin borders, translucent sidebar and cards.
- Use blur sparingly to preserve speed; no expensive full-screen blur or decorative animation loops.
- POS prioritizes keyboard input, fast search, large totals, persistent cart and clear checkout.
- Accessible contrast and focus indicators, reduced-motion support, readable data tables and responsive layouts.
- Test at 1366x768 and tablet widths; use realistic inventory and transaction counts for performance checks.

## 7. Windows setup in PowerShell

Install Node.js compatible with the current Vite/PWA plugin, pnpm, Git, VS Code and OpenCode. Verify:

```powershell
node --version
pnpm --version
git --version
opencode --version
```

Create the app:

```powershell
pnpm create vite@latest local-business-manager --template react-ts
cd local-business-manager
pnpm install
pnpm dev
```

Confirm the starter app works at the localhost URL Vite prints. Then add dependencies:

```powershell
pnpm add dexie dexie-react-hooks zustand zod react-hook-form @hookform/resolvers react-router-dom recharts lucide-react
pnpm add -D vite-plugin-pwa vitest @testing-library/react @testing-library/jest-dom jsdom @playwright/test
pnpm add tailwindcss @tailwindcss/vite
```

Have OpenCode follow the **current shadcn/ui Vite Existing Project** instructions to configure Tailwind, `@/` aliases in Vite/TypeScript and global CSS, then run:

```powershell
pnpm dlx shadcn@latest init
pnpm dlx shadcn@latest add button card input dialog table badge select tabs dropdown-menu
```

Configure `vite-plugin-pwa` with an app manifest, 192/512px icons (including maskable), `display: standalone`, offline app-shell caching, offline-ready indication and safe update prompt. Validate using a production build (`pnpm build`, `pnpm preview`) and browser offline tests, not just dev mode.

## 8. Suggested folders

```text
local-business-manager/
  docs/
    requirements.md
    architecture.md
    data-model.md
    test-plan.md
    phase-log.md
  public/icons/
  src/
    app/
    components/ui/
    components/layout/
    features/dashboard/
    features/pos/
    features/inventory/
    features/sales/
    features/expenses/
    features/employees/
    features/payroll/
    features/reports/
    features/settings/
    db/schema.ts
    db/migrations.ts
    db/repositories/
    db/transactions/
    services/
    styles/
    tests/
  e2e/
  vite.config.ts
```

React components display and collect inputs; services own calculations; repositories own Dexie access; critical multi-store writes are transactional.

## 9. IndexedDB data model

Plan versioned Dexie object stores and indexes for:

| Store | Core fields |
|---|---|
| products | id, sku, barcode, name, categoryId, costMinor, priceMinor, active |
| categories / suppliers | id, name, contact as appropriate |
| stockMovements | id, productId, signedQty, reason, referenceId, createdAt |
| sales | id, receiptNumber, checkoutKey, status, subtotalMinor, discountMinor, taxMinor, totalMinor, createdAt |
| saleItems | id, saleId, productId, qty, priceMinor, costMinor, taxMinor, discountMinor |
| payments | id, saleId, method, amountMinor, createdAt |
| refunds / refundItems | original sale/item references, quantities, amountMinor, restock, reason |
| expenseCategories / expenses | category, vendor, amountMinor, incurredAt, status |
| employees | id, code, name, baseSalaryMinor, active |
| payrollPeriods / payrollEntries | dates, employeeId, grossMinor, deductionsMinor, netMinor |
| salaryAdvances / salaryPayments | employee or payroll reference, amountMinor, date |
| auditLog | id, action, entity, entityId, createdAt |
| settings | key, value |

Define uniqueness, required fields, indexes and migration tests before CRUD. Avoid silently resetting IndexedDB during schema upgrades.

## 10. Universal OpenCode prompt

Paste this before **each phase**, followed by the phase-specific prompt:

```text
Build an installable offline-first WEB APP (PWA), not Tauri/Electron.
Use React, TypeScript, Vite, Tailwind, shadcn/ui, Dexie + IndexedDB,
and vite-plugin-pwa. No cloud backend, remote database, telemetry or sync.
Read this guide and inspect the current repository before editing.
Work ONLY on the requested phase. First give a concise plan with affected
files, data migrations, risks, acceptance criteria and test cases.
Preserve all working features and behavior. Avoid unrelated refactoring.
Never silently delete, reset or overwrite existing IndexedDB data.
Keep money in integer minor units and checkout/stock writes atomic.
Do not claim local browser roles provide strong access security.
Use fictional test records, not real personal or salary data in prompts.
Run typechecks, build and relevant tests; report what changed, what passed,
what failed and what remains unresolved. Stop after the requested phase.
```

## 11. Phase-by-phase OpenCode prompts

### Phase 0: Requirements and architecture (DeepSeek, Plan)

```text
Phase 0 only. Inspect the project and create docs/requirements.md,
docs/architecture.md and docs/test-plan.md. Specify a single-workstation
installable offline PWA with browser-local IndexedDB, POS, inventory,
expenses, salary tracking and reports. Document tax, receipt, refund,
negative-stock and payroll assumptions, security limits and acceptance
criteria. Do not implement features yet.
```
**Exit:** MVP scope and business rules documented.

### Phase 1: Foundation and glass UI (DeepSeek Build; Nemotron UI review)

```text
Phase 1 only. Configure React TypeScript Vite, Tailwind and shadcn/ui.
Build a premium dark glass UI shell with accessible sidebar, header,
routing and empty module pages. Add typecheck, build, test scripts and
basic smoke tests. No database CRUD yet. Preserve performance.
```
**UI review with Nemotron:** Review screenshots for spacing, hierarchy, contrast, glass effect and POS usability. Recommend scoped improvements, then let DeepSeek implement them.
**Exit:** clean build, usable 1366x768 layout, navigation works.

### Phase 2: PWA install and offline shell (DeepSeek)

```text
Phase 2 only. Add vite-plugin-pwa, manifest, icons, offline app-shell
caching, offline-ready status and a safe update prompt. Test production
build on localhost/HTTPS, install, standalone launch, offline reload
and update behavior. Do not add any cloud sync.
```
**Exit:** installed app launches offline after initial caching.

### Phase 3: IndexedDB and backup baseline (DeepSeek)

```text
Phase 3 only. Implement typed Dexie stores, indexes, versioned schema
upgrades, repositories and local storage status. Implement validated
backup export and restore with explicit confirmation and separate test
restore. Request persistent storage when supported. Warn about browser
site-data clearing/eviction. Test reload, restart and upgrade persistence.
```
**Exit:** backup/restore drill passes; corrupt backups rejected.

### Phase 4: Inventory (DeepSeek)

```text
Phase 4 only. Implement products, categories, suppliers, SKU/barcode
search, stock receiving, adjustments, movement ledger and low-stock
alerts. Use transactional updates and audit history. Test duplicate
SKU, invalid quantity, negative-stock policy, reconciliation and offline
persistence. Do not change unrelated modules.
```
**Exit:** displayed stock reconciles with movement history.

### Phase 5: POS and sales (DeepSeek)

```text
Phase 5 only. Implement keyboard-first POS, product search, cart,
discounts, tax, cash checkout, receipt history and linked refunds.
Commit sale, items, payment and stock movements atomically in Dexie.
Recheck stock inside the transaction, use unique checkout keys, and
test double-submit, rollback, refunds and offline operation.
```
**Exit:** checkout and refund totals/stock reconcile; no partial transactions.

### Phase 6: Expenses (DeepSeek)

```text
Phase 6 only. Implement expense categories and records with date,
vendor, amount, paid/unpaid status, filters and summaries. Use integer
minor units and auditable corrections. Test totals and persistence.
Do not alter working POS or inventory behavior.
```
**Exit:** expense summaries reconcile with records.

### Phase 7: Salary tracking (DeepSeek)

```text
Phase 7 only. Implement employees, pay periods, salary entries,
advances, deductions, payments and outstanding balances. Keep amounts
owed separate from amounts paid, prevent duplicate postings and keep
history auditable. Do not claim statutory payroll compliance. Test
calculations and offline persistence.
```
**Exit:** gross, net, paid and outstanding amounts reconcile.

### Phase 8: Dashboard and reports (DeepSeek; Nemotron for visuals)

```text
Phase 8 only. Build dashboard and reports from authoritative Dexie
data, with date filters and CSV export. Separate revenue, refunds,
COGS, gross profit, expenses, payroll and estimated net profit.
Use realistic fixture data to verify totals and performance. Avoid
full-database scans on every render.
```
**UI review with Nemotron:** Assess card hierarchy, chart readability, color contrast and responsiveness, then let DeepSeek implement approved changes.
**Exit:** all report figures match controlled fixture records.

### Phase 9: Hardening and release (DeepSeek)

```text
Phase 9 only. Review local browser-data security limits, backup
reminders, storage warnings, migration safety, multi-tab duplicate
checkout, service-worker update behavior, keyboard accessibility and
performance with realistic data. Build and verify the production PWA
on HTTPS, install it, disconnect network and test complete workflows.
No cloud services.
```
**Exit:** full regression, install, offline and recovery checks pass.

### Phase 10: Optional later features
Receipt printers, barcode hardware testing, purchase orders, stocktake, cashier shifts and light theme. Multi-computer shared records require a **new architecture**, not a simple PWA setting.

## 12. Every-phase verification checklist

- [ ] Plan reviewed before Build changes.
- [ ] Only requested files/features changed.
- [ ] Typecheck, build, unit tests and relevant end-to-end tests pass.
- [ ] App works in browser and installed PWA.
- [ ] Offline reload and core workflows work.
- [ ] Existing IndexedDB records survive reload and migration.
- [ ] Checkout and stock writes are atomic and duplicate-safe.
- [ ] Money, inventory and payroll totals reconcile.
- [ ] No sensitive business data is sent over the network.
- [ ] Backup export and test restore work.
- [ ] UI is fast, accessible and readable.
- [ ] Git commit and `docs/phase-log.md` entry completed.

## 13. Start here

1. Create the Vite React TypeScript project (section 7).
2. Run `pnpm dev` and confirm the starter page.
3. Save this guide inside your project's `docs/` directory.
4. Run `opencode`, select **DeepSeek V4.1 Flash 1214**, choose **Plan**.
5. Paste the universal prompt and **Phase 0** prompt.
6. Review the architecture before using **Build** for Phase 1.
7. Use **Nemotron 3.5 Super VL** for UI review, not untested bulk rewrites.
8. Continue one verified phase at a time.

## 14. References

- OpenCode configuration: https://opencode.ai/docs/config/
- OpenCode agents: https://open-code.ai/en/docs/agents
- PWA fundamentals: https://web.dev/learn/pwa/
- PWA installation: https://web.dev/learn/pwa/getting-started/
- IndexedDB: https://developer.mozilla.org/docs/Web/API/IndexedDB_API
- Dexie React: https://dexie.org/docs/Tutorial/React
- Vite PWA: https://vite-pwa-org.netlify.app/guide/
- shadcn/ui Vite: https://ui.shadcn.com/docs/installation/vite

**Final architecture:** Installable offline-first React PWA, IndexedDB/Dexie local database, OpenCode with DeepSeek for Plan/Build/Debug, Nemotron for UI, and MiMo for quick fallback tasks.

# Ralph Wiggum Loop — Local Business Manager PWA

You are running in an autonomous Ralph Wiggum loop. Each iteration starts fresh; your memory is the repository files, git history, and `docs/phase-log.md`.

## Read first

1. `AGENTS.md` — project rules, business invariants, no-destructive-database rules, verification contract.
2. `docs/PLAN.md` — the phase roadmap and acceptance criteria.
3. `docs/LOCAL_BUSINESS_SYSTEM_PWA_OPENCODE_GUIDE.md` — the master specification.
4. `local-business-manager/docs/phase-log.md` — progress so far (create it if missing).
5. `git log --oneline -5` and `git status` — what the previous iteration did.

## Your task

Work on the **next unfinished phase** in `docs/PLAN.md`, in order (Phase 0 → Phase 9). Do ONE phase per loop run.

1. Decide which phase is next from `docs/phase-log.md`, `docs/PLAN.md`, and the code in `local-business-manager/`.
2. Before editing, write a concise plan: affected files, data migrations, risks, acceptance criteria, test cases.
3. Before using a library or web platform API, verify current docs with Context7 / `google-developer-knowledge` MCP and load the `modern-web-guidance` skill for HTML/CSS/client-side JS and accessibility guidance.
4. Implement the phase completely, then run from `local-business-manager/`:
   - `pnpm run verify` (must run `tsc --noEmit`, `vite build`, `vitest run`)
   - phase-specific Playwright E2E tests where required
5. Fix failures at the root cause. Never weaken, skip, or delete tests to make verification pass.
6. Update `local-business-manager/docs/phase-log.md` with date, phase, changes, tests run, results, follow-ups.
7. When the phase's acceptance criteria pass, commit a checkpoint:
   `git add -A && git commit -m "checkpoint: Phase N — <short summary>"`

## Hard rules (from AGENTS.md)

- Offline-first installable PWA, one workstation/browser profile, browser-local IndexedDB via Dexie. No cloud backend, server database, telemetry, or sync. Not Tauri/Electron/SQLite.
- Stack: React + TypeScript + Vite, Tailwind CSS + shadcn/ui + Lucide React, Dexie.js + dexie-react-hooks, React Hook Form + Zod, Zustand, Recharts, React Router, vite-plugin-pwa, Vitest + React Testing Library + Playwright, pnpm only.
- Money in integer minor units. Sale line items snapshot price, cost, discount, tax, quantity.
- Checkout saves sale, items, payment, and stock movements atomically in ONE Dexie transaction; unique checkout keys; recheck stock inside the transaction.
- Completed sales are immutable; refunds/voids are linked records. Every stock change creates an auditable movement; stock reconciles with the ledger.
- Salary advances, deductions, obligations, and payments stay separate. Never claim statutory payroll compliance.
- NEVER delete, drop, clear, reset, or recreate the IndexedDB database or its stores in app code. No `indexedDB.deleteDatabase()`, `db.delete()`, `table.clear()`, `table.bulkDelete()`. Versioned migrations preserve records. Backup restore validates first, requires explicit confirmation, and leaves existing data intact on failure.
- No destructive shell/git commands (`rm -rf`, `git reset --hard`, `git clean -fd`, force push) without explicit user approval. Never amend/rebase/rewrite commits. Never push.
- Use fictional test data only.
- Do not refactor unrelated code or break working features.

## Completion

- Emit `<promise>COMPLETE</promise>` ONLY when the current phase's acceptance criteria are met and `pnpm run verify` passes.
- If something is blocked or unfinished, do not emit the promise; leave clear notes in `local-business-manager/docs/phase-log.md` so the next iteration can continue.

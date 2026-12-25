# Local Business Manager — Agent Instructions

## Master specification

- Read `docs/LOCAL_BUSINESS_SYSTEM_PWA_OPENCODE_GUIDE.md` before starting any work. It is the master project specification.
- The original copy of the guide remains at `Local Business System_ OpenCode Vibe Coding Guide (.md)__.md` in the repo root.
- If anything conflicts, the master guide plus the approved `local-business-manager/docs/*.md` files win.
- The phase roadmap is `docs/PLAN.md`.

## Project layout and stack

- App root: `local-business-manager/` (created during Phase 0/1). All app code, tests, and app docs live there per guide §8.
- Stack: React + TypeScript + Vite, Tailwind CSS + shadcn/ui + Lucide React, Dexie.js + dexie-react-hooks (IndexedDB), React Hook Form + Zod, Zustand, Recharts, React Router, vite-plugin-pwa, Vitest + React Testing Library + Playwright, pnpm.
- Not allowed: Tauri, Electron, SQLite, Cloudflare D1, Supabase, Firebase, cloud sync, server database, telemetry.
- Package manager: `pnpm` only. Do not switch to npm/yarn or add a second lockfile.

## Phase-by-phase workflow

- Follow the milestones in `docs/PLAN.md` in order (Phase 0 → Phase 9; Phase 10 is optional and out of scope for the first release).
- Work on ONE phase at a time. Before editing, give a concise plan with affected files, data migrations, risks, acceptance criteria, and test cases.
- Do not begin a later phase until the current phase's acceptance criteria are met and its checks pass.
- Preserve working features and avoid unrelated refactoring.
- After each phase: update `local-business-manager/docs/phase-log.md`, then create a git checkpoint commit.

## Verification contract

- From the repo root, `pnpm run verify` delegates to `pnpm --dir local-business-manager run verify`.
- `local-business-manager/package.json` MUST define a `verify` script that runs, at minimum: TypeScript typecheck (`tsc --noEmit`), production build (`vite build`), and unit tests (`vitest run`). Example: `"verify": "tsc --noEmit && vite build && vitest run"`.
- Playwright E2E tests must pass where the phase requires them; add an `e2e` script and run it as part of phase checks.
- Never weaken, skip, or delete tests to make verification pass. Fix the code or the test's setup.
- A phase is complete only when `pnpm run verify` passes from `local-business-manager` and the phase's acceptance criteria are met.

## Non-negotiable business rules

- Money is stored as integer minor units (e.g., fils) with explicit rounding rules.
- Sale line items snapshot price, cost, discount, tax, and quantity at checkout.
- Checkout atomically saves sale, items, payment, and stock movements in ONE Dexie transaction covering all affected stores.
- Prevent duplicate checkout with unique checkout keys and recheck stock inside the transaction.
- Completed sales are immutable; use linked refund/void records instead of deleting history.
- Every stock change creates an auditable movement; stock balances must reconcile with the movement ledger.
- Keep salary advances, deductions, obligations, and payments separate; never claim statutory payroll compliance.
- Use fictional test records only. Never put real customer or employee salary data into prompts, fixtures, or commits.

## No destructive database operations

- NEVER delete, drop, clear, reset, or recreate the IndexedDB database or its object stores in app code.
- NEVER call `indexedDB.deleteDatabase()`, `db.delete()`, `table.clear()`, `table.bulkDelete()`, or `db.tables.forEach(t => t.clear())` on the app database.
- The only exception is an isolated, uniquely named temporary test database created inside a test, which may be deleted at the end of that test.
- Migrations must be versioned and preserve existing records. Never auto-reset the database on a schema mismatch or migration error.
- Backup restore must validate the file first, require explicit confirmation, and never leave existing data partially overwritten. A failed restore must leave the existing database intact.
- Do not run destructive shell or git commands (`rm -rf`, `git reset --hard`, `git clean -fd`, force push) without explicit user approval.

## Git checkpoints

- After each completed phase (or verified milestone), create a commit: `git add -A && git commit -m "checkpoint: Phase N — <short summary>"`.
- Never amend, rebase, or rewrite existing commits. Never push unless the user asks.
- Keep `.gitignore` current: `node_modules/`, `dist/`, `dev-dist/`, coverage/test reports, `.env*`, logs.

## UI and quality rules

- Premium dark glass UI per guide §6: charcoal/navy base, subtle indigo/cyan accents, thin borders, translucent sidebar/cards; blur used sparingly; no expensive full-screen blur or decorative animation loops.
- POS is keyboard-first with fast search, large totals, persistent cart, and clear checkout.
- Accessible contrast, visible focus indicators, reduced-motion support, readable data tables, responsive layout. Test at 1366×768 and tablet widths.
- Before writing code that uses a library or web platform feature, check current docs with Context7 / the `google-developer-knowledge` MCP. Use the `modern-web-guidance` skill for HTML/CSS/client-side JS and accessibility guidance. Use `chrome-devtools` MCP to verify behavior in a real browser.

## Ralph Wiggum loop (`@th0rgal/ralph-wiggum`)

- Ralph Wiggum is a CLI-only loop; there is no OpenCode plugin or supervisor provider. It repeatedly runs OpenCode (`opencode run`) with the same prompt until the completion promise appears or `--max-iterations` is reached.
- Requirements: Bun (`~/.bun/bin/bun.exe` on PATH) and the `opencode` CLI. Verify with `ralph --version`.
- Windows quirk: `RALPH_OPENCODE_BINARY` must point at the real `opencode.exe` (e.g. `%APPDATA%\npm\node_modules\@opencode\cli\bin\opencode.exe`), not the `.cmd`/`.ps1` npm shim. Bun refuses to pass multi-line prompts through `cmd.exe`, so spawning the shim fails with `ERR_INVALID_ARG_VALUE`. This variable is set in the user environment.
- Run a loop from the repo root with the prompt file:
  `ralph --prompt-file docs/RALPH_PROMPT.md --max-iterations 30 --model opencode/deepseek-v4.1-flash-free`
- The completion signal is `<promise>COMPLETE</promise>`. Emit it ONLY when the current phase's acceptance criteria are met and `pnpm run verify` passes (or, for the final phase, the full release checklist passes). Do not emit it on a failed attempt — leave the repo in a state the next iteration can continue from.
- Runtime state lives in `.ralph/` (git-ignored): `ralph-loop.state.json`, `ralph-history.json`, `ralph-context.md`, and `ralph-tasks.md` (Tasks Mode). Inspect progress with `ralph --status`; guide a stuck run with `ralph --add-context "<hint>"`.
- One phase per loop run is recommended. Stop the loop after a phase checkpoint commit, review, then start the next phase.
- Do not add Ralph Wiggum as an OpenCode plugin; it is CLI-only.

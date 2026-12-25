# Local Business Manager — Agent Instructions

## Master specification

- Read `docs/LOCAL_BUSINESS_SYSTEM_PWA_OPENCODE_GUIDE.md` before starting any work. It is the master project specification.
- The original copy of the guide remains at `Local Business System_ OpenCode Vibe Coding Guide (.md)__.md` in the repo root.
- If anything conflicts, the master guide plus the approved `local-business-manager/docs/*.md` files win.

## Project layout and stack

- App root: `local-business-manager/` (created during Phase 0/1). All app code, tests, and app docs live there per guide §8.
- Stack: React + TypeScript + Vite, Tailwind CSS + shadcn/ui + Lucide React, Dexie.js + dexie-react-hooks (IndexedDB), React Hook Form + Zod, Zustand, Recharts, React Router, vite-plugin-pwa, Vitest + React Testing Library + Playwright, pnpm.
- Not allowed: Tauri, Electron, SQLite, Cloudflare D1, Supabase, Firebase, cloud sync, server database, telemetry.
- Package manager: `pnpm` only. Do not switch to npm/yarn or add a second lockfile.

## Phase-by-phase workflow

- Follow the milestones in `.ralph-rlm/plans/default/PLAN.md` in order (Phase 0 → Phase 9; Phase 10 is optional and out of scope for the first release).
- Work on ONE phase at a time. Before editing, give a concise plan with affected files, data migrations, risks, acceptance criteria, and test cases.
- Do not begin a later phase until the current phase's acceptance criteria are met and its checks pass.
- Preserve working features and avoid unrelated refactoring.
- After each phase: update `local-business-manager/docs/phase-log.md`, then create a git checkpoint commit.

## Verification contract (Ralph stop condition)

- `.opencode/ralph.json` sets `verify.command` to `["pnpm", "run", "verify"]` with `cwd: "local-business-manager"`.
- `local-business-manager/package.json` MUST define a `verify` script that runs, at minimum: TypeScript typecheck (`tsc --noEmit`), production build (`vite build`), and unit tests (`vitest run`). Example: `"verify": "tsc --noEmit && vite build && vitest run"`.
- Playwright E2E tests must pass where the phase requires them; add an `e2e` script and run it as part of phase checks.
- Never weaken, skip, or delete tests to make verification pass. Fix the code or the test's setup.
- The loop stops only when `pnpm run verify` passes from `local-business-manager` or `maxAttempts` (30) is reached.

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

## Ralph RLM

- Ralph RLM is configured through `.opencode/ralph.json`; `verify.command` is the authoritative stop condition for loop completion.
- Use `opencode-ralph-rlm serve --worktree .` to start the local provider (or let the auto-start plugin launch it when OpenCode opens), then select `ralph-rlm/supervisor` in OpenCode.
- Models live in `.opencode/ralph-provider.json`: supervisor and worker both use DeepSeek V4.1 Flash 1214 (`deepseek-v4.1-flash-free` on OpenCode Zen / `opencode`). Real supervisor runs need `RALPH_SUPERVISOR_API_KEY` set in the environment.
- Loop memory lives in protocol files in the active plan directory — `.ralph-rlm/plans/<name>/` in the named-plan layout (run `opencode-ralph-rlm plan-path` to locate the active plan): `PLAN.md`, `RLM_INSTRUCTIONS.md`, `CURRENT_STATE.md`, `PREVIOUS_STATE.md`, `AGENT_CONTEXT_FOR_NEXT_RALPH.md`, `NOTES_AND_LEARNINGS.md`, `SUPERVISOR_LOG.md`, and `CONVERSATION.md`.
- The current authored plan is `.ralph-rlm/plans/default/PLAN.md`. Do not start a loop until the configuration has been validated and the user approves.
- Static project rules belong in this file. Attempt strategy belongs in `PLAN.md` and `RLM_INSTRUCTIONS.md` (which workers edit via `ralph_update_plan` / `ralph_update_rlm_instructions`).
- Do not use legacy v0.1 tools such as `ralph_spawn_worker` or `ralph_create_supervisor_session`.

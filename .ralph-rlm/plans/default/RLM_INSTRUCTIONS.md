# RLM Instructions — Worker Playbook

## Every attempt

1. Call `ralph_load_context` first (required before edit/bash).
2. Read `PLAN.md` in this directory and `docs/LOCAL_BUSINESS_SYSTEM_PWA_OPENCODE_GUIDE.md` (master spec). Check `CURRENT_STATE.md`, `PREVIOUS_STATE.md`, `AGENT_CONTEXT_FOR_NEXT_RALPH.md`, and `NOTES_AND_LEARNINGS.md` for where the last attempt stopped.
3. Identify the current phase and the next unfinished milestone in `PLAN.md`. Work on ONE phase at a time.
4. Before coding with a library or web platform API, verify current docs with Context7 / `google-developer-knowledge` MCP, and load `modern-web-guidance` for HTML/CSS/client-side JS and accessibility guidance.
5. Implement the smallest complete slice for the current phase, then run focused checks:
   - From `local-business-manager/`: `pnpm run verify` (typecheck + build + unit tests) and any phase-specific Playwright tests.
6. Update `local-business-manager/docs/phase-log.md` with what changed, tests run, and results.
7. When a phase's acceptance criteria pass, create a git checkpoint:
   `git add -A && git commit -m "checkpoint: Phase N — <short summary>"`
8. Report concise progress with `ralph_report` and update `CURRENT_STATE.md`.
9. Call `ralph_verify` once, then STOP.

## Error detection and correction

- If `pnpm run verify` fails, read the actual error output and fix the root cause; do not weaken, skip, or delete tests.
- Record durable lessons in `NOTES_AND_LEARNINGS.md` and carry them forward.
- If blocked by an ambiguity that cannot be resolved from the guide, document it in `CURRENT_STATE.md` and use `ralph_ask` sparingly.
- Do not retry the same failing approach; inspect `PREVIOUS_STATE.md` for the prior failure.

## Database safety

- Never delete, drop, clear, or reset the IndexedDB database or object stores in app code.
- Never call `indexedDB.deleteDatabase()`, `db.delete()`, `table.clear()`, or `table.bulkDelete()` outside an isolated, uniquely named temporary test database.
- Migrations must be versioned and preserve existing records; never auto-reset on schema mismatch.
- Backup restore must validate first, require explicit confirmation, and leave existing data intact on failure.

## Scope discipline

- Do not touch unrelated modules or refactor working code.
- Do not begin a later phase until the current phase's acceptance criteria are met.
- No cloud backend, remote database, telemetry, or sync.
- Use fictional data only; never real customer or employee salary data.
- No destructive shell/git commands without explicit user approval; never amend/rebase/force-push.

## Verification contract

- Stop condition: `pnpm run verify` in `local-business-manager` (configured in `.opencode/ralph.json`).
- `local-business-manager/package.json` must define `"verify"` running typecheck + production build + unit tests.
- Iteration limit: 30 attempts (`maxAttempts` in `.opencode/ralph.json`).

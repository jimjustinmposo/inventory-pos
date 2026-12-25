# Notes and Learnings

## Assumptions and decisions

- **Phase 0 decisions** are recorded in `docs/requirements.md` §4: AED/fils currency (integer minor units, half-up rounding), configurable tax (default 5% VAT, tax-exclusive default), block negative stock by default with explicit setting, sequential receipt/refund numbering, immutable sales with linked refund/void records, monthly pay periods with separate advances/deductions/payments, evergreen Chromium desktop as primary installable target.
- All timestamps ISO-8601 UTC strings; IDs UUID strings.
- App root `local-business-manager/`; workspace root `package.json` delegates `verify` via `pnpm --dir local-business-manager run verify`.

## Tooling notes

- Scaffolded with `create-vite` React-TS template (Vite 8, React 19, TypeScript 7).
- Verification script: `"verify": "tsc --noEmit && vite build && vitest run"` using a single root `tsconfig.json` that covers `src`, `vite.config.ts`, and `vitest.setup.ts` so `tsc --noEmit` checks app and test code.
- Vitest configured in `vite.config.ts` with `jsdom` + `vitest.setup.ts` importing `@testing-library/jest-dom/vitest`.
- No business features or IndexedDB code yet; Phase 3 will add Dexie + `fake-indexeddb` for isolated integration test DBs.

## Risks to watch in later phases

- Multi-tab checkout race needs unique checkoutKey + in-transaction existence check.
- Never use destructive DB APIs; migrations must be additive/transformative and tested with seeded old-version records.
- Backup restore must validate fully before touching existing data and apply transactionally.
- Service worker updates must be prompt-based, not auto-reload.

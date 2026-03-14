# Tech Debt and Migrations Plan

This document captures issues identified during the timeline fix and outlines a clean, incremental path to simplify the codebase, remove unused code, and standardize data. It follows Clean Code principles (single source of truth, DRY, minimize side effects, keep tests honest).

## Summary of Issues Found

- Duplicate validation with conflicting rules
  - Strict Zod schema in `src/schemas/foodLogSchema.ts:1` (expects sleepQuality 0–100%).
  - Legacy validator in `src/utils/index.ts:79` (expects sleepQuality 1–5) — removed during the fix.
- Duplicated helpers and logic
  - `convertFoodLogToTimelineEntries` and `parseWaterIntake` appear multiple times (timeline hook, V2 hook, Water page, analytics). This causes drift.
- Unused/experimental code inflating surface area
  - `src/hooks/useFoodLogV2.ts:1`, `src/stores/foodLogStore.ts:1`, `food_log_app.tsx:1`, `src/components/DebugApp.tsx:1` are unused by the app.
- Tests are out of sync with UI and setup
  - Vitest runs Playwright specs (E2E) and fails; unit tests reference stale UI strings.
- Global CSS disables native scrolling broadly
  - `src/index.css` applies `overscroll-behavior: none !important` to html/body and `.timeline-container`, which can suppress scrolling on some devices.
- Verbose console logging in production code
  - Migration/sync logs are helpful but noisy; should be gated by env.
- Versioned data inconsistencies
  - Sleep quality: legacy (1–5) vs current (0–100%).
  - Daily water intake: legacy may be quarts or unitless; current UI assumes ounces.

## Decisions and Principles (Clean Code)

- Single source of truth: keep validation/migrations only in the Zod schema; callers rely on it.
- DRY helpers: one set of utilities reused everywhere (timeline conversion, water parsing/normalization).
- Remove dead code: don’t carry unused hooks/stores/apps.
- Scope side effects: avoid global CSS that changes behavior app‑wide; localize to specific containers.
- Tests reflect reality: keep test expectations consistent with actual UI copy and isolate E2E from unit runs.
- Reduce logging noise: gate logs with an env flag.

## Detailed Step‑By‑Step Plan

1) Remove unused/experimental code (or quarantine under `scripts/legacy/`)
   - Delete the following (or move with clear README):
     - `src/hooks/useFoodLogV2.ts:1`
     - `src/stores/foodLogStore.ts:1`
     - `food_log_app.tsx:1`
     - `src/components/DebugApp.tsx:1`
   - Rationale: reduces cognitive load and duplication. If needed later, re‑introduce behind a feature flag with tests.

2) Centralize helpers
   - Add `src/utils/water.ts`:
     - `parseOz(input: string): number` — parse strings like `"64 oz"`, `"2 l"`, `"750 ml"`, `"2 cups"` into ounces.
     - `formatOz(amount: number): string` — e.g., `64 → "64 oz"`.
   - Add `src/utils/timeline.ts`:
     - `convertFoodLogToTimelineEntries(foodLog: FoodLog)` (single canonical function used by timeline, exports, and V2 hooks if ever revived).
   - Update call sites to use these helpers:
     - `src/hooks/useTimelineData.ts:28`
     - `src/hooks/useAnalytics.ts:1` (replace `parseFloat` for water with `parseOz`)
     - `src/pages/WaterPage.tsx:1` (replace local regex parser)
     - `src/hooks/useFoodLogV2.ts:194` (if kept/moved, reuse canonical helpers)
     - `src/services/exportService.ts:1` (use canonical text building from `timeline.ts` where helpful).

3) Consolidate validation and migration
   - Keep all migrations in `src/schemas/foodLogSchema.ts` only:
     - Sleep: convert 1–5 → percent; enforce 0–100.
     - Water: normalize to ounces on read (already added) — ensure analytics and UI rely on the normalized string.
     - Time: keep the current migration logic for time strings as is.
   - In `src/hooks/useFoodLog.ts:1`:
     - Retain clamping for `sleepQuality` (0–100); remove 1–5→% conversion to avoid double‑conversion; rely on schema for migration.

4) Scope overscroll CSS changes
   - In `src/index.css:1`:
     - Remove or relax `overscroll-behavior: none !important` from `html` and `body`.
     - Keep scroll handling localized to containers that need it (e.g., `.timeline-container`).
     - Verify iOS Safari: check that vertical scrolling and bounce work; ensure no pull‑to‑refresh conflicts.

5) Testing setup and expectations
   - Exclude Playwright specs from Vitest:
     - In `vite.config.test.ts:1`, add `test: { exclude: ['tests/**', 'playwright-report/**', 'test-results/**', 'node_modules/**'] }`.
   - Update `src/__tests__/App.test.tsx:1` assertions:
     - Replace `"Food Log"` with `"Food Timeline"`.
     - Replace `"Loading..."` with `"Loading your food log..."` or update App copy to match tests (choose one for consistency).
   - Add unit tests for `validateAndMigrateFoodLog` covering:
     - Sleep 1–5 → %.
     - Water normalization (quarts → oz; unitless numeric small → quarts; large → oz; ml/l/cups → oz).
   - Optional: Add small tests for `convertFoodLogToTimelineEntries` and `parseOz`.

6) Gate console logs behind env flag
   - Introduce `VITE_DEBUG` env var (default `false`).
   - Create `src/utils/debug.ts` with:
     - `export const DEBUG = import.meta.env.DEV || import.meta.env.VITE_DEBUG === 'true'`.
     - `export const dlog = (...args: any[]) => { if (DEBUG) console.log(...args); }`.
   - Replace `console.log/warn` in non‑error paths with `dlog` (keep `console.error` for errors).
   - Target files: `src/services/firebase.ts`, `src/utils/dataMigration.ts`, any sync/migration logs, analytics fallbacks.

7) Timeline UX: pagination vs. window size
   - Current fix loads 90 days. Consider adding a “Load more” button or infinite scroll.
   - Implementation outline:
     - Keep the initial range (e.g., last 30/60/90 days).
     - On “Load more”, extend the date range by N days and fetch another batch via `getFoodLogsByDateRange`.
     - Deduplicate and merge with existing timeline state.

8) Analytics normalization
   - Replace water `parseFloat` usage with `parseOz`.
   - Confirm sleep averages use 0–100.
   - Ensure weekly aggregation aligns with normalized values from the schema.

9) Firestore backfill migration (optional, recommended)
   - If older Firestore documents use quarts or 1–5 sleep scale, run a one‑time client‑side batch migration for authenticated users:
     - Read documents via `getFoodLogs(userId, <limit>)`.
     - For each log, run `validateAndMigrateFoodLog`.
     - If changed, `updateFoodLog(id, migrated)`.
   - Provide a guarded admin script or a hidden “Migrate My Data” action in Settings with clear confirmation.

10) Documentation and coding conventions
   - Document data rules in `README.md`:
     - sleepQuality is 0–100%.
     - dailyWaterIntake string is a normalized ounces string (e.g., `"64 oz"`).
   - Add short comments in `foodLogSchema.ts` indicating authoritative migration points.

## What’s Already Done (Context)

- Timeline fixed to fetch a range (batch) and show 90 days by default:
  - `src/hooks/useTimelineData.ts:1`
  - `src/pages/TimelinePage.tsx:23`
- Health Metrics modal updated to include `dailyWaterIntake` consistently:
  - `src/components/food-log/QuickHealthMetricsEntry.tsx:1`
  - `src/pages/LogPage.tsx:1`
- Legacy utils validator removed to avoid conflict with Zod schema:
  - `src/utils/index.ts:79`
- Zod migration extended to normalize `dailyWaterIntake` to ounces:
  - `src/schemas/foodLogSchema.ts:1`

## Execution Checklist

1. Remove unused code (or move to `scripts/legacy/`).
2. Add `water.ts` and `timeline.ts` helpers, refactor call sites.
3. Remove 1–5→% conversion from `useFoodLog`; rely on schema migration.
4. Scope CSS overscroll; verify on iOS Safari.
5. Update Vitest config to exclude Playwright; fix App tests.
6. Add unit tests for migrations and helpers.
7. Add `debug.ts` and gate non‑error logs.
8. Consider timeline “Load more”.
9. Optional backfill migration tool for Firestore.
10. Update README with data rules.

## Verification Commands

- Lint: `npm run lint`
- Unit tests: `npm run test:run`
- Build: `npm run build`
- Preview: `npm run preview`
- E2E (separate): `npx playwright test`

## Risks & Mitigations

- Data migration side effects: covered by schema migration on read; add targeted tests and backfill tools.
- Scrolling regressions: scope CSS changes carefully and re‑test mobile viewports.
- Test drift: consolidate test copies of UI strings; keep tests resilient to minor copy changes where possible.

---

If you want, I can start with steps 1–3 (removals + helpers + validation consolidation) in a single PR and then handle tests and CSS in a follow‑up to keep changes reviewable.


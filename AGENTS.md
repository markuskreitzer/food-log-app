# Repository Guidelines

## Project Structure & Architecture
- `src/components/` groups feature UIs (`auth`, `export`, `food-log`) while `common/` shares primitives; pages live in `src/pages/` and wire hooks plus services.
- Core hooks (`useAuth`, `useFoodLog`, `useExport`, `useDateNavigation`) orchestrate the hybrid localStorage → Firestore sync; call `forceSave()` for manual writes.
- `src/services/` integrates Firebase and export logic; `src/types/` defines the `FoodLog` model; `src/utils/` stores pure helpers. Static assets stay in `public/`, build output in `dist/`.
- The app runs with or without Firebase credentials—see `isFirebaseConfigured` in `src/services/firebase.ts` to confirm mode before debugging sync issues.

## Build & Verification Commands
- `npm run dev` launches Vite at `http://localhost:5173`; restart after dependency or Tailwind config edits.
- `npm run pre-commit` is **mandatory before every commit**—runs comprehensive quality checks: `typecheck`, `lint`, `format:check`, `style:lint`, `markdown:lint`, `test:run`, and `build`.
- `npm run quality` verifies all linting and formatting; `npm run quality:fix` auto-fixes most issues (ESLint, Prettier, Stylelint, Markdown).
- `npm run preview` serves the built bundle for smoke tests; `npm run typecheck` validates TypeScript without building.
- `npm test` runs Vitest in watch mode; `npm run test:coverage` generates coverage reports; `npx playwright test` executes E2E flows.

## Coding Style & Naming
- Use 2-space indentation, semicolons, and explicit typing; keep React modules in `.tsx` and utilities in `.ts`.
- Components use `PascalCase`, hooks `useCamelCase`, helpers `camelCase`, and env vars `SCREAMING_SNAKE_CASE`.
- Favor Tailwind utilities inline; extract repeated patterns into shared components rather than global CSS.

## Testing & QA Expectations
- Write scenario-driven Vitest specs beside modules or in `src/__tests__/`; mock Firebase interactions to keep tests fast.
- **CRITICAL: After completing ANY feature, you MUST use Playwright MCP for visual testing:**
  1. Start dev server: `npm run dev`
  2. Navigate and screenshot all affected pages: `mcp__playwright__browser_navigate` → `mcp__playwright__browser_take_screenshot`
  3. Test both mobile (375×667) and desktop (1920×1080) viewports: `mcp__playwright__browser_resize`
  4. Check for console errors: `mcp__playwright__browser_console_messages`
  5. Verify navigation and interactions work: `mcp__playwright__browser_click`
- Visual verification requirements: Tailwind styles render (no default serif fonts), colors/gradients visible, bottom nav functional, no horizontal scroll on mobile.
- Target test coverage on auth flows, timeline navigation, and export paths whenever those areas change.

## Commit & PR Workflow
- Follow conventional commits (`feat:`, `fix:`, `chore:`) mirroring history (e.g., `feat: enhance timeline day labels`).
- **Pre-commit checklist (ALL REQUIRED):**
  1. `npm run pre-commit` passes (quality checks + tests + build)
  2. **Playwright MCP visual testing completed** for affected pages
  3. Mobile and desktop viewport screenshots taken
  4. Console error check completed (`mcp__playwright__browser_console_messages`)
  5. Feature functionality verified across devices
  6. No visual regressions confirmed
- Pull requests should describe intent, list verification commands, link issues or roadmap items, and include Playwright MCP screenshots for all UI changes or new features.

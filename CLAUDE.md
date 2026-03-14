# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Common Development Commands

- **Development server**: `npm run dev` (runs on http://localhost:5173)
- **Build**: `npm run build` (TypeScript check + Vite build)
- **Type checking**: `npm run typecheck` (TypeScript check only, no build)
- **Linting**: `npm run lint` (ESLint), `npm run lint:fix` (auto-fix)
- **Formatting**: `npm run format` (Prettier), `npm run format:check` (check only)
- **CSS Linting**: `npm run style:lint` (Stylelint), `npm run style:fix` (auto-fix)
- **Markdown Linting**: `npm run markdown:lint`, `npm run markdown:fix` (auto-fix)
- **Quality checks**: `npm run quality` (all checks), `npm run quality:fix` (auto-fix all)
- **Pre-commit**: `npm run pre-commit` (comprehensive check: quality + tests + build)
- **Testing**: `npm test` (Vitest watch mode), `npm run test:run` (single run)
- **Single test file**: `npx vitest run src/__tests__/someFile.test.ts`
- **Test coverage**: `npm run test:coverage`
- **Preview**: `npm run preview` (preview production build)

## Pre-Commit Workflow

**ALWAYS run `npm run pre-commit` before committing.** The dev server is more permissive than production builds.

This runs: `quality` (typecheck + lint + format + style + markdown) → `test:run` → `build`

If it fails:
- **Quality issues**: `npm run quality:fix` auto-fixes most problems
- **TypeScript errors**: Fix manually (unused imports, type mismatches, missing null checks)
- **Test/build failures**: Fix the underlying code

## Architecture Overview

### Tech Stack

- **Frontend**: React 19, TypeScript, Tailwind CSS v3, Framer Motion
- **Backend**: Firebase Authentication, Firestore Database
- **Build**: Vite 7 (with manual chunk splitting: vendor/firebase/ui)
- **Validation**: Zod schemas for data integrity
- **Testing**: Vitest + React Testing Library (jsdom environment, globals enabled)
- **PDF Export**: jsPDF + html2canvas
- **Deployment**: Vercel (SPA with fallback routing)
- **Charts**: Recharts for analytics visualizations

Note: `zustand` and `@tanstack/react-query` are installed but not currently used.

### Routes (React Router v7)

- `/` — Timeline (default)
- `/add` — Quick add/log
- `/water` — Water tracking
- `/analytics` — Analytics dashboard
- `/profile` — User profile
- `/settings` — Settings
- `/signin` — Sign-in page
- `/legacy` — Old food log page
- `/privacy` — Privacy policy

Bottom tab navigation is shown on main app pages. Auth modal overlays for unauthenticated users.

### Data Flow: Hybrid Local/Cloud Storage

1. Data is immediately saved to localStorage for offline functionality
2. When authenticated, data is debounced-saved to Firestore (1 second delay)
3. On load, tries Firestore first, falls back to localStorage
4. Manual sync available via `forceSave()` in `useFoodLog` hook

### State Management: Custom Hooks Pattern

- `useAuth` — Firebase auth state (email/password, Google, Facebook)
- `useFoodLog` — Core data management with dual localStorage/Firestore sync
- `usePreferences` — User settings (water goals, units, theme, time format)
- `useDateNavigation` — Date navigation state
- `useAnalytics` — Analytics data aggregation
- `useTimelineData` — Timeline-specific data processing
- `useExport` — Export UI state management

### Data Model & Validation

Core type is `FoodLog` (`src/types/index.ts`) with:
- Meals: breakfast, lunch, dinner (each with time + 7 food categories)
- Snacks: mid-morning, mid-day, nighttime
- Health metrics: bowel movements, exercise, water, sleep quality (0-100)/hours, notes
- Auto-timestamps: createdAt, updatedAt

Zod schemas (`src/schemas/foodLogSchema.ts`) validate and migrate data on every load:
- Time format validation (12h AM/PM)
- Sleep quality enforces 0-100 percentage (migrates from old 1-5 scale)
- Sleep hours supports "8h 30m" format
- Automatic data migration on schema mismatch

### Firebase Configuration

App runs in two modes based on `isFirebaseConfigured` in `src/services/firebase.ts`:
1. **Configured**: Full Firebase integration (requires `VITE_FIREBASE_*` env vars in `.env.local`)
2. **Unconfigured**: Local-only mode with localStorage persistence

Required env vars: `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_MESSAGING_SENDER_ID`, `VITE_FIREBASE_APP_ID`

### Export System

- `src/services/exportService.ts` — Core export logic (PDF generation, data formatting)
- `src/hooks/useExport.ts` — React hook for UI state management
- Supports date ranges and multiple formats (PDF, text)

### Key Files

- `src/App.tsx` — Main app structure with routing, auth modal, ErrorBoundary
- `src/hooks/useFoodLog.ts` — Core data management with error handling for Firestore index issues
- `src/hooks/useAuth.tsx` — Auth context provider and hook
- `src/services/firestore.ts` — Firestore operations with error handling
- `src/schemas/foodLogSchema.ts` — Zod validation with data migration
- `src/types/index.ts` — Complete type definitions
- `tailwind.config.js` — Custom color palette (jewel tones with HSL CSS variables)

### Testing

- Test files in `src/__tests__/` and `tests/`
- Setup file: `src/test-setup.ts` (mocks Firebase env vars and localStorage)
- Vitest globals enabled (no imports needed for describe/it/expect)

## Visual Testing Requirements

After UI changes, verify with Playwright MCP:

1. Start dev server: `npm run dev`
2. Navigate to affected pages and take screenshots
3. Verify: fonts are not default serif, Tailwind classes render, no console errors
4. Test both mobile (375x667) and desktop (1920x1080) viewports
5. Test bottom navigation tabs and interactive elements

### Tailwind CSS Version Warning

This project uses Tailwind CSS v3.x with traditional PostCSS config (`plugins: { tailwindcss: {}, autoprefixer: {} }`). Never mix with v4.x syntax or `@tailwindcss/postcss` package.

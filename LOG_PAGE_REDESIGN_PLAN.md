# Log Page Redesign Plan: Timeline Style Alignment

## Objective
Align Log Page styling with Timeline Page for visual consistency, following Clean Architecture principles.

## Critical Style Targets
```css
/* Timeline Page (Target) */
- Header: bg-gradient-to-r from-brand-orange to-red-500, sticky top-0 z-10
- Container: h-screen bg-background pb-24 overflow-hidden
- Cards: bg-white rounded-lg shadow-sm border border-gray-100 p-3
- Typography: text-lg (title), text-sm (section), text-xs (body)
- Spacing: gap-2, gap-3, px-4 py-3

/* Log Page (Current - TO CHANGE) */
- Header: from-green-500 to-emerald-500 → CHANGE TO orange-red
- Cards: rounded-xl shadow-md p-4 → CHANGE TO rounded-lg shadow-sm p-3
- Typography: text-xl, text-lg → REDUCE by one level
- Spacing: gap-4, m-4 → REDUCE to match Timeline
```

## Phase 1: Create Shared Components (Priority 1)

### Task 1.1: Create PageHeader Component
**File**: `src/components/shared/PageHeader.tsx`
```typescript
interface PageHeaderProps {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
}
// Use: bg-gradient-to-r from-brand-orange to-red-500
// sticky top-0 z-10 px-4 py-3
```

### Task 1.2: Create CompactCard Component
**File**: `src/components/shared/CompactCard.tsx`
```typescript
// Template: bg-white rounded-lg shadow-sm border border-gray-100 p-3
// Hover: hover:shadow-md transition-all
```

### Task 1.3: Run Quality Check
```bash
npm run quality:fix
npm run typecheck
```

## Phase 2: Refactor LogPage.tsx (Priority 2)

### Task 2.1: Update Header Section
**File**: `src/pages/LogPage.tsx`
```diff
- <div className="bg-gradient-to-r from-green-500 to-emerald-500 px-4 py-6">
+ <div className="bg-gradient-to-r from-brand-orange to-red-500 px-4 py-3 sticky top-0 z-10">
-   <h1 className="text-xl font-bold text-white text-center">
+   <h1 className="text-lg font-bold text-white text-center">
```

### Task 2.2: Update Container & Layout
```diff
- <div className="min-h-screen bg-background flex flex-col pb-20">
+ <div className="flex flex-col h-screen bg-background pb-24 overflow-hidden">
-   <div className="m-4 space-y-4">
+   <div className="flex-1 overflow-y-auto px-4 py-2 space-y-3">
```

### Task 2.3: Update All Cards
```diff
- <div className="bg-white rounded-xl shadow-md p-4">
+ <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-3">
```

### Task 2.4: Update Typography Scale
```diff
/* All section headers */
- text-lg font-semibold → text-sm font-semibold
- text-xl font-bold → text-lg font-bold
- text-sm → text-xs
- text-base → text-sm
```

### Task 2.5: Visual Testing with Playwright
```bash
# After changes, test visual consistency
npm run dev # Keep running

# Use Playwright MCP to screenshot
mcp__playwright__browser_navigate -> http://localhost:5173/timeline
mcp__playwright__browser_take_screenshot -> filename: "timeline-reference.png"

mcp__playwright__browser_navigate -> http://localhost:5173/log
mcp__playwright__browser_take_screenshot -> filename: "log-updated.png"

# Mobile viewport test
mcp__playwright__browser_resize -> width: 375, height: 667
mcp__playwright__browser_navigate -> http://localhost:5173/log
mcp__playwright__browser_take_screenshot -> filename: "log-mobile.png"
```

## Phase 3: Component Updates (Priority 3)

### Task 3.1: Update FoodCategoryInput Component
**File**: `src/components/food-log/FoodCategoryInput.tsx`
- Reduce icon size: w-12 h-12 → w-10 h-10
- Reduce padding: p-4 → p-3
- Match Timeline's compact style

### Task 3.2: Update QuickHealthMetricsEntry Component
**File**: `src/components/food-log/QuickHealthMetricsEntry.tsx`
- Match Timeline's metric display style
- Use consistent spacing (gap-2)

### Task 3.3: Run Tests & Quality
```bash
npm run pre-commit  # Comprehensive check
```

## Phase 4: Clean Architecture Refactor (Priority 4)

### Task 4.1: Extract Style Constants
**File**: `src/constants/styles.ts`
```typescript
export const STYLES = {
  header: 'bg-gradient-to-r from-brand-orange to-red-500 px-4 py-3 sticky top-0 z-10',
  pageContainer: 'flex flex-col h-screen bg-background pb-24 overflow-hidden',
  scrollContainer: 'flex-1 overflow-y-auto px-4 py-2 space-y-3',
  card: 'bg-white rounded-lg shadow-sm border border-gray-100 p-3',
  cardHover: 'hover:shadow-md transition-all',
  title: 'text-lg font-bold text-white',
  sectionHeader: 'text-sm font-semibold text-gray-600',
  body: 'text-xs text-gray-500'
};
```

### Task 4.2: Create Presentation Hook
**File**: `src/hooks/usePageStyles.ts`
```typescript
export function usePageStyles(page: 'timeline' | 'log') {
  return {
    container: STYLES.pageContainer,
    header: STYLES.header,
    // ... other styles
  };
}
```

## Phase 5: Final Validation (Priority 5)

### Task 5.1: Comprehensive Visual Testing
```bash
# Test all pages with Playwright
npm run dev

# Homepage
mcp__playwright__browser_navigate -> http://localhost:5173
mcp__playwright__browser_take_screenshot -> filename: "final-homepage.png"

# Timeline
mcp__playwright__browser_navigate -> http://localhost:5173/timeline
mcp__playwright__browser_take_screenshot -> filename: "final-timeline.png"

# Log (Updated)
mcp__playwright__browser_navigate -> http://localhost:5173/log
mcp__playwright__browser_take_screenshot -> filename: "final-log.png"

# Check console for errors
mcp__playwright__browser_console_messages
```

### Task 5.2: Run Complete Quality Suite
```bash
npm run pre-commit  # Must pass before commit
# Includes: typecheck, lint, format, style, markdown, tests, build
```

### Task 5.3: Final Checklist
- [ ] Header gradient matches Timeline (orange-red)
- [ ] Card styling matches (rounded-lg, shadow-sm)
- [ ] Typography scaled down to match
- [ ] Spacing reduced (gap-2/3, p-3)
- [ ] Sticky header implemented
- [ ] Mobile viewport tested
- [ ] No console errors
- [ ] All quality checks pass

## Quick Reference for LLM

### Key Files to Modify
1. `src/pages/LogPage.tsx` - Main refactor target
2. `src/components/food-log/FoodCategoryInput.tsx` - Reduce size
3. `src/components/food-log/QuickHealthMetricsEntry.tsx` - Compact style

### Critical Style Changes
```css
/* REPLACE ALL IN LogPage.tsx */
from-green-500 to-emerald-500 → from-brand-orange to-red-500
rounded-xl → rounded-lg
shadow-md → shadow-sm
p-4 → p-3
m-4 → px-4 py-2
gap-4 → gap-3
text-xl → text-lg
text-lg → text-sm
text-sm → text-xs
```

### Testing Commands Sequence
```bash
# 1. Start dev server
npm run dev

# 2. Make changes to files

# 3. Run quality checks
npm run quality:fix
npm run typecheck

# 4. Visual test with Playwright MCP
mcp__playwright__browser_navigate -> http://localhost:5173/log
mcp__playwright__browser_take_screenshot

# 5. Final validation
npm run pre-commit
```

### Common Issues & Fixes
- **TypeScript errors**: Add null checks with `value || 0`
- **Unused imports**: Will be auto-fixed by `npm run quality:fix`
- **Console errors**: Check with `mcp__playwright__browser_console_messages`
- **Build failures**: Run `npm run typecheck` first

## Implementation Order for Limited Context

1. **Start**: Open LogPage.tsx
2. **Header**: Change gradient colors and sizing
3. **Container**: Update main container classes
4. **Cards**: Replace all card styling
5. **Typography**: Reduce all text sizes
6. **Test**: Screenshot with Playwright
7. **Quality**: Run `npm run pre-commit`
8. **Commit**: Only after all checks pass

## Success Criteria
- Visual consistency between Timeline and Log pages
- All quality checks passing (`npm run pre-commit`)
- No console errors in browser
- Mobile responsive design maintained
- Clean Architecture principles followed where possible
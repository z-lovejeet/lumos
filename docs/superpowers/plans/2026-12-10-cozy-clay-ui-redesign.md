# Lumos Cozy Clay UI/UX Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Redesign every page, layout shell, chart, motion primitive, icon, and UI component in Lumos into a cohesive, warm "Studio Ceramic & Sage" cozy clay interface free of AI-slop templates.

**Architecture:** Establish a single design token foundation (`app/globals.css`, self-hosted `Plus Jakarta Sans` + `Geist Mono`), migrate all icons from `lucide-react` to `@phosphor-icons/react` (using `@phosphor-icons/react/dist/ssr` in Server Components), build a unified navigation registry driving the grouped desktop rail, mobile drawer, header breadcrumbs, and `⌘K` Quick Jump switcher, upgrade all shadcn/Base-UI primitives to sculpted `.clay-surface` / `.clay-well` / `.clay-pill` components, and execute a 4-wave overhaul across every route and feature module.

**Tech Stack:** Next.js 16 (App Router), React 19, Tailwind CSS v4, `@base-ui/react`, `framer-motion`, `recharts`, `sonner`, `@phosphor-icons/react`, `@fontsource-variable/plus-jakarta-sans`, `geist`, Jest + Testing Library.

**Spec:** `docs/superpowers/specs/2026-12-10-cozy-clay-ui-redesign-design.md`

## Global Constraints

- **Palette:** Warm Porcelain light mode (`#F6F2EA` bg, `#FCF9F4` clay card, `#EDE7DC` well, `#3F6E5D` eucalyptus sage primary, `#C46B48` terracotta accent) and Smoked Stone dark mode (`#161513` bg, `#1F1D1A` smoked clay, `#26231F` well, `#6AA68F` lit sage, `#DA8462` terracotta).
- **Fonts:** Self-hosted `Plus Jakarta Sans` (`--font-sans`, `--font-heading`) and `Geist Mono` (`--font-mono`, `tabular-nums` for metrics). Never fetch Google Fonts at build/runtime.
- **Icons:** `@phosphor-icons/react` exclusively (`@phosphor-icons/react/dist/ssr` in RSCs; client import in `'use client'` files). Zero `lucide-react` imports remaining in `app/` or `components/`.
- **Copy & Hygiene:** Zero `em-dash` (`—`) characters in UI copy, zero `John Doe` placeholders, zero browser `alert()` dialogs (use `sonner` toasts), sentence-case headings.
- **Preservation:** Preserve all route slugs, Server Actions, API endpoints, Prisma models, and form field `name` attributes.

## Review Focus

1. **RSC vs Client `@phosphor-icons/react` boundary:** Any Server Component importing from `@phosphor-icons/react` instead of `@phosphor-icons/react/dist/ssr` will crash SSR/build; verify via `npm run build`.
2. **Chart readability in both Light & Dark mode:** Hardcoded hex colors in Recharts components break theme consistency; verify all 7 charts use CSS custom properties (`var(--chart-1..5)`).
3. **Mobile collapse below `768px`:** Asymmetric split heroes, multi-column grids, and toolbar rows must collapse cleanly to `grid-cols-1` without horizontal overflow.
4. **Reduced motion & route transitions:** `MotionConfig reducedMotion="user"` wraps the root, and `PageTransition` must not block Next.js App Router navigation.
5. **Jest compatibility with `@phosphor-icons/react` and `@fontsource`:** Existing 139 tests across 30 suites plus new navigation/component tests must pass without mock/ESM failures.

---

### Task 1: Dependencies, Design Tokens & Self-Hosted Fonts

**Files:**
- Modify: `package.json`
- Modify: `app/globals.css`
- Modify: `app/layout.tsx`
- Modify: `lib/animations/variants.ts`

**Interfaces:**
- Produces CSS custom properties (`--background`, `--card`, `--primary`, `--chart-1..5`, `--clay-shadow`, `--clay-well-shadow`, `--clay-bevel`) and utility classes (`.clay-surface`, `.clay-surface-interactive`, `.clay-well`, `.clay-pill`, `.bg-noise`).
- Produces `claySpring`, `clayPress`, `pageVariants`, `staggerContainerVariants`, `staggerItemVariants` in `lib/animations/variants.ts`.

- [ ] **Step 1:** Install `@phosphor-icons/react`, `@fontsource-variable/plus-jakarta-sans`, and `geist`, and remove `lucide-react` after checking zero external dependencies remain (or remove after Task 6).
- [ ] **Step 2:** Update `app/globals.css` with Studio Ceramic & Sage light/dark palette tokens, 5-tone earthy chart palette, `.clay-surface`, `.clay-surface-interactive`, `.clay-well`, `.clay-pill`, tabular-nums helpers, and fixed `.bg-noise`.
- [ ] **Step 3:** Update `app/layout.tsx` to load `@fontsource-variable/plus-jakarta-sans` + `GeistMono` from `geist/font/mono`, wrap children in `<MotionConfig reducedMotion="user">`, and style `Toaster` with `.clay-surface`.
- [ ] **Step 4:** Update `lib/animations/variants.ts` with refined spring curves (`claySpring`, `clayPress`, non-blocking `pageVariants`, `staggerContainerVariants`, `staggerItemVariants`).
- [ ] **Step 5:** Verify `npx tsc --noEmit` and `npm run build` exit `0`.

---

### Task 2: Unified Navigation Registry, Shell & Motion Primitives

**Files:**
- Create: `lib/design/navigation.ts`
- Create: `components/layout/QuickJumpPalette.tsx`
- Create: `__tests__/lib/design/navigation.test.ts`
- Modify: `components/layout/Sidebar.tsx`
- Modify: `components/layout/MobileNav.tsx`
- Modify: `components/layout/Header.tsx`
- Modify: `components/layout/PageHeader.tsx`
- Modify: `components/theme-toggle.tsx`
- Modify: `app/(app)/layout.tsx`
- Modify: `app/(app)/loading.tsx`
- Modify: `components/motion/AnimatedCard.tsx`
- Modify: `components/motion/PageTransition.tsx`
- Modify: `components/motion/StaggerContainer.tsx`
- Modify: `components/motion/NumberCounter.tsx`

**Interfaces:**
- Produces `NAV_GROUPS`, `ALL_NAV_ITEMS`, `findNavItemByPath(pathname: string)` in `lib/design/navigation.ts`.

- [ ] **Step 1:** Write failing unit test `__tests__/lib/design/navigation.test.ts` asserting 4 groups, unique hrefs, unique icon keys, inclusion of `/notes` and `/grade-scales`, and `findNavItemByPath` matching nested dynamic paths (`/subjects/abc`, `/semesters/123`, `/notes/abc`, `/career/tum`).
- [ ] **Step 2:** Run `npx jest __tests__/lib/design/navigation.test.ts` -> Expected FAIL (module not found).
- [ ] **Step 3:** Implement `lib/design/navigation.ts` and `components/layout/QuickJumpPalette.tsx` (`⌘K` dialog with keyboard filtering and Phosphor icons).
- [ ] **Step 4:** Run `npx jest __tests__/lib/design/navigation.test.ts` -> Expected PASS.
- [ ] **Step 5:** Redesign `Sidebar.tsx`, `MobileNav.tsx`, `Header.tsx`, `PageHeader.tsx`, `theme-toggle.tsx`, `app/(app)/layout.tsx`, `app/(app)/loading.tsx`, and `components/motion/*` using Studio Ceramic surfaces, `@phosphor-icons/react`, and non-blocking `PageTransition`.
- [ ] **Step 6:** Run `npx tsc --noEmit` and `npx jest __tests__/lib/design/navigation.test.ts` -> PASS.

---

### Task 3: UI Primitive Kit & Shared Feedback Components

**Files:**
- Modify: `components/ui/card.tsx`, `button.tsx`, `input.tsx`, `textarea.tsx`, `select.tsx`, `tabs.tsx`, `badge.tsx`, `dialog.tsx`, `sheet.tsx`, `dropdown-menu.tsx`, `progress.tsx`, `slider.tsx`, `table.tsx`, `checkbox.tsx`, `calendar.tsx`, `popover.tsx`, `tooltip.tsx`, `avatar.tsx`, `label.tsx`, `form.tsx`, `skeleton.tsx`
- Modify: `components/shared/EmptyState.tsx`, `ErrorBoundary.tsx`, `LoadingSkeleton.tsx`

- [ ] **Step 1:** Update all `components/ui/*` primitives to `.clay-surface` / `.clay-well` / `.clay-pill` styling, consistent radius tokens, WCAG AA contrast/focus rings, and Phosphor icons (`@phosphor-icons/react`).
- [ ] **Step 2:** Update `EmptyState.tsx`, `ErrorBoundary.tsx`, and `LoadingSkeleton.tsx` to use Phosphor duotone medallions and ceramic clay card styling.
- [ ] **Step 3:** Run `npx tsc --noEmit` and `npx jest components/subjects/__tests__/MarksTable.test.tsx`.

---

### Task 4: Wave 1 — Public Landing, About & Auth Pages

**Files:**
- Modify: `app/page.tsx`
- Modify: `app/about/page.tsx`
- Modify: `app/(auth)/layout.tsx`, `app/(auth)/login/page.tsx`, `app/(auth)/register/page.tsx`

- [ ] **Step 1:** Redesign `app/page.tsx` with asymmetric editorial split hero (left copy + pill CTAs, right sculpted interactive Studio Ceramic preview cards), clean nav bar, `min-h-[100dvh]`, and zero AI-slop copy.
- [ ] **Step 2:** Redesign `app/about/page.tsx` with varied section rhythm, Phosphor SSR icons, and consistent ceramic surfaces (zero multi-color SaaS icon grid or em-dashes).
- [ ] **Step 3:** Redesign `app/(auth)/layout.tsx`, `login/page.tsx`, and `register/page.tsx` with warm Studio Ceramic backdrop, sculpted auth container, accessible contrast, and realistic placeholder (`Aarav Mehta`).
- [ ] **Step 4:** Verify `npx tsc --noEmit`.

---

### Task 5: Wave 2 — Core Academic Workspace (Dashboard, Semesters, Subjects, Marks, Notes, Profile)

**Files:**
- Modify: `app/(app)/dashboard/page.tsx`, `components/dashboard/*` (`DashboardClient.tsx`, `HeroMetricsBarometer.tsx`, `OverviewCards.tsx`, `DashboardActionHub.tsx`, `QuickGradeTuner.tsx`, `RiskAlerts.tsx`)
- Modify: `app/(app)/semesters/page.tsx`, `app/(app)/semesters/[id]/page.tsx`, `components/semesters/*`
- Modify: `app/(app)/subjects/page.tsx`, `app/(app)/subjects/[id]/*`, `app/(app)/subjects/new/*`, `components/subjects/*`
- Modify: `app/(app)/marks/page.tsx`, `components/marks/*`, `app/(app)/marking-schemes/page.tsx`, `components/marking-schemes/*`, `app/(app)/grade-scales/page.tsx`, `components/grade-scales/*`
- Modify: `app/(app)/notes/page.tsx`, `app/(app)/notes/[subjectId]/page.tsx`, `app/(app)/profile/page.tsx`, `app/(app)/profile/ProfileClient.tsx`

- [ ] **Step 1:** Redesign dashboard + hero barometers (`HeroMetricsBarometer`, `OverviewCards` converted to CSS Grid, `DashboardActionHub`, `QuickGradeTuner`, `RiskAlerts`) using sage/terracotta/ochre ceramic tokens and Phosphor icons.
- [ ] **Step 2:** Redesign Semesters, Subjects (including 360 hub tabs and `MarksTable`), Marks, Marking Schemes, Grade Scales, Notes, and Profile modules.
- [ ] **Step 3:** Run `npx tsc --noEmit` and `npx jest components/subjects/__tests__/MarksTable.test.tsx`.

---

### Task 6: Wave 3 — Charts, Analytics, Strategy & Simulators

**Files:**
- Modify: `components/charts/*` (`CGPAProgressionChart.tsx`, `CreditWeightedChart.tsx`, `CustomTooltip.tsx`, `GradeDistributionPie.tsx`, `SGPATrendChart.tsx`, `SubjectAttendanceChart.tsx`, `SubjectComparisonChart.tsx`)
- Modify: `app/(app)/calculator/*`, `app/(app)/attendance/*`, `components/attendance/*`
- Modify: `app/(app)/health/*`, `app/(app)/compare/*`
- Modify: `app/(app)/predictions/*`, `components/predictions/*`
- Modify: `app/(app)/target-grade/*`, `components/target-grade/*`
- Modify: `app/(app)/what-if/*`, `app/(app)/strategy/*`, `components/strategy/*`, `components/simulator/*`

- [ ] **Step 1:** Update all 7 Recharts components + `CustomTooltip` to use `var(--chart-1..5)` and `.clay-surface` styling.
- [ ] **Step 2:** Redesign Calculator, Attendance (all 7 attendance components), Health, Compare, Predictions, Target Grade, What-If, and Strategy modules.
- [ ] **Step 3:** Run `npx tsc --noEmit` and `npx jest components/charts/__tests__/Charts.test.tsx`.

---

### Task 7: Wave 4 — AI, Career, Records & Full Verification

**Files:**
- Modify: `app/(app)/chat/page.tsx`, `components/chat/*`
- Modify: `app/(app)/scanner/page.tsx`, `components/scanner/*`
- Modify: `app/(app)/transcript/page.tsx`, `app/(app)/pyq/page.tsx`
- Modify: `app/(app)/career/*`, `components/career/*`
- Modify: `app/(app)/achievements/page.tsx`, `app/(app)/export/page.tsx`
- Modify: `package.json` (remove unused `lucide-react` once zero imports remain)

- [ ] **Step 1:** Redesign Chat, Smart Scanner, Transcript Parser, PYQ Analyzer, Career Center (all 5 sub-routes + `ReadinessRadar`, `ChecklistTracker`, `UniversityFitCard`), Achievements, and Export Center; replace all `alert()` calls with `sonner` toasts.
- [ ] **Step 2:** Audit entire codebase: `grep -rn "lucide-react" app components` -> 0 matches; grep for em-dashes in UI strings and `John Doe`.
- [ ] **Step 3:** Uninstall `lucide-react` cleanly if unused anywhere.
- [ ] **Step 4:** Run full verification gate:
  - `npx next typegen && npx tsc --noEmit` -> exit 0
  - `npm run lint` -> verify zero new errors/warnings
  - `npm test` -> all suites & tests pass
  - `npm run build` -> exit 0

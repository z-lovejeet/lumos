# Lumos Cozy Clay UI/UX Redesign Specification

**Date:** 2026-12-10  
**Scope:** Full-application visual, typographic, shell, motion, primitive, chart, and page-level redesign across all routes and UI components in Lumos.  
**Approach:** Approach B — Studio Ceramic & Sage design token system, self-hosted typography, grouped studio rail + `⌘K` Quick Jump switcher, unified motion primitives, full `@phosphor-icons/react` icon migration, and a 4-wave overhaul of every page and feature component.

---

## 1. Design Direction & Anti-Slop Principles

- **Aesthetic Family:** **Studio Ceramic & Sage** with **Refined Sculpted Ceramic** tactile depth.
- **Core Rule:** Warm, matte ceramic surfaces lit by a consistent top-left studio light source (`inset 0 1px 0` top bevel + warm tinted shadow), paired with soft recessed clay wells (`inset` shadow) for inputs, tracks, and tabs.
- **Zero AI-Slop Constraints:**
  - Replace `Inter` and `Outfit` with self-hosted `Plus Jakarta Sans` + `Geist Mono`.
  - Eliminate all `lucide-react` imports in favor of `@phosphor-icons/react`.
  - Remove all indigo/purple/blue AI gradients, `backdrop-blur-xl` frosted glass wrappers on static cards, hardcoded `#3b82f6` / `blue-500` / `violet-500` / `slate-*` / `zinc-*` colors, generic `John Doe` placeholders, browser `alert()` dialogs, and em-dashes (`—`) in UI copy.
  - Maintain consistent sentence-case headings and `tabular-nums` on all numeric metrics (SGPA, CGPA, credits, attendance, marks, weights).
- **Preservation Guarantees:**
  - Preserve all existing Next.js route slugs, query parameters, Server Actions, API endpoints, Prisma queries, and form field names/behaviors.
  - Keep Light, Dark, and System mode switching via `next-themes` (`ThemeToggle`).

---

## 2. Design Tokens, Lighting & Typography

### 2.1 Self-Hosted Typography (`app/layout.tsx`, `app/globals.css`)
- **Primary Display & UI Sans:** `Plus Jakarta Sans` via `@fontsource-variable/plus-jakarta-sans` (self-hosted WOFF2, works offline and in production with zero Google Fonts network dependency). Mapped to `--font-sans` and `--font-heading`.
  - Display headings: `tracking-[-0.025em]`, `leading-[1.1]`, font-weight `700`/`600`.
  - Body text: comfortable reading widths (`max-w-[65ch]` for prose), weights `400`, `500`, `600`.
- **Numeric & Code Mono:** `Geist Mono` via `geist/font/mono`, mapped to `--font-mono`. Applied with `font-variant-numeric: tabular-nums` via `.tabular-nums` / `.font-mono` on GPAs, percentages, table cells, sliders, and counters.

### 2.2 Color Palette (`app/globals.css`)
- **Light Mode (Warm Porcelain):**
  - `--background`: `#F6F2EA` (warm alabaster porcelain canvas)
  - `--foreground`: `#1F1D1A` (deep warm charcoal ink)
  - `--card` / `--popover`: `#FCF9F4` (matte ceramic tile)
  - `--secondary` / `--muted`: `#EDE7DC` (recessed clay well)
  - `--muted-foreground`: `#666057` (warm mineral stone)
  - `--border` / `--input`: `#E4DDD0` (soft travertine hairline)
  - `--primary`: `#3F6E5D` (eucalyptus sage) / `--primary-foreground`: `#FCF9F4`
  - `--accent`: `#E8EFEA` / `--accent-foreground`: `#26493D`
  - `--destructive`: `#B94A3B` / `--warning`: `#C46B48` (kiln terracotta) / `--success`: `#3F6E5D` / `--info`: `#3F6D78`
  - `--sidebar`: `#F2ECE2` / `--sidebar-border`: `#E4DDD0`
- **Dark Mode (Smoked Stone):**
  - `--background`: `#161513` (warm smoked obsidian)
  - `--foreground`: `#F3EFE7` (warm cream ink)
  - `--card` / `--popover`: `#1F1D1A` (smoked matte clay)
  - `--secondary` / `--muted`: `#26231F` (warm dark well)
  - `--muted-foreground`: `#A19A8F` (warm ash)
  - `--border` / `--input`: `#2E2A25` (warm umber hairline)
  - `--primary`: `#6AA68F` (lit sage) / `--primary-foreground`: `#141917`
  - `--accent`: `#22302B` / `--accent-foreground`: `#D7EAE2`
  - `--destructive`: `#DC6E5D` / `--warning`: `#DA8462` / `--success`: `#6AA68F` / `--info`: `#689AA6`
  - `--sidebar`: `#1A1815` / `--sidebar-border`: `#2E2A25`
- **Unified 5-Tone Chart Palette (`--chart-1` .. `--chart-5`):**
  1. Eucalyptus Sage (`#3F6E5D` / `#6AA68F`)
  2. Kiln Terracotta (`#C46B48` / `#DA8462`)
  3. Muted Ochre (`#B68436` / `#D4A14E`)
  4. Mineral Teal (`#3F6D78` / `#689AA6`)
  5. Dusty Plum (`#7B5D73` / `#A8849E`)

### 2.3 Clay Surface & Well Utility Classes (`app/globals.css`)
- **`.clay-surface`:** Matte ceramic card with warm ambient shadow (`0 10px 28px -12px rgba(56, 45, 32, 0.14), 0 2px 6px -1px rgba(56, 45, 32, 0.06)` in light; `0 12px 30px -12px rgba(0, 0, 0, 0.45)` in dark), top-left bevel (`inset 0 1px 0 rgba(255, 255, 255, 0.85)` light / `rgba(255, 255, 255, 0.06)` dark), subtle bottom lip, and `1px solid var(--border)`.
- **`.clay-surface-interactive`:** Adds smooth `220ms cubic-bezier(0.22, 1, 0.36, 1)` hover lift (`-translate-y-0.5`), warmed border tint, and subtle shadow expansion without heavy bounce.
- **`.clay-well`:** Recessed clay inset container (`inset 0 2px 5px rgba(72, 58, 42, 0.09), inset 0 -1px 0 rgba(255, 255, 255, 0.65)` in light; `inset 0 2px 6px rgba(0, 0, 0, 0.45)` in dark) for inputs, textareas, tabs tracks, progress tracks, and inner metric trays.
- **`.clay-pill`:** Tactile raised pill (`rounded-full`) for primary buttons, active tabs, and status chips with `active:scale-[0.985]` press compression.
- **`.bg-noise`:** Fixed `pointer-events-none` subtle mineral grain (`opacity-[0.025]`).

### 2.4 Shape Consistency Lock
- Hero containers & bento shells: `rounded-3xl` (`24px`)
- Standard cards & dialogs: `rounded-[1.25rem]` (`20px`)
- Recessed wells, inputs, inner tiles, nav items: `rounded-xl` (`12px`)
- Primary CTAs & status pills: `rounded-full`

---

## 3. Navigation, App Shell & Motion Architecture

### 3.1 Single Navigation Registry (`lib/design/navigation.ts`)
Consolidates all 20 primary routes into 4 collapsible groups shared by Desktop Rail, Mobile Drawer, Header breadcrumbs, and `⌘K` Quick Jump:
1. **Overview:** Dashboard (`/dashboard`), Semester Health (`/health`), Compare Semesters (`/compare`)
2. **Academics:** Semesters (`/semesters`), Subjects (`/subjects`), Marks Entry (`/marks`), Attendance (`/attendance`), Study Notes (`/notes`)
3. **Strategy & AI:** Predictions (`/predictions`), Target Grade (`/target-grade`), What-If Strategy (`/what-if`), GPA Calculator (`/calculator`), AI Copilot (`/chat`)
4. **Tools & Records:** Smart Scanner (`/scanner`), Transcript Parser (`/transcript`), PYQ Analyzer (`/pyq`), Marking Schemes (`/marking-schemes`), Grade Scales (`/grade-scales`), Career Center (`/career`), Achievements (`/achievements`), Export Center (`/export`), Profile (`/profile`)

Every route receives a unique `@phosphor-icons/react` glyph identifier and description for `⌘K` search.

### 3.2 Desktop Rail, Header & Quick Jump (`components/layout/*`)
- **Desktop Sidebar (`Sidebar.tsx`):** Warm matte ceramic left rail (`w-64 lg:w-72`) with brand seal, quick-search button (`⌘K`), 4 collapsible accordion/expanded route groups (persisting group state locally), `layoutId="sidebar-nav-pill"` sage clay active indicator, and subtle footer link to `/profile` & `/about`.
- **Header (`Header.tsx`):** Slim `h-16` sticky header (`bg-background/90 backdrop-blur-md border-b border-border/80`) with `MobileNav` trigger on mobile, active route group + page title breadcrumb, recessed `Quick Jump (⌘K)` trigger, `ThemeToggle`, and squircle user menu (`rounded-xl`).
- **Quick Jump (`QuickJumpPalette.tsx`):** Keyboard-accessible (`Cmd+K` / `Ctrl+K`) ceramic modal to filter and navigate to any route immediately.
- **Mobile Nav (`MobileNav.tsx`):** Grouped ceramic sheet drawer consuming `lib/design/navigation.ts`.

### 3.3 Motion Architecture (`lib/animations/variants.ts`, `components/motion/*`)
- Wrap root tree in `<MotionConfig reducedMotion="user">` inside `app/layout.tsx`.
- Replace blocking `AnimatePresence mode="wait"` in `PageTransition.tsx` with non-blocking `motion.div` key-driven mount transition (`opacity: 0 -> 1`, `y: 8 -> 0`, spring `stiffness: 340, damping: 32`) so Next.js App Router transitions are instant and silky.
- Standardize `claySpring` (`stiffness: 320, damping: 28`), `clayPress` (`scale: 0.985`), `StaggerContainer`, `AnimatedCard`, and `NumberCounter` (tabular mono numeric spring).

---

## 4. Icon Migration & UI Primitive Kit

### 4.1 `@phosphor-icons/react` Rules
- Install `@phosphor-icons/react`.
- Client Components import from `@phosphor-icons/react`; Server Components import from `@phosphor-icons/react/dist/ssr` (preventing React Context errors in RSCs).
- Standardize `weight="regular"` for buttons, navigation, and inline controls; `weight="duotone"` for hero medallions, empty states, and feature cards.
- Remove `lucide-react` from `app/` and `components/` (and uninstall or ensure zero imports remain in source).

### 4.2 Primitive Components (`components/ui/*`, `components/shared/*`, `components/theme-toggle.tsx`)
- Upgrade all 21 primitives (`card`, `button`, `input`, `textarea`, `select`, `tabs`, `badge`, `dialog`, `sheet`, `dropdown-menu`, `progress`, `slider`, `table`, `checkbox`, `calendar`, `popover`, `tooltip`, `avatar`, `label`, `form`, `skeleton`) to consume `.clay-surface`, `.clay-well`, and `.clay-pill` styles with WCAG AA focus rings and consistent radius hierarchy.
- Upgrade `EmptyState` (accepting Phosphor `Icon` component), `ErrorBoundary`, `LoadingSkeleton`, `PageHeader`, and `app/(app)/loading.tsx` to warm ceramic skeleton tiles and calm actionable empty states.

---

## 5. Charts & Feature Waves

### 5.1 Charts (`components/charts/*`)
Update all 7 chart components (`SGPATrendChart`, `CGPAProgressionChart`, `CreditWeightedChart`, `GradeDistributionPie`, `SubjectAttendanceChart`, `SubjectComparisonChart`, `CustomTooltip`) and `ReadinessRadar` (`components/career/ReadinessRadar.tsx`) to use `--chart-1`..`--chart-5`, warm gridlines, `.clay-surface` cards, `.clay-surface` custom tooltips, and `tabular-nums`.

### 5.2 Four Execution Waves
- **Wave 1 — Foundation, Shell, Primitives, Public & Auth:**
  - Tokens, self-hosted fonts, `@phosphor-icons/react` install, navigation registry, shell (`Sidebar`, `MobileNav`, `Header`, `QuickJumpPalette`, `PageHeader`), motion primitives, UI kit, shared states, `app/page.tsx` (editorial asymmetric split ceramic hero + live preview panel), `app/about/page.tsx` (varied layout sections, no generic color-tile grid), `app/(auth)/*` (framed ceramic auth surface, remove `John Doe`).
- **Wave 2 — Core Academic Workspace:**
  - `/dashboard` + `components/dashboard/*` (convert `OverviewCards` from flex `calc()` to responsive CSS Grid, harmonize `HeroMetricsBarometer`, `DashboardActionHub`, `QuickGradeTuner`, `RiskAlerts`).
  - `/semesters`, `/semesters/[id]`, `/subjects`, `/subjects/[id]`, `/subjects/new` + `components/semesters/*` + `components/subjects/*`.
  - `/marks`, `/marking-schemes`, `/grade-scales`, `/notes`, `/notes/[subjectId]`, `/profile`.
- **Wave 3 — Analytics, Strategy & Simulators:**
  - All 7 chart components (`components/charts/*`), `/calculator`, `/attendance`, `/health`, `/compare`, `/predictions`, `/target-grade`, `/what-if`, `/strategy` + `components/attendance/*`, `components/predictions/*`, `components/target-grade/*`, `components/strategy/*`, `components/simulator/*`.
- **Wave 4 — AI, Career, Records & Verification:**
  - `/chat`, `/scanner`, `/transcript`, `/pyq`, `/career`, `/career/ms-abroad`, `/career/tum`, `/career/internships`, `/career/projects`, `/achievements`, `/export`, plus `components/chat/*`, `components/scanner/*`, `components/career/*`.
  - Replace all remaining `alert()` calls (`scanner/page.tsx`, `export/page.tsx`, `pyq/page.tsx`, `transcript/page.tsx`) with `sonner` toasts.

---

## 6. Testing & Verification Criteria

- **Type Safety:** `npx next typegen && npx tsc --noEmit` exits `0`.
- **Production Build:** `npm run build` exits `0` (verifying self-hosted fonts + RSC/Client Phosphor boundaries).
- **Automated Tests:** `npm test` passes all existing + updated unit/component tests (including `Charts.test.tsx`, `MarksTable.test.tsx`, and new tests for `navigation.ts` / `QuickJumpPalette` / UI primitives).
- **Lint & Icon Audit:** `grep -rn "lucide-react" app components` returns 0 matches; `npm run lint` introduces zero new errors/warnings.
- **Visual & Responsive Audit:** Verify Light (`Warm Porcelain`) and Dark (`Smoked Stone`) tokens, mobile single-column collapse (`< 768px`), contrast, and `prefers-reduced-motion` support.

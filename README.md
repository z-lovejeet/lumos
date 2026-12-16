<div align="center">
  <a href="https://lumos-mauve.vercel.app">
    <img src="docs/assets/readme/hero-banner.svg" width="100%" alt="Lumos — Studio Academic OS Banner" />
  </a>

  <br />

  <p>
    <a href="https://lumos-mauve.vercel.app"><strong>Live Demo</strong></a> •
    <a href="#design-system">Design System</a> •
    <a href="#capabilities">Capabilities</a> •
    <a href="#tech-stack">Tech Stack</a> •
    <a href="#architecture">Architecture</a> •
    <a href="#ai-pipeline">AI Pipeline</a> •
    <a href="#api-reference">API Reference</a> •
    <a href="#folder-structure">Structure</a> •
    <a href="#setup">Setup</a> •
    <a href="#license">License</a>
  </p>

  <p>
    <a href="https://lumos-mauve.vercel.app"><img src="https://img.shields.io/badge/Live_Demo-Vercel-3F6E5D?style=for-the-badge&logo=vercel&logoColor=FCF9F4" alt="Live Demo on Vercel" /></a>
    <img src="https://img.shields.io/badge/Next.js_16-1F1D1A?style=for-the-badge&logo=nextdotjs&logoColor=FCF9F4" alt="Next.js 16" />
    <img src="https://img.shields.io/badge/React_19-3F6D78?style=for-the-badge&logo=react&logoColor=FCF9F4" alt="React 19" />
    <img src="https://img.shields.io/badge/TypeScript_5-3F6E5D?style=for-the-badge&logo=typescript&logoColor=FCF9F4" alt="TypeScript" />
    <img src="https://img.shields.io/badge/Tailwind_CSS_v4-C46B48?style=for-the-badge&logo=tailwindcss&logoColor=FCF9F4" alt="Tailwind CSS v4" />
    <img src="https://img.shields.io/badge/Prisma_7-2F2B25?style=for-the-badge&logo=prisma&logoColor=FCF9F4" alt="Prisma 7" />
    <img src="https://img.shields.io/badge/PostgreSQL-3F6D78?style=for-the-badge&logo=postgresql&logoColor=FCF9F4" alt="PostgreSQL" />
    <img src="https://img.shields.io/badge/Supabase_Auth-3F6E5D?style=for-the-badge&logo=supabase&logoColor=FCF9F4" alt="Supabase" />
    <img src="https://img.shields.io/badge/Phosphor_Icons-C46B48?style=for-the-badge&logo=phosphoricons&logoColor=FCF9F4" alt="Phosphor Icons" />
    <img src="https://img.shields.io/badge/Framer_Motion-1F1D1A?style=for-the-badge&logo=framer&logoColor=FCF9F4" alt="Framer Motion" />
    <img src="https://img.shields.io/badge/Jest-31_Suites_Passing-3F6E5D?style=for-the-badge&logo=jest&logoColor=FCF9F4" alt="Jest Tests" />
    <a href="./LICENSE"><img src="https://img.shields.io/badge/License-MIT-C46B48?style=for-the-badge" alt="MIT License" /></a>
  </p>
</div>

<p align="center">
  <img src="docs/assets/readme/section-divider.svg" width="100%" alt="" />
</p>

<a id="design-system"></a>
<h2>
  <img src="docs/assets/readme/icons/palette.svg" width="24" height="24" align="absmiddle" alt="" />&nbsp;
  Studio Ceramic &amp; Sage Design System
</h2>

**Lumos** is a full-stack academic operating system built to replace spreadsheet guesswork with calm mathematical clarity. Every page, chart, form, and simulator is crafted around tactile **Warm Porcelain** (light) and **Smoked Stone** (dark) ceramic surfaces, Eucalyptus Sage & Kiln Terracotta accents, crisp `tabular-nums` alignment, and responsive PWA support.

<p align="center">
  <img src="docs/assets/readme/palette-tokens.svg" width="100%" alt="Studio Ceramic Light and Dark Theme Color Tokens" />
</p>

<p align="center">
  <img src="docs/assets/readme/section-divider.svg" width="100%" alt="" />
</p>

<a id="capabilities"></a>
<h2>
  <img src="docs/assets/readme/icons/modules.svg" width="24" height="24" align="absmiddle" alt="" />&nbsp;
  Core Capabilities
</h2>

<p align="center">
  <img src="docs/assets/readme/capabilities-grid.svg" width="100%" alt="Lumos 6 Core Platform Modules" />
</p>

| Pillar | Routes | Highlights |
| :--- | :--- | :--- |
| **Core Academics** | `/dashboard`, `/semesters`, `/subjects`, `/marks`, `/notes` | Custom marking schemes (`/marking-schemes`), grade scales (`/grade-scales`), 360° subject hubs, and rich notes |
| **Attendance & Health** | `/attendance`, `/health`, `/compare` | Per-course bunk buffers (`≥ 75%`), calendar heatmaps, semester health audits, and multi-term Recharts comparisons |
| **Simulators & Strategy** | `/calculator`, `/what-if`, `/target-grade`, `/strategy`, `/predictions` | Reverse-engineered required marks, interactive grade sliders, credit-impact prioritization, and trend forecasting |
| **AI Copilot & Parsers** | `/chat`, `/scanner`, `/transcript`, `/pyq` | DB-grounded Gemini & Groq study assistant, OCR marks scanner, transcript importer, and PYQ analyzer |
| **Career & Records** | `/career/*`, `/achievements`, `/export`, `/profile` | MS Abroad & TUM readiness radar, project/internship trackers, achievement badges, and PDF/XLSX/CSV reports |

<p align="center">
  <img src="docs/assets/readme/section-divider.svg" width="100%" alt="" />
</p>

<a id="tech-stack"></a>
<h2>
  <img src="docs/assets/readme/icons/sparkle.svg" width="24" height="24" align="absmiddle" alt="" />&nbsp;
  Tech Stack
</h2>

### Frontend & UI
- **Framework:** [Next.js 16](https://nextjs.org/) (App Router + Turbopack) & React 19
- **Language:** [TypeScript 5](https://www.typescriptlang.org/)
- **Design Tokens:** **Studio Ceramic & Sage** (`app/globals.css` — Tailwind CSS v4 `@theme inline`, `.clay-surface`, `.clay-well`, `.clay-pill`)
- **Typography:** Plus Jakarta Sans (`@fontsource-variable/plus-jakarta-sans`) & Geist Mono (`geist/font/mono`)
- **Components & Icons:** [Base UI](https://base-ui.com/) + [shadcn/ui](https://ui.shadcn.com/) & [Phosphor Icons](https://phosphoricons.com/) (`@phosphor-icons/react`)
- **Charts & Motion:** [Recharts](https://recharts.org/) & [Framer Motion](https://www.framer.com/motion/)
- **State & PWA:** [Zustand](https://zustand-demo.pmnd.rs/) & `@ducanh2912/next-pwa`

### Backend, Data & AI
- **Database & ORM:** PostgreSQL (`pg` + `@prisma/adapter-pg`) with [Prisma 7](https://www.prisma.io/)
- **Authentication:** [Supabase Auth](https://supabase.com/docs/guides/auth) via `@supabase/ssr` & Next.js `proxy.ts`
- **AI & OCR:** Google Gemini (`@google/generative-ai`), Groq (`groq-sdk`), `tesseract.js`, `pdf-parse`, & `zod`
- **Exports & Tests:** `jspdf` / `jspdf-autotable`, `xlsx`, & Jest (`@testing-library/react`)

<p align="center">
  <img src="docs/assets/readme/section-divider.svg" width="100%" alt="" />
</p>

<a id="architecture"></a>
<h2>
  <img src="docs/assets/readme/icons/layers.svg" width="24" height="24" align="absmiddle" alt="" />&nbsp;
  Architecture Overview
</h2>

Lumos uses a hybrid App Router architecture pairing React Server Components for initial database hydration with sculpted Client Components, isolated pure calculation engines under `lib/`, and boundary session refresh via `proxy.ts`.

<p align="center">
  <img src="docs/assets/readme/architecture-flow.svg" width="100%" alt="Lumos Full-Stack Request and Compute Architecture" />
</p>

1. **Request & Session Guard (`proxy.ts`):** Handles Supabase SSR cookie synchronization (`lib/supabase/middleware.ts`) before requests reach protected application routes.
2. **Server + Client Split:** Protected routes read PostgreSQL via `@prisma/adapter-pg` (`lib/prisma.ts`) on the server and stream rich interactive controls to Recharts, Framer Motion, and Zustand.
3. **Pure Math & Simulation Engines (`lib/`):** Isolated domain calculators (`calculations/`, `predictions/`, `strategy/`, `career/`, `alerts/`) tested across 31 Jest suites.

<p align="center">
  <img src="docs/assets/readme/section-divider.svg" width="100%" alt="" />
</p>

<a id="ai-pipeline"></a>
<h2>
  <img src="docs/assets/readme/icons/sparkle.svg" width="24" height="24" align="absmiddle" alt="" />&nbsp;
  AI Copilot &amp; OCR Pipeline
</h2>

<p align="center">
  <img src="docs/assets/readme/ai-pipeline.svg" width="100%" alt="AI Context Injection, LLM Routing, Validation, and Import Pipeline" />
</p>

- **Context Grounding (`lib/ai/prompt-builder.ts`):** Injects live semester CGPA/SGPA, course credits, marks, and attendance status into study assistant prompts.
- **Resilient Routing (`lib/ai/llm-router.ts` & `rule-engine.ts`):** Uses Google Gemini (`@google/generative-ai`) with Groq (`groq-sdk`) and deterministic rule fallbacks.
- **Document Scanning (`scanner` & `transcript`):** Combines `tesseract.js` OCR and `pdf-parse` extraction with Zod validation before saving via `/api/ai/bulk-import`.

<p align="center">
  <img src="docs/assets/readme/section-divider.svg" width="100%" alt="" />
</p>

<a id="api-reference"></a>
<h2>
  <img src="docs/assets/readme/icons/api.svg" width="24" height="24" align="absmiddle" alt="" />&nbsp;
  API Reference (28 Endpoints)
</h2>

Lumos exposes 28 route handlers under `app/api/*`:

<details open>
<summary><strong>AI, Predictions &amp; Strategy (9 endpoints)</strong></summary>

| Methods | Endpoint | Purpose |
| :--- | :--- | :--- |
| `GET`, `POST` | `/api/ai/chat` | Retrieve chat history or stream context-grounded AI copilot responses |
| `POST` | `/api/ai/parse` | Parse uploaded syllabus/transcript files (`tesseract.js` / `pdf-parse` + AI) |
| `POST` | `/api/ai/pyq` | Analyze previous-year question papers for topic frequency and prep plans |
| `POST` | `/api/ai/bulk-import` | Persist verified extracted subjects/marks from transcript or OCR scanner |
| `POST` | `/api/predictions/grade` | Predict target/final grades from weighted assessment scores |
| `POST` | `/api/predictions/sgpa` | Forecast semester SGPA scenarios across pending courses |
| `GET` | `/api/predictions/trend` | Return historical SGPA/CGPA progression trend summary |
| `GET` | `/api/strategy` | Compute prioritized semester study recommendations |
| `POST` | `/api/strategy/credit-impact` | Rank credit-weighted SGPA/CGPA sensitivity per course |

</details>

<details>
<summary><strong>Academics, Attendance, Notes &amp; Settings (11 endpoints)</strong></summary>

| Methods | Endpoint | Purpose |
| :--- | :--- | :--- |
| `GET`, `POST` | `/api/semesters` | List or create semesters |
| `GET`, `PATCH`, `DELETE` | `/api/semesters/[id]` | Read, update, or remove a semester |
| `GET`, `POST` | `/api/subjects` | List or create courses |
| `GET`, `PATCH`, `DELETE` | `/api/subjects/[id]` | Read, update, or delete a course |
| `GET`, `PUT` | `/api/subjects/[id]/marks` | Fetch or upsert assessment component marks |
| `GET`, `POST` | `/api/subjects/[id]/attendance` | Fetch or record subject attendance sessions |
| `POST` | `/api/attendance/manual` | Log manual attendance adjustments |
| `GET`, `POST` | `/api/notes` | List or create course notes |
| `GET`, `PATCH`, `DELETE` | `/api/notes/[id]` | Read, update, or remove a note |
| `GET`, `POST` | `/api/settings/grade-scale` | Fetch or save custom letter-to-grade-point scales |
| `GET`, `POST` | `/api/settings/marking-scheme` | Fetch or save custom assessment weight templates |

</details>

<details>
<summary><strong>Career, Achievements, Exports &amp; Health (8 endpoints)</strong></summary>

| Methods | Endpoint | Purpose |
| :--- | :--- | :--- |
| `GET` | `/api/achievements` | Evaluate unlocked academic milestones and badges |
| `GET`, `POST` | `/api/career/ms-abroad` | Track MS Abroad checklist items and profile readiness |
| `GET`, `POST` | `/api/career/tum` | Track TUM credit & prerequisite mapping checklists |
| `GET`, `POST`, `PATCH` | `/api/career/internships` | Manage internship pipeline items and readiness metrics |
| `POST` | `/api/export/pdf` | Generate formatted academic report PDF (`jspdf`) |
| `POST` | `/api/export/excel` | Generate structured `.xlsx` gradebook workbook (`xlsx`) |
| `POST` | `/api/export/csv` | Generate CSV grade export |
| `GET` | `/api/keep-alive` | Health / database keep-alive probe |

</details>

<p align="center">
  <img src="docs/assets/readme/section-divider.svg" width="100%" alt="" />
</p>

## Environment Variables

Create a `.env.local` file in the repository root (see `.env.example`):

| Variable | Description | Required | Example |
| :--- | :--- | :---: | :--- |
| `DATABASE_URL` | Pooled PostgreSQL connection string (Prisma runtime). | Yes | `"postgresql://postgres:...@db....supabase.co:6543/postgres?pgbouncer=true"` |
| `DIRECT_URL` | Direct PostgreSQL connection string for Prisma schema pushes. | Yes | `"postgresql://postgres:...@db....supabase.co:5432/postgres"` |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL. | Yes | `https://xyz.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase public anonymous key. | Yes | `eyJhbG...` |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service role key for server administration. | No | `eyJhbG...` |
| `GEMINI_API_KEY` | Google Gemini API key for AI chat and document parsing. | Yes | `AIzaSy...` |
| `GROQ_API_KEY` | Groq API key for LLM fallback routing. | No | `gsk_...` |
| `NEXT_PUBLIC_APP_URL` | Public base URL of the running Lumos app. | No | `http://localhost:3000` |

> [!WARNING]
> Never commit `.env.local` to version control (excluded via `.gitignore`).

<p align="center">
  <img src="docs/assets/readme/section-divider.svg" width="100%" alt="" />
</p>

<a id="folder-structure"></a>
<h2>
  <img src="docs/assets/readme/icons/folder.svg" width="24" height="24" align="absmiddle" alt="" />&nbsp;
  Project Structure
</h2>

<details>
<summary><strong>Click to expand the codebase directory tree (35 pages, 28 APIs, domain modules &amp; SVG docs)</strong></summary>

```text
.
├── app/
│   ├── (app)/                  # Protected workspace views (30 pages)
│   │   ├── achievements/       # Milestone badges & progress
│   │   ├── attendance/         # Bunk buffers, calendar heatmap & recovery
│   │   ├── calculator/         # SGPA/CGPA computation workspace
│   │   ├── career/             # Hub, ms-abroad/, tum/, internships/, projects/
│   │   ├── chat/               # Context-grounded AI Copilot
│   │   ├── compare/            # Multi-semester Recharts comparison
│   │   ├── dashboard/          # Hero barometer, alerts & quick grade tuner
│   │   ├── export/             # PDF, Excel & CSV export center
│   │   ├── grade-scales/       # Custom grading scales CRUD
│   │   ├── health/             # Semester health audit
│   │   ├── marking-schemes/    # Assessment weight templates CRUD
│   │   ├── marks/              # Centralized marks entry hub
│   │   ├── notes/              # Course list + [subjectId] workspace
│   │   ├── predictions/        # Grade & SGPA trend predictions
│   │   ├── profile/            # Profile & baseline CGPA settings
│   │   ├── pyq/                # Previous Year Question analyzer
│   │   ├── scanner/            # OCR marks scanner & bulk verification
│   │   ├── semesters/          # Terms overview + [id] detail view
│   │   ├── strategy/           # Credit-weighted priority workspace
│   │   ├── subjects/           # Courses list, new/, and [id] 360 hub
│   │   ├── target-grade/       # Degree & course target planners
│   │   ├── transcript/         # Transcript parser & importer
│   │   └── what-if/            # Interactive exam grade sliders
│   ├── (auth)/                 # Auth shell: login/ and register/
│   ├── about/                  # Capabilities & studio ethos overview
│   ├── api/                    # 28 Next.js route handlers
│   ├── auth/                   # OAuth callback & sign-out handlers
│   ├── globals.css             # Studio Ceramic tokens & clay utility classes
│   ├── icon.png                # App favicon
│   ├── layout.tsx              # Root HTML layout & Plus Jakarta Sans / Geist Mono
│   └── page.tsx                # Studio editorial landing page
│
├── components/
│   ├── attendance/             # Heatmaps, buffer cards & bunk simulator
│   ├── career/                 # Checklists, readiness radar & fit cards
│   ├── charts/                 # 7 Recharts components + custom ceramic tooltip
│   ├── chat/                   # Message bubbles, suggestions & window
│   ├── dashboard/              # Barometer, overview cards, risk alerts & tuner
│   ├── grade-scales/           # Grade scale manager & dialogs
│   ├── layout/                 # Sidebar, Header, MobileNav, PageHeader & QuickJump
│   ├── marking-schemes/        # Marking scheme templates, dialogs & barometer
│   ├── marks/                  # Marks entry table, dialogs & barometer
│   ├── motion/                 # AnimatedCard, NumberCounter, PageTransition & Stagger
│   ├── predictions/            # Prediction hero barometer, advisories & cards
│   ├── scanner/                # OCRUploader & ExtractedMarksTable
│   ├── semesters/              # Semester client, dialogs & barometer
│   ├── shared/                 # EmptyState, ErrorBoundary & LoadingSkeleton
│   ├── simulator/              # FeasibilityBadge, GradeSlider & SimulatedSGPACard
│   ├── strategy/               # WhatIfHeroBarometer & WhatIfSimulatorWorkspace
│   ├── subjects/               # Tabs, overview, marks table & course dialogs
│   ├── target-grade/           # Degree, semester & course target optimizers
│   └── ui/                     # Base UI / shadcn Studio Ceramic primitives
│
├── lib/
│   ├── achievements/           # Achievement evaluation rules
│   ├── ai/                     # LLM router, prompts, OCR/transcript/PYQ parsers
│   ├── alerts/                 # Academic & attendance risk detectors
│   ├── analysis/               # Semester health analytics
│   ├── animations/             # Ceramic spring presets
│   ├── calculations/           # SGPA, CGPA, percentage, buffer & predictor math
│   ├── career/                 # Curriculum mapping & MS readiness logic
│   ├── design/                 # Grouped navigation config & search keywords
│   ├── export/                 # PDF & Excel generators
│   ├── predictions/            # Trend, holistic & target planner algorithms
│   ├── strategy/               # Credit impact & strategy engine
│   ├── supabase/               # Browser, server & proxy clients
│   ├── prisma.ts               # PostgreSQL Prisma singleton
│   ├── utils.ts                # Shared helpers
│   └── validators.ts           # Zod validation schemas
│
├── __tests__/                  # Unit & component tests (31 suites / 143 tests)
├── docs/assets/readme/         # Custom Studio Ceramic SVGs for documentation
├── prisma/                     # PostgreSQL schema.prisma & seed script
├── public/                     # PWA icons & manifest
├── stores/academic-store.ts    # Zustand academic cache
├── types/career.ts             # Career & curriculum interfaces
├── prisma.config.ts            # Prisma CLI config
├── proxy.ts                    # Request proxy (Supabase SSR auth refresh)
└── vercel.json                 # Deployment & cron config
```

</details>

<p align="center">
  <img src="docs/assets/readme/section-divider.svg" width="100%" alt="" />
</p>

<a id="setup"></a>
<h2>
  <img src="docs/assets/readme/icons/setup.svg" width="24" height="24" align="absmiddle" alt="" />&nbsp;
  Setup &amp; Verification
</h2>

```bash
# 1. Clone and install dependencies
git clone https://github.com/z-lovejeet/lumos.git
cd lumos
npm install

# 2. Configure environment variables
cp .env.example .env.local

# 3. Push PostgreSQL schema and optionally seed sample data
npm run db:push
npm run db:seed

# 4. Run dev server or verify build & tests
npm run dev      # Local dev server at http://localhost:3000
npm run build    # Prisma generate + Next.js production build
npm test         # Run Jest suites (31 suites / 143 tests)
npm run lint     # Run ESLint across workspace
```

<p align="center">
  <img src="docs/assets/readme/section-divider.svg" width="100%" alt="" />
</p>

<a id="license"></a>
<h2>
  <img src="docs/assets/readme/icons/license.svg" width="24" height="24" align="absmiddle" alt="" />&nbsp;
  License
</h2>

Distributed under the [MIT License](./LICENSE). Copyright (c) 2026 Lovejeet Singh.

<br />

<div align="center">
  <a href="https://lumos-mauve.vercel.app">
    <img src="docs/assets/readme/footer-banner.svg" width="100%" alt="Lumos — Built by Lovejeet Singh" />
  </a>
</div>

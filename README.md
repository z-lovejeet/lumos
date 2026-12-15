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
    <a href="#setup">Setup</a>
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

---

## 🏗️ Architecture Overview

Lumos follows a modern, full-stack Next.js architecture heavily utilizing the App Router. 

```mermaid
graph TD
    Client[Client Browser/PWA] -->|HTTP / Server Actions| NextJS[Next.js 16 Server]
    NextJS -->|Supabase Proxy| Auth[Supabase Auth]
    NextJS -->|Prisma Client| Database[(PostgreSQL)]
    NextJS -->|REST API| Gemini[Gemini & Groq AI]
    
    subgraph "Core Logic (lib/)"
    Math[Calculations Engine]
    Pred[Predictions Engine]
    Strat[Strategy Engine]
    end
    
    NextJS --> Math
    NextJS --> Pred
    NextJS --> Strat
```

1. **Authentication:** Handled at the request boundary using Next.js Proxy (`proxy.ts`) and Supabase session refresh (`lib/supabase/middleware.ts`). Protected routes redirect unauthenticated users to `/login`.
2. **Data Fetching:** A hybrid approach using React Server Components for fast initial loads and Client Components for interactivity.
3. **AI Layer:** The AI logic (`lib/ai`) injects the user's current database state (grades, attendance) into the prompt context so the AI can provide personalized advice.

---

## ⚙️ Environment Variables

To run this project locally, you must create a `.env.local` file in the root directory.

| Variable | Description | Required | Example |
|----------|-------------|----------|---------|
| `DATABASE_URL` | Pooled PostgreSQL connection string (Prisma). | Yes | `"postgresql://postgres:...@db....supabase.co:6543/postgres?pgbouncer=true"` |
| `DIRECT_URL` | Direct PostgreSQL connection string for schema pushes/migrations. | Yes | `"postgresql://postgres:...@db....supabase.co:5432/postgres"` |
| `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase project URL. | Yes | `https://xyz.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase public anonymous key. | Yes | `eyJhbG...` |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service role key for server operations. | No | `eyJhbG...` |
| `GEMINI_API_KEY` | Google Gemini API key for AI & parsing features. | Yes | `AIzaSy...` |
| `GROQ_API_KEY` | Groq API key for LLM fallback routing. | No | `gsk_...` |
| `NEXT_PUBLIC_APP_URL` | Public base URL of the running Lumos app. | No | `http://localhost:3000` |

> [!WARNING]
> Never commit your `.env.local` file to version control. It is already added to `.gitignore`.

---

## 🛣️ API Documentation

Lumos utilizes Next.js API Routes (`app/api/*`) for data processing, AI interactions, and file exports. Below is the route map.

### AI & Predictions
- `POST /api/ai/chat` 
  - **Body:** `{ message: string, history: Array }`
  - **Returns:** AI streaming response.
- `POST /api/ai/parse` 
  - **Body:** `FormData` (Images/PDFs)
  - **Returns:** `{ extractedData: Object }` - OCR extracted syllabus/marks.
- `GET /api/predictions/grade`
  - **Returns:** `{ predictions: Array }` - Predicted grades for current semester.
- `GET /api/predictions/trend`
  - **Returns:** `{ trend: "up" | "down" | "stable", nextCGPA: number }`

### Academic Entities
- `GET /api/semesters` - Fetch all semesters.
- `POST /api/semesters` - Create a new semester.
- `GET /api/subjects` - Fetch all subjects.
- `POST /api/subjects/[id]/marks` - Add marks for a subject component.
- `POST /api/attendance/manual` - Add manual attendance record.

### Exports
- `GET /api/export/pdf` - Returns binary PDF of academic report.
- `GET /api/export/excel` - Returns binary XLSX file.
- `GET /api/export/csv` - Returns text/csv representation of grades.

### Career & Strategy
- `GET /api/career/ms-abroad` - Returns credit analysis for MS applications.
- `GET /api/career/tum` - Specific requirement checks for TUM Germany.
- `GET /api/strategy/credit-impact` - Calculates mathematical weight of subjects on CGPA.

---

## 📂 Complete Folder Structure & File Responsibilities

Below is the exhaustive file structure of the Lumos codebase and the exact purpose of every file and directory.

<details>
<summary><strong>Click to expand the full directory tree</strong></summary>

```text
.
├── app/                        # Next.js App Router root
│   ├── (app)/                  # Protected authenticated routes group
│   │   ├── dashboard/          # Main user dashboard overview
│   │   ├── calculator/         # Advanced SGPA/CGPA calculator
│   │   ├── career/             # Career & MS Abroad pathway mappers
│   │   ├── chat/               # Dedicated AI Copilot UI
│   │   ├── compare/            # Multi-semester visual comparison tool
│   │   ├── export/             # Data export hub (PDF/Excel)
│   │   ├── health/             # Semester health & risk analysis
│   │   ├── marking-schemes/    # CRUD for custom university marking schemes
│   │   ├── grade-scales/       # CRUD for custom university grade scales
│   │   ├── marks/              # Centralized marks entry portal
│   │   ├── notes/              # Subject specific notes and attachments
│   │   ├── predictions/        # Future grade and trend predictions
│   │   ├── profile/            # User profile and university settings
│   │   ├── pyq/                # Previous Year Questions analyzer
│   │   ├── scanner/            # OCR Document scanner for syllabus/marks
│   │   ├── semesters/          # Semester management
│   │   ├── strategy/           # AI-generated study priority lists
│   │   ├── subjects/           # Subject management and deep-dives
│   │   ├── transcript/         # Full academic transcript view
│   │   └── what-if/            # Interactive grade simulator sliders
│   ├── (auth)/                 # Public unauthenticated routes
│   │   ├── login/              # Supabase Login page
│   │   └── register/           # Supabase Registration page
│   ├── api/                    # Next.js Serverless API endpoints (See API Docs)
│   ├── auth/                   # Auth callback endpoints
│   ├── globals.css             # Studio Ceramic design tokens, Tailwind v4 theme & clay utilities
│   ├── icon.png                # Next.js default favicon (Lumos logo)
│   └── layout.tsx              # Root HTML layout, Plus Jakarta Sans & Geist Mono fonts
│
├── __tests__/                  # Jest unit and component test suites
│
├── components/                 # Reusable React components
│   ├── attendance/             # Attendance heatmaps & calculators
│   ├── career/                 # University fit cards & checklists
│   ├── charts/                 # Recharts graphs (Trends, Pies, Bars)
│   ├── chat/                   # AI chat interface elements
│   ├── dashboard/              # Dashboard summary cards & alerts
│   ├── layout/                 # Sidebar, Header, MobileNav, PageHeader, QuickJumpPalette
│   ├── motion/                 # Framer Motion animated wrappers
│   ├── scanner/                # File uploaders & OCR confirmation tables
│   ├── shared/                 # Empty states, loading skeletons, error boundaries
│   ├── simulator/              # Sliders and simulation badges
│   ├── subjects/               # Subject-specific tabs and forms
│   └── ui/                     # Base UI / shadcn ceramic primitive components
│
├── lib/                        # Core Application Business Logic
│   ├── achievements/           # Gamification and badge logic
│   ├── ai/                     # LLM Routers, Prompt Builders, Context Injectors
│   ├── alerts/                 # Risk detection algorithms (e.g., failing attendance)
│   ├── analysis/               # Health calculation logic
│   ├── animations/             # Framer Motion spring & transition presets
│   ├── calculations/           # Pure math functions for SGPA/CGPA/Attendance
│   ├── career/                 # Curriculum mapping algorithms
│   ├── design/                 # Grouped navigation map & search metadata
│   ├── export/                 # PDF (jspdf) and Excel (xlsx) generation logic
│   ├── predictions/            # Historical data trend algorithms
│   ├── strategy/               # Credit impact weighting logic
│   ├── supabase/               # Supabase Client and Server initializers
│   ├── prisma.ts               # Prisma ORM singleton instance
│   ├── utils.ts                # Tailwind merge and generic utilities
│   └── validators.ts           # Zod schemas for form validation
│
├── prisma/                     # Database ORM Configuration
│   ├── schema.prisma           # PostgreSQL database schema definition
│   └── seed.ts                 # Dummy data population script
│
├── public/                     # Static Assets (served at /)
│   ├── icon-192x192.png        # PWA Mobile Icon
│   ├── icon-512x512.png        # PWA High-Res Icon
│   └── manifest.json           # PWA Configuration Manifest
│
├── stores/                     # Global State Management
│   └── academic-store.ts       # Zustand store for caching academic data
│
├── types/                      # Global TypeScript definitions
│   └── career.ts               # Interfaces for MS Abroad parsing
│
├── components.json             # shadcn/ui configuration file
├── eslint.config.mjs           # Flat ESLint configuration
├── jest.config.js              # Jest testing configuration
├── next.config.ts              # Next.js config (Turbopack, PWA wrapping)
├── package.json                # Project dependencies and npm scripts
├── postcss.config.mjs          # Tailwind CSS v4 PostCSS processing config
├── prisma.config.ts            # Prisma CLI configuration
├── proxy.ts                    # Request proxy for Supabase session persistence
├── tsconfig.json               # TypeScript compiler configuration
└── vercel.json                 # Vercel deployment & cron configuration
```
</details>

---

## 🛠️ Setup Instructions

Follow these steps to run Lumos locally on your machine.

### 1. Clone and Install
```bash
# Clone the repository
git clone https://github.com/z-lovejeet/lumos.git

# Navigate into the project
cd lumos

# Install dependencies (NPM)
npm install
```

### 2. Configure Environment Variables
Copy the example environment file and fill in your Supabase, PostgreSQL, and Gemini/Groq keys.
```bash
cp .env.example .env.local
```

### 3. Database Setup (Prisma + PostgreSQL)
Push the Prisma schema to your PostgreSQL database and optionally seed sample data.
```bash
# Push schema to database
npm run db:push

# (Optional) Seed the database with test data
npm run db:seed
```

### 4. Run & Verify
Start the Next.js development server or run verification checks:
```bash
# Development server (http://localhost:3000)
npm run dev

# Production build
npm run build

# Unit & component tests (Jest)
npm test

# ESLint check
npm run lint
```

---

<div align="center">
  <p>Built with ❤️ by Lovejeet Singh</p>
</div>

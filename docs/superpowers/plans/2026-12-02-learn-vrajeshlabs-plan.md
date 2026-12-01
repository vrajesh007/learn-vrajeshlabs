# `learn.vrajeshlabs.com` Implementation Plan

> **For agentic workers:** Execute task-by-task using TDD for all core simulation/engine modules, clean git commits per task, and live browser + DevTools verification at completion.

**Goal:** Build `learn.vrajeshlabs.com` at `~/learn-vrajeshlabs` — a Monograph-styled interactive visual course studio covering Track 1 (Building With AI) and all 7 System Boundaries on the CampusHub teaching app, plus a Faculty Syllabus page, Pre-Ship Survival Kit, and real HTTP Cookie/CORS demo endpoints.

**Architecture:** Vite 6 + React 19 + TypeScript SPA with bespoke Monograph CSS tokens (dark `#0B0A08` + Classroom Light `#F3EDE2`), pure TypeScript simulation engines unit-tested with Vitest, purpose-built interactive SVG/DOM visualizers per boundary inside a shared split-screen `StudioShell`, and Cloudflare Pages Functions (`functions/api/auth-demo.ts`, `functions/api/cors-demo.ts`) mirrored in Vite dev middleware for real DevTools inspection.

**Tech Stack:** Vite, React 19, TypeScript (strict), React Router v7, Vitest, Web Crypto API (`PBKDF2`), Cloudflare Pages Functions.

**Spec:** `docs/superpowers/specs/2026-12-02-learn-vrajeshlabs-design.md`

## Global Constraints

- Repo path: `~/learn-vrajeshlabs` (never modify `~/portfolio`).
- Exact Monograph palette: dark (`#0B0A08`, `#14120F`, `#1C1915`, `#F6F2EA`, `#B8B1A4`, `#D4A359`) and Classroom Light (`#F3EDE2`, `#FFFFFF`, `#EAE3D5`, `#171512`, `#4A453C`, `#9A6B21`).
- Fonts: `Newsreader` (display headings), `Inter Tight` (UI/body), `JetBrains Mono` (code/headers/SQL/metrics).
- Design restraint: sentence-case labels (no ALL-CAPS eyebrows everywhere), no scattered card fade-ups, no decorative `→` on every button, zero horizontal overflow from `375px` to `1920px+`, keyboard focus rings, `prefers-reduced-motion` support.
- Copy voice: plain, senior-engineer prose; unified **CampusHub** teaching product; zero fabricated metrics or university endorsements.
- Real cross-origin CORS DevTools trigger: local Vite binds `localhost` + `127.0.0.1` and probes the opposite host; production supports `VITE_CORS_DEMO_ORIGIN` and labels itself as header-inspection mode if single-origin.
- Zero `tsc --noEmit` errors, zero Vite build errors, all Vitest tests green, zero runtime console errors verified in a live browser.

## Review Focus

1. **Unsanitized XSS preview executing in the real host DOM:** Boundary 1's XSS sandbox must parse and render user-typed HTML payloads strictly through our pure AST/token simulator (`parseHtmlForXssSandbox`), never passing user input to `dangerouslySetInnerHTML`, so `<img src=x onerror=alert(1)>` triggers the visual red exploit trace without executing on the host site. (Pinned by `tests/engines.test.ts`.)
2. **Empty or extreme user inputs crashing crypto/query/CORS simulations:** Empty passwords in Boundary 3 PBKDF2, empty comments in Boundary 1, or out-of-range row counts in Boundary 5 must return deterministic safe states without throwing or producing `NaN`. (Pinned by `tests/engines.test.ts`.)
3. **CORS DevTools probe misleadingly claiming cross-origin when same-origin:** `resolveCorsProbeTarget(windowOrigin, configuredOrigin)` must accurately distinguish cross-origin (`localhost` ↔ `127.0.0.1` or distinct `VITE_CORS_DEMO_ORIGIN`) from same-origin header-inspection mode. (Pinned by `tests/engines.test.ts` and `tests/api-handlers.test.ts`.)
4. **Destructive migration rollback falsely showing recovery:** In Boundary 7's column-drop incident, choosing `rollback` must show rollback failure (errors persist / rise because `advisor_id` column is gone) rather than recovering, while choosing `expand-contract` or `hotfix-schema-guard` recovers cleanly. (Pinned by `tests/engines.test.ts`.)
5. **Broken SPA deep-links or cookie/CORS API responses:** `/api/auth-demo` must emit `HttpOnly; SameSite=Lax; Path=/` in hardened mode and omit `HttpOnly` in vulnerable mode; `/api/cors-demo` must return exact `Access-Control-Allow-Origin` behavior for `open`, `strict`, and `misconfigured`; `public/_redirects` must fallback SPA routes without swallowing `/api/*`. (Pinned by `tests/api-handlers.test.ts`.)

---

### Task 1: Project Scaffolding, Toolchain & Shared API Logic

**Files:**
- Create: `package.json`, `tsconfig.json`, `vite.config.ts`, `index.html`, `.gitignore`
- Create: `src/lib/apiHandlers.ts` (shared pure Request/Response logic for auth-demo & cors-demo)
- Create: `functions/api/auth-demo.ts`, `functions/api/cors-demo.ts`
- Create: `public/_headers`, `public/_redirects`
- Test: `tests/api-handlers.test.ts`

**Interfaces:**
- Produces: `handleAuthDemo(req: { method: string; url: string; cookieHeader: string | null; isHttps: boolean })`, `handleCorsDemo(req: { method: string; url: string; origin: string | null })`

- [ ] Initialize git repo in `~/learn-vrajeshlabs`, create `package.json`, `tsconfig.json`, `index.html`, `.gitignore`, and install dependencies (`react`, `react-router-dom`, `vite`, `@vitejs/plugin-react`, `typescript`, `vitest`).
- [ ] Write failing unit tests in `tests/api-handlers.test.ts` asserting `auth-demo` cookie flags (`vulnerable` omits `HttpOnly`, `hardened` sets `HttpOnly; SameSite=Lax; Path=/` and adds `Secure` on HTTPS, `GET` echoes attached cookie) and `cors-demo` headers (`open`, `strict`, `misconfigured`, `OPTIONS` preflight).
- [ ] Implement `src/lib/apiHandlers.ts`, wire it into `functions/api/auth-demo.ts`, `functions/api/cors-demo.ts`, and Vite dev middleware in `vite.config.ts`.
- [ ] Create `public/_headers` and `public/_redirects`.
- [ ] Run `npx vitest run tests/api-handlers.test.ts` and confirm PASS; commit.

---

### Task 2: Core Simulation Engines & Curriculum Data (TDD)

**Files:**
- Create: `src/lib/engines.ts` (XSS AST/token inspector, CORS target resolver & preflight evaluator, PBKDF2 Web Crypto wrapper + hash comparison, SQL B-Tree & N+1 cost/EXPLAIN calculator, Bundle treemap calculator, Incident telemetry/recovery model)
- Create: `src/data/curriculum.ts`, `src/data/prAudits.ts`, `src/data/faculty.ts`, `src/data/checklists.ts`
- Test: `tests/engines.test.ts`

**Interfaces:**
- Produces: Pure deterministic functions consumed by all 8 interactive studios (`parseHtmlForXssSandbox`, `resolveCorsProbeTarget`, `evaluateCorsFlow`, `computeDbMetrics`, `computeBundleStats`, `evaluateIncidentAction`, `derivePbkdf2Hex`).

- [ ] Write failing tests in `tests/engines.test.ts` covering all 5 Review Focus items (XSS payload detection without execution, empty/extreme inputs, cross-origin vs same-origin CORS resolution, B-Tree vs full-scan & N+1 counts, bundle secret leak detection, destructive migration rollback failure).
- [ ] Implement `src/lib/engines.ts` and all 4 structured data modules (`curriculum.ts`, `prAudits.ts`, `faculty.ts`, `checklists.ts`).
- [ ] Run `npx vitest run` and confirm all tests PASS; commit.

---

### Task 3: Monograph Design System, Shared Chrome & Interactive System Map

**Files:**
- Create: `src/styles/tokens.css`, `src/styles/global.css`, `src/styles/studio.css`
- Create: `src/components/ThemeContext.tsx` (Dark Monograph / Classroom Light + Projector scale persisted in `localStorage`)
- Create: `src/components/Header.tsx`, `src/components/Footer.tsx`
- Create: `src/components/SystemMap.tsx` (interactive SVG/HTML 7-boundary CampusHub architecture diagram with live hover failure-surface callouts and keyboard navigation)
- Create: `src/components/StudioShell.tsx` (shared split-screen frame, Vibe-Coded/Hardened mode switch, sub-lab tabs, bottom verification + viva takeaway strip)
- Create: `src/components/CodeDiffView.tsx` (lightweight custom TypeScript/SQL/HTTP syntax highlighter + interactive clickable buggy-line PR reviewer)
- Create: `src/pages/HomePage.tsx`, `src/App.tsx`, `src/main.tsx`

- [ ] Build CSS token system, global Monograph styles, and studio layout styles with full light/dark + projector mode support and mobile responsiveness (`375px`–`1920px+`).
- [ ] Build `ThemeContext`, `Header`, `Footer`, `SystemMap`, `StudioShell`, and `CodeDiffView`.
- [ ] Wire `HomePage` and `App.tsx` router.
- [ ] Run `npx tsc --noEmit` and confirm 0 errors; commit.

---

### Task 4: Track 1 (AI Setup) & Boundaries 1–3 Studios

**Files:**
- Create: `src/labs/AiSetupStudio.tsx` (AI Harness loop animator, Model & Cost selector matrix, API key frontend leak vs server proxy simulator)
- Create: `src/labs/BrowserStudio.tsx` (XSS DOM-tree sandbox, Client Validation raw `fetch()` bypass, Async UI Race Condition timeline)
- Create: `src/labs/NetworkStudio.tsx` (Animated HTTP/CORS preflight flow + real cross-origin `/api/cors-demo` DevTools probe, CSRF two-tab forge + `SameSite` defense)
- Create: `src/labs/IdentityStudio.tsx` (Real Web Crypto PBKDF2 salting lab, Cookies/Sessions/JWT revocation + real `/api/auth-demo` DevTools probe, AuthN vs AuthZ IDOR tampering)

- [ ] Implement all 4 studios with genuine user input controls, "Try Breaking It" attack chips, live visual X-Rays, and CodeDiffView panels.
- [ ] Wire routes in `src/App.tsx`.
- [ ] Run `npx tsc --noEmit` and `npx vitest run`; commit.

---

### Task 5: Boundaries 4–7 Interactive Studios

**Files:**
- Create: `src/labs/AiReviewStudio.tsx` (4 realistic AI-generated CampusHub PR diffs: double-submit race condition, `O'Neill` SQL injection, IDOR grade export, LLM essay auto-grader prompt injection — click buggy lines to patch and re-run live exploits)
- Create: `src/labs/DataPerfStudio.tsx` (Animated 100k-row Full Scan vs B-Tree Index grid + `EXPLAIN ANALYZE`, N+1 vs JOIN query waterfall + p50/p95/p99 latency bar chart)
- Create: `src/labs/PackagingStudio.tsx` (Proportional Bundle Treemap + `dist/` `.env` secret leak scanner, `package-lock.json` & Supply-Chain Diff lab, Visual Git Vibe-Code Chaos vs Atomic Branch/Revert graph)
- Create: `src/labs/DeploymentStudio.tsx` (Localhost vs Production readiness probe diagram, Dual-Scenario Production Incident War Room with live SVG error/p99 telemetry, logs, rollback/feature-flag/expand-contract outcomes, and postmortem summary)

- [ ] Implement all 4 studios and wire routes in `src/App.tsx`.
- [ ] Run `npx tsc --noEmit` and `npx vitest run`; commit.

---

### Task 6: Faculty Syllabus Page, Pre-Ship Survival Kit & Deployment Runbook

**Files:**
- Create: `src/pages/FacultyPage.tsx` (14-week undergraduate syllabus, Bloom's progression, AI-era grading rubrics: Audit Labs, 5-Min DevTools Vivas, Incident Postmortems)
- Create: `src/pages/ChecklistsPage.tsx` (Filterable interactive Pre-Ship Survival Kit persisted in `localStorage` + copyable `AGENTS.md` AI-review rules)
- Create: `DEPLOY.md`, `README.md`

- [ ] Implement `FacultyPage`, `ChecklistsPage`, `DEPLOY.md`, and `README.md`.
- [ ] Wire routes in `src/App.tsx`.
- [ ] Run `npx tsc --noEmit && npm run build && npx vitest run`; commit.

---

### Task 7: Full Live Browser, DevTools & Responsive Verification

- [ ] Start `npm run dev` (`localhost` + `127.0.0.1`), inspect every route (`/`, `/ai-setup`, all 7 `/boundary/*`, `/faculty`, `/checklists`) in a live browser via `browser` subagent or headless inspection.
- [ ] Verify:
  - Zero console errors and zero uncaught page errors
  - Dark Monograph mode AND Classroom Light mode toggle cleanly with high contrast
  - Interactive flows work end-to-end (real PBKDF2 hashing, real `/api/auth-demo` cookie set, real cross-origin `/api/cors-demo` preflight, PR diff line-click patch, incident rollback failure on schema drop)
  - Zero horizontal overflow on desktop (`1440px`), classroom projector (`1280×720`), and mobile (`390px`).
- [ ] Fix any visual or functional issues found, re-run `npx tsc --noEmit && npm run build && npx vitest run`, commit final polish.

# Repository Agent Guide (INSYRAA / Current Codebase: SynergyX)

> **Setup Status Notice:** Phase 0 discovery confirms this codebase currently uses the `SYNERGYX` / `SynergyX` brand identity, `@synergyx/shared` package scope, and `synergyx-monorepo` metadata. Rebranding and INSYRAA asset additions belong in subsequent implementation phases once gaps are supplied. This `AGENTS.md` and `.agents/skills/` govern all work in this repository without altering app runtime behavior during skill setup.

---

## 1. Verified Architecture Summary

Repository root (`git` worktree): `d:/Nexoracrew-new-main`.
Application monorepo root: `d:/Nexoracrew-new-main/Nexoracrew-new-main/` (npm workspaces: `packages/shared`, `client`, `server`, plus Vercel adapter directory `api/`).

- **Frontend (`client/` — `@synergyx/client`)**: React `19.3.1`, TypeScript `^6.0.2` (`strict: true`), Vite `8.4.2` (`@vitejs/plugin-react@^6.3.1`), Tailwind CSS `4.3.5` (`@tailwindcss/vite@^4.3.5` with `@import 'tailwindcss'` and `@theme inline`), `react-router` `^8.5.4`, `react-helmet-async` `^3.2.0`, self-hosted `@fontsource/inter` and `@fontsource/space-grotesk`, dual CSS themes (`:root` Light Editorial & `[data-theme='dark']` Engineered Dark) switched via `ThemeContext.tsx` and `/theme-init.js`.
- **3D Layer (`client/src/components/hero/`)**: `three` `0.175.0`, `@react-three/fiber` `9.8.2`, `@react-three/drei` `10.7.9`. `HeroBuildCanvas.tsx` is lazy-loaded via `React.lazy`, gated by viewport width (`>= 768px`), CPU threads (`>= 4`), WebGL support, data-saver, and reduced-motion preferences, and falls back to static SVG/CSS `HeroBuildFallback.tsx`.
- **Shared Package (`packages/shared/` — `@synergyx/shared`)**: Single source of truth for Zod `4.6.7` validation schemas (`schemas.ts`), pricing calculations (`pricing.ts`), and browser-local tool helpers (`tools.ts`).
- **Backend (`server/` — `@synergyx/server`)**: Express `5.3.0`, Mongoose `9.13.4`, Node.js ESM (`tsx` dev, `tsc` + `esbuild` Vercel bundle). Middleware includes `helmet` CSP, explicit `cors` allow-list, `cookie-parser`, `100kb` payload caps, `express-rate-limit`, `bcryptjs` + JWT httpOnly cookies (`synergyx_access` / `synergyx_refresh`), optional Cloudflare Turnstile (`middleware/turnstile.ts`), `multer` resume upload + storage adapter (`adapters/storage.ts`), Resend email adapter (`adapters/email.ts`), and server-side `@google/genai` proxy (`/api/ai/chat`).
- **Database**: MongoDB via Mongoose (`AdminUser`, `RefreshToken`, `Enquiry`, `JobApplication`, `PricingConfig`, `CommunityEvent`, `EventRegistration`, `Article`, plus scaffold `ClientPortal.ts` models: `PortalProject`, `PortalMilestone`, `PortalTask`, `PortalDeliverable`, `PortalDocument`). Dev/test modes support `mongodb-memory-server` when `USE_IN_MEMORY_DB=true`.
- **Deployment Targets**: Vercel configs in `Nexoracrew-new-main/vercel.json`, `client/vercel.json` (static SPA build `client/dist`), and `server/vercel.json` + `api/[...path].ts` -> `server/dist/vercel.bundle.mjs`. No CI workflows (`.github/workflows/`) exist in the repository.

---

## 2. Always-On Project Rules

1. **No Unverified Claims:** Never invent or embellish metrics, client endorsements, team bios, SLAs, coursework credentials, or capabilities not backed by inspected code or explicit user input. Mark unconfirmed figures `TODO: verify`.
2. **No Fabricated Portfolio Items:** Never invent projects, live deployment URLs, GitHub repository links, or screenshots. Unset asset URLs stay `''` and trigger placeholder state handling until verified assets are added.
3. **Preserve Existing API Contracts:** Do not alter existing endpoint paths, HTTP status codes, cookies, Zod request fields, or response shapes across `/api/*` without an explicit versioning decision and corresponding shared schema + test updates.
4. **Never Expose Secrets:** Never place secret values or keys in source code, `client/`, docs, skills, or git history. Reference environment variable **names only** (e.g., `GEMINI_API_KEY`, `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `MONGODB_URI`, `TURNSTILE_SECRET_KEY`, `RESEND_API_KEY`). Public client env vars must always use the `VITE_` prefix.
5. **Stay Within Task Scope:** Do not refactor unrelated routes, styles, dependencies, or configurations outside the active task's scope.

---

## 3. Agent Skills Index (`.agents/skills/`)

| Skill | Use When |
|---|---|
| `insyraa-brand-system` | Editing visible brand copy, typography tokens, colour definitions, logos, or studio metadata. |
| `insyraa-ui-ux` | Designing or adjusting layout hierarchy, dual-theme surfaces, motion choreography, responsive breakpoints, or mobile tap targets. |
| `react-engineering` | Adding or refactoring React 19 components, lazy routes, hooks, forms, Tailwind CSS v4 styles, or `@synergyx/shared` integrations. |
| `threejs-experience` | Editing the Three.js / React Three Fiber hero scene, gating logic, shaders/materials, fallback SVG, or WebGL resource disposal. |
| `backend-preservation` | Modifying Express 5 routes, Mongoose models, auth/RBAC middleware, Zod schemas, uploads, email/AI adapters, or Vercel API handlers. |
| `portfolio-management` | Updating case studies, team rosters, project screenshots, deployment URLs, repo status, or `CONFIG-TODO.md` placeholders. |
| `technical-expertise` | Updating service modules, capability summaries, engineering principles, build stages, tech stack lists, or AI knowledge grounding. |
| `accessibility-audit` | Auditing or modifying WCAG 2.2 AA semantics, keyboard navigation, focus traps/outlines, form errors, contrast, or reduced-motion rules. |
| `seo-optimization` | Managing route `<head>` metadata, canonical URLs, Open Graph tags, JSON-LD schemas, `sitemap.xml`, `robots.txt`, or `llms.txt`. |
| `ai-token-optimization` | Writing or tuning AI assistant prompts (`CURATED_STUDIO_KNOWLEDGE`, `server/src/routes/ai.ts`): concise factual answers (max 3 sentences or 4 bullets, 1 question/turn, compact JSON brief, 1-sentence `/contact` fallback). |
| `regression-testing` | Running the ordered verification pipeline (typecheck, lint, unit/API tests, builds, Playwright E2E, responsive/console checks, Lighthouse). |

---

## 4. Required Usage Rule

**Before editing any area of the codebase, read the matching `.agents/skills/<skill-name>/SKILL.md` file first.** Follow ownership boundaries strictly: each concern belongs to its single owner skill, and cross-cutting tasks should consult every relevant owner skill rather than duplicating rules. Run workspace verification commands from `Nexoracrew-new-main/`.

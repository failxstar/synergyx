---
name: technical-expertise
description: >-
  Aligns technical capability positioning across full-stack, frontend, backend,
  database, API architecture, cloud/DevOps, cybersecurity, AI engineering, and
  system design strictly with repository evidence. Use when editing services,
  capabilities, principles, process stages, tech stack lists, or AI knowledge.
---

# Technical Expertise & Capability Positioning

## Activation

- **Use when:** updating `SITE_CONFIG.services` (`MOD-01`–`MOD-08`), `SITE_CONFIG.capabilities`, `SITE_CONFIG.principles`, `SITE_CONFIG.processStages`, `SITE_CONFIG.ecosystem`, `SITE_CONFIG.careers`, or `CURATED_STUDIO_KNOWLEDGE` in `server/src/routes/ai.ts`.
- **Do not use when:** editing project-specific metrics or team rosters (defer to `portfolio-management`) or editing HTTP schemas/endpoints (defer to `backend-preservation`).

## Execution steps

1. Ground every technical capability claim in verified repository evidence before publishing copy:
   - **Full-stack architecture:** evidenced by `Nexoracrew-new-main/` three-workspace monorepo (`packages/shared`, `client`, `server`) and `SITE_CONFIG.projects` (`jj-canteen-portal`).
   - **Frontend & backend engineering:** evidenced by React `19.3.1` + TypeScript `6` + Tailwind CSS `4` (`client/src/`) paired with Express `5.3.0` (`server/src/`).
   - **Database engineering:** evidenced by Mongoose `9.13.4` schemas/indexes (`Enquiry`, `JobApplication`, `PricingConfig`, `RefreshToken` TTL index, `Community`, `ClientPortal` models) + `mongodb-memory-server` test support.
   - **API architecture:** evidenced by 22 validated REST handlers (`server/src/app.ts`), `@synergyx/shared` Zod `4.6.7` contracts, HTTP cookie auth/refresh rotation, and adapter interfaces (`email.ts`, `storage.ts`).
   - **Cloud & DevOps:** Vercel static/serverless deployment configs (`vercel.json`, `client/vercel.json`, `server/vercel.json`, `server/scripts/build-vercel.mjs`). Automated CI pipelines (`.github/workflows/`), Docker, Kubernetes, or Terraform: **Not present in repo; see Gaps** (`TODO: verify` before claiming beyond Vercel/Node/MongoDB Atlas).
   - **Cybersecurity:** evidenced by `helmet` CSP, CORS origin allow-list, `bcryptjs` (`12` rounds in seed script), short-lived JWT cookies, `express-rate-limit` tiers, Turnstile/honeypot (`turnstile.ts`), magic-byte upload validation (`storage.ts`), and `ToolsPage` browser-only password strength / security header baseline (`network-infrastructure`).
   - **AI engineering:** evidenced by server-side `@google/genai` (`gemini-3.8-flash`) integration in `server/src/routes/ai.ts`, session rate caps, curated system prompt grounding, and Zod-validated JSON brief extraction (`AiProjectBriefSchema`).
   - **System design:** evidenced by shared monorepo contract layer, persistence-before-email guarantee (`enquiries.ts`), adapter decoupling, and 5-stage process (`Discover -> Strategise -> Design -> Engineer -> Launch & Evolve`).
2. Keep `SITE_CONFIG.services`, `HomePage.tsx`, `server/src/routes/ai.ts` (`CURATED_STUDIO_KNOWLEDGE`), and `client/vite.config.ts` (`llmsTxt`) synchronized whenever capabilities or tools change.
3. Restrict `SITE_CONFIG.ecosystem` strictly to tools visibly installed or actively used (`React 19`, `TypeScript`, `Vite`, `Tailwind CSS`, `Motion`, `React Router`, `Node.js`, `Express`, `MongoDB / Mongoose`, `Firebase`, `Zod`, `Google Gemini`, `OpenAI`, `Python`, `PDF Automation`, `Figma`, `Adobe Creative Suite`, `Spline`, `Three.js / R3F`, `Vitest`, `Playwright`, `Lighthouse`); verify external claims (`Firebase`, `Flutter`, `OpenAI`, `Python`, `Figma`, `Spline`) as `TODO: verify` if missing from `package.json`.

## Project file references

- `Nexoracrew-new-main/client/src/config/site.ts` (`services`, `capabilities`, `principles`, `processStages`, `ecosystem`, `careers`)
- `Nexoracrew-new-main/client/src/pages/ServicesPage.tsx` & `ServiceDetailPage.tsx`
- `Nexoracrew-new-main/client/src/pages/ProcessPage.tsx` & `AboutPage.tsx`
- `Nexoracrew-new-main/server/src/routes/ai.ts` (`CURATED_STUDIO_KNOWLEDGE`)
- `Nexoracrew-new-main/client/vite.config.ts` (`llmsTxt`)
- `Nexoracrew-new-main/packages/shared/src/schemas.ts`

## Do

- Pair every engineering discipline claim with concrete module names, verified tech, or real project proof.
- Flag capabilities not backed by workspace code (such as Docker/CI/Kubernetes) as `TODO: verify` or omit until evidenced.
- Update `CURATED_STUDIO_KNOWLEDGE` and `llms.txt` copy in lockstep with `SITE_CONFIG`.

## Don't

- Do not claim CI/CD orchestration, SRE telemetry, penetration testing certifications, or cloud certifications absent from the repo.
- Do not promise SLA guarantees, uptime percentages, or binding project timelines in technical capability copy.

## Verification checklist

- [ ] Every capability listed on `/`, `/services/*`, `/process`, and `/about` maps to verifiable code or explicitly flagged external studio proof (`TODO: verify`).
- [ ] `CURATED_STUDIO_KNOWLEDGE` in `server/src/routes/ai.ts` accurately reflects current `SITE_CONFIG.services`.
- [ ] `Npm` workspace typecheck and server AI tests succeed after copy or schema updates.

## Commands

Run from `Nexoracrew-new-main/`:

```bash
npm --workspace=@synergyx/shared run build
npm run typecheck
npm test
npm run build
```

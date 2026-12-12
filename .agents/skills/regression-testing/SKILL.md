---
name: regression-testing
description: >-
  Defines the ordered quality verification gate across workspaces using only
  existing npm scripts and repository audit tools: TypeScript, lint, Vitest unit
  and Supertest API suites, production builds, Playwright E2E, responsive checks,
  console error checks, and link verification status. Use before finishing any
  implementation phase or validating releases.
---

# Ordered Regression Testing Gate

## Activation

- **Use when:** validating changes across `@synergyx/shared`, `@synergyx/server`, or `@synergyx/client`, running pre-merge verification, or diagnosing test/build regressions.
- **Do not use when:** authoring feature-specific implementation patterns without running checks (refer to individual owner skills first).

## Execution steps

Run commands strictly from `Nexoracrew-new-main/` in this exact sequence:

1. **Shared Contract Build + Monorepo TypeScript Check:** run `npm --workspace=@synergyx/shared run build` then `npm run typecheck` (`shared`, `server`, `client` strict `tsc --noEmit`).
2. **ESLint + Prettier Format Gate:** run `npm run lint` (`eslint .` + `prettier --check`).
3. **Unit Tests & Express/Mongo API Regression:** run `npm test` (`@synergyx/shared` Vitest `packages/shared/tests/shared.test.ts` + `@synergyx/server` Vitest + Supertest + `mongodb-memory-server` `server/tests/api.test.ts` and `server/tests/vercel.test.ts`).
4. **Full Production Build:** run `npm run build` (`shared` -> `server` + `server/dist/vercel.bundle.mjs` -> `client/dist`). Must finish cleanly before E2E or Lighthouse runs.
5. **Playwright E2E + Responsive + Browser Console Error Gate:** run `npm run test:e2e` (executes `client/scripts/run-e2e.mjs`, booting `server/dist/index.js` in memory DB mode + Vite preview and running `client/tests/e2e/app.spec.ts` to assert all public routes render, zero `console`/`pageerror` messages, zero horizontal overflow across `375`, `768`, `1024`, `1440`, `1920`, form validation, mocked AI flow, admin auth/status updates, command palette, wizard, and Light/Dark toggle persistence).
6. **Mobile Performance, A11y & SEO Audit:** run `node client/scripts/run-lighthouse.mjs` (mobile Chrome/Edge Lighthouse check on `/` and `/services/web-mobile-development`).
7. **Automated Link Verification Crawler:** **Not present in repo; see Gaps** — `client/tests/e2e/app.spec.ts` verifies navigation on primary static routes (`16` routes listed), while no dedicated `<a href>` / external link checker script exists in `package.json`.

## Project file references

- `Nexoracrew-new-main/package.json`
- `Nexoracrew-new-main/packages/shared/package.json` & `tests/shared.test.ts`
- `Nexoracrew-new-main/server/package.json`, `vitest.config.ts`, `tests/api.test.ts`, `tests/vercel.test.ts`
- `Nexoracrew-new-main/client/package.json`, `playwright.config.ts`, `scripts/run-e2e.mjs`, `scripts/run-lighthouse.mjs`, `tests/e2e/app.spec.ts`
- `Nexoracrew-new-main/eslint.config.mjs` & `.prettierrc`

## Do

- Run `npm run build` before invoking `npm run test:e2e` or `node client/scripts/run-lighthouse.mjs`.
- Report exact pass/fail counts, skipped cases, and failing logs truthfully after the final edit.
- Inspect `client/dist/` after client changes to confirm zero server secret keys (`GEMINI_API_KEY`, `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `RESEND_API_KEY`, `TURNSTILE_SECRET_KEY`, `MONGODB_URI`) appear in client JS bundles.

## Don't

- Do not skip upstream steps (typecheck, lint, unit/API tests) and claim verification solely from a dev preview.
- Do not fabricate passing E2E or Lighthouse scores when Chrome/Edge or build prerequisites fail.
- Do not claim automated client unit tests or full external link-checker coverage exist when both are Gaps.

## Verification checklist

- [ ] `npm run typecheck` exits 0 across `@synergyx/shared`, `@synergyx/server`, and `@synergyx/client`.
- [ ] `npm run lint` passes ESLint and Prettier with 0 errors.
- [ ] `npm test` passes all unit (`shared.test.ts`) and API/Vercel (`api.test.ts`, `vercel.test.ts`) tests.
- [ ] `npm run build` succeeds for all 3 workspaces + Vercel server bundle.
- [ ] `npm run test:e2e` passes all specs with zero console/page errors and zero overflow across `375`–`1920`.
- [ ] `node client/scripts/run-lighthouse.mjs` runs cleanly without regressions.

## Commands

Run cleanly in order from `Nexoracrew-new-main/`:

```bash
npm --workspace=@synergyx/shared run build
npm run typecheck
npm run lint
npm test
npm run build
npm run test:e2e
node client/scripts/run-lighthouse.mjs
```

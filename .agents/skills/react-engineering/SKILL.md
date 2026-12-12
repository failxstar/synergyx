---
name: react-engineering
description: >-
  Enforces React 19, TypeScript 6, Vite 8, Tailwind CSS 4, React Router 8
  composition, code splitting, and @synergyx/shared contract reuse across the
  frontend. Use when building or refactoring pages, hooks, forms, developer
  tools, or frontend build optimization.
---

# React Engineering Standards

## Activation

- **Use when:** adding or modifying React components, route definitions, lazy chunks, Tailwind CSS v4 imports/utilities, shared Zod form integration, API fetch wrappers, or client build performance.
- **Do not use when:** choosing visual spacing/motion tokens (defer to `insyraa-ui-ux`), authoring 3D scenes (defer to `threejs-experience`), or writing unit/E2E gates (defer to `regression-testing`).

## Execution steps

1. Align strictly with installed workspace versions in `Nexoracrew-new-main/client/package.json`: React `19.3.1`, TypeScript `^6.0.2` (`strict: true`, `noUnusedLocals`, `noUnusedParameters`, `noImplicitReturns`), Vite `8.4.2` (`@vitejs/plugin-react@^6.3.1`), Tailwind CSS `4.3.5` (`@tailwindcss/vite@^4.3.5`), React Router `^8.5.4`, Zod `4.6.7`, `motion@^15.0.2`, `lucide-react@^1.90.0`.
2. Organize routes in `Nexoracrew-new-main/client/src/App.tsx`:
   - Keep `HomePage` eagerly imported for fast initial load.
   - Code-split all secondary public, portal, and admin routes with `React.lazy(...)` rendered inside `<Suspense fallback={<RouteFallback />}>` within `<PublicLayout />`.
   - Gate `/dev/system` behind `import.meta.env.DEV || import.meta.env.VITE_ENABLE_DEV_SYSTEM === 'true'`.
3. Reuse monorepo code via `@synergyx/shared` (`Nexoracrew-new-main/packages/shared/src/`) for `EnquirySchema`, `CareerApplicationSchema`, `EventRegistrationSchema`, `AdminLoginSchema`, `calculateEstimate`, `DEFAULT_PRICING_RULES`, `analyzePasswordStrength`, `formatAndValidateJson`, and `auditSeoHtml` instead of duplicating logic in components.
4. Keep developer utilities under `Nexoracrew-new-main/client/src/pages/ToolsPage.tsx` (`qrcode` PNG/SVG generation, password strength checker, JSON formatter/validator, HTML SEO check) strictly browser-local with zero backend network calls.
5. Configure Vite and Tailwind cleanly:
   - Maintain `@import 'tailwindcss';` and `@theme inline` in `client/src/index.css`.
   - Preserve `@/*` alias -> `./src/*`, dev proxy `/api` -> `VITE_API_PROXY_TARGET || http://127.0.0.1:5000`, `sourcemap: false`, and `apiUrl()` helper in `client/src/utils/api.ts` (for split frontend/backend Vercel deployments via `VITE_API_URL`).
6. Respect strict ESLint (`eslint.config.mjs`) and Prettier (`.prettierrc`): zero `any` types (`@typescript-eslint/no-explicit-any: error`), prefix intentionally unused args/vars with `_`, keep `cn()` utility (`client/src/utils/cn.ts`) cleanly typed.

## Project file references

- `Nexoracrew-new-main/client/package.json`
- `Nexoracrew-new-main/client/tsconfig.json`
- `Nexoracrew-new-main/tsconfig.base.json`
- `Nexoracrew-new-main/client/vite.config.ts`
- `Nexoracrew-new-main/client/src/App.tsx`
- `Nexoracrew-new-main/client/src/main.tsx`
- `Nexoracrew-new-main/client/src/utils/api.ts`
- `Nexoracrew-new-main/client/src/utils/cn.ts`
- `Nexoracrew-new-main/client/src/pages/ToolsPage.tsx`
- `Nexoracrew-new-main/packages/shared/src/index.ts`
- `Nexoracrew-new-main/eslint.config.mjs`
- `Nexoracrew-new-main/.prettierrc`

## Do

- Import types, schemas, pricing rules, and validators from `@synergyx/shared` after building `packages/shared` if shared code changed.
- Keep heavy secondary widgets (`SynergyXConsultant`, `CommandPalette`, charts, 3D hero) lazy-loaded off the initial critical bundle.
- Use `@/*` imports consistently and handle async fetch cleanup cleanly against component unmount.

## Don't

- Do not introduce `any` types, bypass TypeScript strict flags, or disable ESLint rules unnecessarily.
- Do not duplicate backend Zod schemas, pricing math, or formatter helpers inside `client/src/`.
- Do not reference server-only env vars in `client/` (only `VITE_*` variables are safe).
- Do not couple `ToolsPage` utilities to backend endpoints.

## Verification checklist

- [ ] New or refactored pages under `client/src/pages/` load lazily via `App.tsx` inside `<PublicLayout />`.
- [ ] `npm --workspace=@synergyx/client run typecheck` passes with zero strict-mode warnings or `any` usage.
- [ ] `npm run lint` passes ESLint and Prettier across all client/shared sources.
- [ ] Production build (`npm --workspace=@synergyx/client run build`) separates secondary pages into async chunks.

## Commands

Run from `Nexoracrew-new-main/`:

```bash
npm --workspace=@synergyx/shared run build
npm --workspace=@synergyx/client run typecheck
npm run lint
npm --workspace=@synergyx/client run build
```

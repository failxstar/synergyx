---
name: backend-preservation
description: >-
  Guards Express 5 API contracts, MongoDB/Mongoose 9 persistence order, JWT
  cookie authentication, RBAC role checks, Zod 4 validation, uploads, Gemini AI
  proxy, and Vercel serverless bundling. Use when editing server/src/, api/, or
  packages/shared/src/schemas.ts.
---

# Backend & API Contract Preservation

## Activation

- **Use when:** modifying `server/src/`, `api/`, `packages/shared/src/schemas.ts`, auth cookies, rate limits, file uploads, email/storage adapters, or serverless entrypoints.
- **Do not use when:** editing purely presentational React components (defer to `react-engineering`) or updating studio copy without changing API contracts (defer to `insyraa-brand-system`).

## Execution steps

1. Preserve all **22 existing API endpoints** verbatim unless an explicit API versioning plan is approved and reflected in `@synergyx/shared`, routes, and `server/tests/`:

   | Method & Path | Auth / RBAC | Validation / Middleware | Response Shape & Status |
   |---|---|---|---|
   | `GET /`, `GET /api` | Public | `generalLimiter` | `200 { ok, service, health }` |
   | `GET /api/health` | Public | `generalLimiter` | `200 { ok, service, dbConnected, features }` |
   | `POST /api/enquiries` | Public | `formLimiter`, `EnquirySchema`, honeypot/Turnstile | `201 { referenceId, emailDelivered, message }` / `400` |
   | `POST /api/ai/chat` | Public | `aiLimiter`, 20/15m session cap, `AiChatRequestSchema` | `200 { mode, reply, brief? }` / `400` / `429` |
   | `GET /api/pricing` | Public | `generalLimiter` | `200 { rules, updatedAt, disclaimer }` |
   | `POST /api/careers/apply` | Public | `formLimiter`, `resumeUpload.single('resume')`, `CareerApplicationSchema`, spam check | `201 { referenceId, message }` / `400` |
   | `GET /api/community` | Public | `generalLimiter` | `200 { events, articles }` |
   | `POST /api/community/register` | Public | `formLimiter`, `EventRegistrationSchema`, spam check | `201 { referenceId, message }` / `400` / `404` |
   | `POST /api/auth/login` | Public | `authLimiter`, `AdminLoginSchema` | `200 { user }` + cookies / `400` / `401` / `503` |
   | `POST /api/auth/refresh` | `synergyx_refresh` cookie | Rotates `RefreshToken` | `200 { ok: true }` / `401` / `503` |
   | `POST /api/auth/logout` | Optional cookie | Revokes `RefreshToken`, clears cookies | `200 { ok: true }` |
   | `GET /api/auth/me` | `requireAuth` | Access cookie verify | `200 { user: { id, email, name, role } }` / `401` |
   | `GET /api/portal/overview` | `requireAuth` | Scaffold endpoint | `200 { scaffold, note, projects, supportedModels }` / `401` |
   | `GET /api/admin/overview` | `requireAuth`, `requireRole('admin')` | Mongoose count aggregation | `200 { counts: { totalEnquiries, newEnquiries, totalApplications, receivedApplications, totalEventRegistrations } }` |
   | `GET /api/admin/enquiries` | `requireAuth`, `requireRole('admin')` | Optional `?status=` enum | `200 { enquiries }` |
   | `GET /api/admin/enquiries/:id` | `requireAuth`, `requireRole('admin')` | `Enquiry.findById` | `200 { enquiry }` / `404` |
   | `PATCH /api/admin/enquiries/:id` | `requireAuth`, `requireRole('admin')` | `EnquiryAdminUpdateSchema` | `200 { enquiry }` / `400` / `404` |
   | `GET /api/admin/applications` | `requireAuth`, `requireRole('admin')` | Optional `?status=` enum | `200 { applications }` |
   | `GET /api/admin/applications/:id` | `requireAuth`, `requireRole('admin')` | `JobApplication.findById` | `200 { application }` / `404` |
   | `PATCH /api/admin/applications/:id` | `requireAuth`, `requireRole('admin')` | `ApplicationAdminUpdateSchema` | `200 { application }` / `400` / `404` |
   | `GET /api/admin/applications/:id/resume` | `requireAuth`, `requireRole('admin')` | `createStorageAdapter().readResume` | Binary + `X-Content-Type-Options: nosniff` / `404` |
   | `PUT /api/admin/pricing` | `requireAuth`, `requireRole('admin')` | `PricingRulesSchema` | `200 { rules, updatedAt }` / `400` |

2. Maintain core security middleware in `server/src/app.ts` and `server/src/middleware/`:
   - Keep `helmet` CSP allowing Turnstile (`https://challenges.cloudflare.com`), `cors` allow-list (`env.corsOrigins` + Vercel origins, `credentials: true`), `cookieParser()`, `100kb` payload limits, and `express-rate-limit` tiers (`generalLimiter`, `formLimiter`, `aiLimiter`, `authLimiter`).
   - Keep `Enquiry.create(...)` executing **before** `createEmailAdapter().sendEnquiryNotifications(...)` in `server/src/routes/enquiries.ts`.
   - Keep `resumeUpload` capped at `1` file, `5 MB` (`MAX_RESUME_BYTES`), PDF/DOC/DOCX MIME check (`ALLOWED_RESUME_MIMES`), and magic-byte verification in `adapters/storage.ts`.
3. Keep `GEMINI_API_KEY`, `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `MONGODB_URI`, `TURNSTILE_SECRET_KEY`, `RESEND_API_KEY`, and `CLOUDINARY_*` strictly on the server via `server/src/config/env.ts` (never expose values or export them to `client/`).
4. Keep Vercel serverless compatibility intact (`server/src/vercel.ts`, `server/scripts/build-vercel.mjs`, `api/index.ts`, `api/[...path].ts`, `server/vercel.json`) so `/api/health` diagnostics remain non-crashing when optional integrations are unset.

## Project file references

- `Nexoracrew-new-main/server/package.json`
- `Nexoracrew-new-main/server/src/index.ts`
- `Nexoracrew-new-main/server/src/app.ts`
- `Nexoracrew-new-main/server/src/vercel.ts`
- `Nexoracrew-new-main/server/src/config/env.ts`
- `Nexoracrew-new-main/server/src/db/connect.ts`
- `Nexoracrew-new-main/server/src/middleware/` (`auth.ts`, `rateLimit.ts`, `turnstile.ts`, `upload.ts`)
- `Nexoracrew-new-main/server/src/models/` (`AdminUser.ts`, `Enquiry.ts`, `JobApplication.ts`, `PricingConfig.ts`, `Community.ts`, `ClientPortal.ts`, `RefreshToken.ts`)
- `Nexoracrew-new-main/server/src/routes/` (`health.ts`, `enquiries.ts`, `ai.ts`, `pricing.ts`, `careers.ts`, `community.ts`, `auth.ts`, `admin.ts`, `portal.ts`)
- `Nexoracrew-new-main/server/src/adapters/` (`email.ts`, `storage.ts`)
- `Nexoracrew-new-main/server/scripts/build-vercel.mjs`
- `Nexoracrew-new-main/api/index.ts` & `Nexoracrew-new-main/api/[...path].ts`
- `Nexoracrew-new-main/packages/shared/src/schemas.ts` & `pricing.ts`
- `Nexoracrew-new-main/server/tests/api.test.ts` & `vercel.test.ts`

## Do

- Validate all inputs with `@synergyx/shared` `.safeParse(...)` and return `formatZodFieldErrors(...)` on `400`.
- Require `requireAuth` and `requireRole('admin')` on every `/api/admin/*` handler.
- Preserve `SYN-*`, `APP-*`, and `EVT-*` reference IDs (`server/src/utils/reference.ts`) and cookie attributes (`httpOnly`, `secure`, `sameSite`).
- Build `@synergyx/shared` before running server typechecks or builds after schema changes.

## Don't

- Do not alter existing endpoint response keys, status codes, or cookie names without explicit versioning and updating tests.
- Do not swap the enquiry flow to send emails before MongoDB persistence completes.
- Do not trust client-supplied filenames when saving resumes (`storage.ts` generates keys cleanly).
- Do not log or bundle env var values anywhere.

## Verification checklist

- [ ] `@synergyx/shared` and `@synergyx/server` typecheck cleanly.
- [ ] All Vitest API & Vercel tests (`server/tests/api.test.ts`, `server/tests/vercel.test.ts`) pass under `mongodb-memory-server`.
- [ ] Unauthenticated requests to `/api/admin/*` and `/api/portal/overview` still return `401`, and non-admin tokens return `403`.
- [ ] `server/dist/vercel.bundle.mjs` builds cleanly via `npm --workspace=@synergyx/server run build`.

## Commands

Run from `Nexoracrew-new-main/`:

```bash
npm --workspace=@synergyx/shared run build
npm --workspace=@synergyx/server run typecheck
npm --workspace=@synergyx/server run test
npm --workspace=@synergyx/server run build
```

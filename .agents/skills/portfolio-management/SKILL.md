---
name: portfolio-management
description: >-
  Manages verified project case studies, team rosters, deployment status,
  repository links, screenshot placeholders, and strict anti-fabrication rules.
  Use when adding or editing projects, case study pages, testimonials, or team
  profiles.
---

# Portfolio & Case Study Management

## Activation

- **Use when:** editing `SITE_CONFIG.projects`, `SITE_CONFIG.team`, `SITE_CONFIG.collaborators`, `SITE_CONFIG.testimonials`, `WorkPage.tsx`, `WorkDetailPage.tsx`, `TeamPage.tsx`, `WorkMockupPreview.tsx`, or `CONFIG-TODO.md`.
- **Do not use when:** updating service descriptions or capabilities (defer to `technical-expertise`), tuning card surface styling (defer to `insyraa-ui-ux`), or modifying `SEOHead` meta logic (defer to `seo-optimization`).

## Execution steps

1. Maintain the verified baseline inventory in `Nexoracrew-new-main/client/src/config/site.ts`:

   | Slug | Code | Deploy Status | Repo Link | Live Link | Screenshot Status | Unverified Claims (`TODO: verify`) |
   |---|---|---|---|---|---|---|
   | `jj-canteen-portal` | `CASE-01` | `DEPLOYED` (in static config) | `''` (`private` / unverified) | `''` | None (`screenshotUrl: ''`; uses `WorkMockupPreview`) | `TODO: verify` "40% reduction in queue wait times" & Principal quote |
   | `payslip-system` | `CASE-02` | `DEPLOYED` (in static config) | `''` (`private` / unverified) | `''` | None (`screenshotUrl: ''`; uses `WorkMockupPreview`) | `TODO: verify` "500+ faculty members" & HOD quote |
   | `techfest-visual-identity` | `CASE-03` | `DEPLOYED` (in static config) | `''` (`private` / unverified) | `''` | None (`screenshotUrl: ''`; uses `WorkMockupPreview`) | `TODO: verify` real print/3D screenshot assets |

2. Enforce case-study structure (`ProjectCaseStudy` interface in `site.ts`): require `slug`, `code`, `title`, `category`, `year`, `status` (`'DEPLOYED' | 'ARCHIVED'`), `summary`, `problem`, `solution`, `outcome`, `stack`. Keep empty `liveUrl`, `githubUrl`, and `screenshotUrl` strings (`''`) cleanly hidden or backed by `WorkMockupPreview.tsx`.
3. Govern team (`TeamMemberProfile[]`: 10 entries in `site.ts`) and collaborators (`SECURIX`, `UMMATI`, `JJ INCUBATION`, `CYBER DEPT`): mark missing portraits (`photoUrl: ''`), public permissions, and unverified metrics inside `Nexoracrew-new-main/CONFIG-TODO.md` with `TODO: verify`.
4. Whenever a verified case study slug is added or renamed, update `PUBLIC_STATIC_ROUTES` (`/work/<slug>`) in `client/vite.config.ts` and coordinate with `seo-optimization`.

## Project file references

- `Nexoracrew-new-main/client/src/config/site.ts`
- `Nexoracrew-new-main/client/src/pages/WorkPage.tsx`
- `Nexoracrew-new-main/client/src/pages/WorkDetailPage.tsx`
- `Nexoracrew-new-main/client/src/pages/TeamPage.tsx`
- `Nexoracrew-new-main/client/src/components/work/WorkMockupPreview.tsx`
- `Nexoracrew-new-main/client/vite.config.ts` (`PUBLIC_STATIC_ROUTES`)
- `Nexoracrew-new-main/CONFIG-TODO.md`

## Do

- Mark every unconfirmed metric, deployment URL, or testimonial permission `TODO: verify` until written confirmation exists.
- Label missing public GitHub links accurately as `"private"` or leave `githubUrl: ''` rather than guessing URLs.
- Optimize supplied real project screenshots and team portraits into WebP/AVIF under `client/public/` with explicit dimensions once provided.
- Rely on `WorkMockupPreview.tsx` fallback UI whenever `screenshotUrl` is `''`.

## Don't

- Do not invent client projects, percentage lifts, download stats, or GitHub/live demo links.
- Do not swap `WorkMockupPreview` placeholder illustrations off as real production photographs.
- Do not publish team portraits or personal bios that were not supplied or confirmed.

## Verification checklist

- [ ] Every `ProjectCaseStudy` satisfies TypeScript (`satisfies ProjectCaseStudy[]`) with factual problem/solution fields.
- [ ] Every empty `liveUrl`, `githubUrl`, `screenshotUrl`, and `photoUrl` fails safely without broken image tags or `#` links.
- [ ] Unconfirmed metrics and quotes remain documented as `TODO: verify` in `CONFIG-TODO.md`.
- [ ] Any new `/work/:slug` route appears in `PUBLIC_STATIC_ROUTES`.

## Commands

Run from `Nexoracrew-new-main/`:

```bash
npm --workspace=@synergyx/client run typecheck
npm --workspace=@synergyx/client run build
```

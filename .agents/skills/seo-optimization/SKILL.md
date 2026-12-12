---
name: seo-optimization
description: >-
  Manages per-route HTML metadata, canonical URLs, JSON-LD structured data, Open
  Graph cards, build-time sitemap/robots/llms generation, and search-impacting
  performance basics. Use when adding public routes, editing meta tags, updating
  structured data, or checking crawlability.
---

# SEO & Crawlability Optimization

## Activation

- **Use when:** adding or removing routes in `App.tsx`, updating `<SEOHead>` props, changing `VITE_SITE_URL` canonical behavior, modifying JSON-LD schemas, or maintaining `sitemap.xml`, `robots.txt`, and `llms.txt` generation.
- **Do not use when:** altering body copy tone (defer to `insyraa-brand-system`), validating Playwright/Lighthouse end-to-end quality gates (defer to `regression-testing`), or auditing form ARIA attributes (defer to `accessibility-audit`).

## Execution steps

1. Configure base HTML metadata in `Nexoracrew-new-main/client/index.html` (`<title>`, `/favicon.svg`, `<link rel="sitemap">`, `<link rel="alternate" title="LLM summary">`).
2. Wrap every route component inside `<SEOHead title description path noindex breadcrumbs jsonLd />` (`Nexoracrew-new-main/client/src/components/system/SEOHead.tsx`, backed by `HelmetProvider` in `App.tsx`):
   - **Title & Canonical:** auto-appends brand suffix unless present (`| SYNERGYX`); canonical URL builds from `SITE_CONFIG.brand.siteUrl` (`VITE_SITE_URL || 'https://synergyx.example.com'`) + normalized `path`.
   - **Social Cards:** emits `og:type="website"`, `og:title`, `og:description`, `og:url`, and `twitter:card="summary_large_image"`.
   - **Structured Data (JSON-LD):** `BreadcrumbList` auto-generated from `breadcrumbs`; `Organization` on `HomePage.tsx`; `Service` on `ServiceDetailPage.tsx`; `CreativeWork` on `WorkDetailPage.tsx`.
   - **Noindex Rules:** pass `noindex` (`<meta name="robots" content="noindex,nofollow">`) on `/admin*`, `/portal*`, `/dev/system`, and `/404`.
3. Update `PUBLIC_STATIC_ROUTES` (currently 25 routes) inside `synergyx-seo-assets` in `Nexoracrew-new-main/client/vite.config.ts` whenever public static pages, `/services/:slug`, or `/work/:slug` routes change; its `closeBundle()` hook emits:
   - `client/dist/sitemap.xml`
   - `client/dist/robots.txt` (allows `/` plus AI search bots, disallows `/admin`, `/portal`, `/dev/system`, includes `Sitemap:` line)
   - `client/dist/llms.txt` & `client/dist/llms-full.txt`
4. Guard search-affecting runtime metrics: keep `HomePage` eager, keep secondary pages lazy-loaded in `App.tsx`, self-host fonts via `@fontsource/*`, and set explicit dimensions if adding image assets.

## Project file references

- `Nexoracrew-new-main/client/index.html`
- `Nexoracrew-new-main/client/src/components/system/SEOHead.tsx`
- `Nexoracrew-new-main/client/vite.config.ts` (`PUBLIC_STATIC_ROUTES`, `synergyx-seo-assets`)
- `Nexoracrew-new-main/client/src/App.tsx`
- `Nexoracrew-new-main/client/src/pages/HomePage.tsx`, `ServiceDetailPage.tsx`, `WorkDetailPage.tsx`
- `Nexoracrew-new-main/client/scripts/run-lighthouse.mjs`

## Do

- Add every new indexable route and dynamic slug route to `PUBLIC_STATIC_ROUTES` in `client/vite.config.ts`.
- Provide unique titles, concise descriptions, and clean `breadcrumbs` on every public page via `<SEOHead>`.
- Mark internal/auth/system routes with `noindex` and confirm `robots.txt` `Disallow:` coverage.

## Don't

- Do not hardcode staging/preview domains (`vercel.app` test previews or localhost) as canonical URLs when `VITE_SITE_URL` is configured.
- Do not allow `/admin`, `/portal`, or `/dev/system` to enter `PUBLIC_STATIC_ROUTES` or lack `noindex`.
- Do not emit invalid JSON inside `application/ld+json` `<script>` tags.

## Verification checklist

- [ ] Built `client/dist/sitemap.xml` includes every intended indexable route and excludes private paths.
- [ ] `client/dist/robots.txt`, `llms.txt`, and `llms-full.txt` exist after production build cleanly referencing `VITE_SITE_URL`.
- [ ] View-source / rendered `<head>` checks confirm unique title, meta description, canonical link, OG/Twitter tags, and valid JSON-LD.
- [ ] Mobile Lighthouse SEO check (`node client/scripts/run-lighthouse.mjs`) passes `>= 95`.

## Commands

Run from `Nexoracrew-new-main/`:

```bash
npm --workspace=@synergyx/client run build
node client/scripts/run-lighthouse.mjs
```

# INSYRAA search verification

Local and live checks, 17 December 2026. Vercel serves `Nexoracrew-new-main/client` through `synergyx-client` and `Nexoracrew-new-main/server` through `synergyx-u6x7`. The repository-root Vercel configuration builds `synergyx/`. The 47 changed files in each tree match after normalizing line endings. Local verification ran in `Nexoracrew-new-main/`.

## Release configuration

The confirmed canonical origin is `https://insyraa.com`. This is the build default and the production `VITE_SITE_URL` configured in Vercel. `VITE_NOINDEX` is unset in production. Preview builds use `noindex` and the production canonical URLs.

Vite resolved the default, blank, canonical, trailing-slash and two alias cases to the correct origin and rejected eight invalid origins. The Vercel CLI validated all five frontend configurations and compiled their permanent redirects to HTTP 308. Local route checks covered the homepage, nested paths, discovery files and the `/api` exclusion.

## Live production checks

The Vercel CLI first promoted source-only copies of the working tree. The full regional implementation was then committed as `ad2365b` and pushed to `main`; Vercel built the verified production releases from that commit: frontend `dpl_GGEt5ZHYbrpGzHeTwKwiGJiYMcxV` (`synergyx-client-2l16zuddx-sivas-projects-7ebe3374.vercel.app`) and API `dpl_Fn4n6pspFVBoKBsC2o2DcvVF71Rs` (`synergyx-u6x7-8hgs4g5nw-sivas-projects-7ebe3374.vercel.app`). Both reported `Ready` on their production domains.

- **Google Search Console:** Google verified the URL-prefix property `https://insyraa.com/` via the homepage HTML tag. The [Sitemaps report](https://search.google.com/search-console/sitemaps?resource_id=https%3A%2F%2Finsyraa.com%2F) showed **Success** for `/sitemap.xml`, submitted and last read on 17 December 2026, with **21 discovered pages** and 0 videos. Discovery does not establish indexing.
- **Verification release:** `dpl_Hhj33rYrifVMcf7n6Hb52cuwSQC9`. The production `VITE_GOOGLE_SITE_VERIFICATION` setting supplies the public tag. The current release retained exactly one matching tag before and after hydration. The sitemap, robots file and About page matched the prior release byte for byte.
- **Frontend crawl:** `dpl_GGEt5ZHYbrpGzHeTwKwiGJiYMcxV`. The [sitemap](https://insyraa.com/sitemap.xml) lists 21 unique HTTPS URLs on `insyraa.com`. All returned 200 with a single H1, distinct titles and descriptions, matching canonicals and social metadata, and a valid JSON-LD graph. Browser checks confirmed all 21 retained their canonical URL after hydration.
- **Tamil Nadu release:** The 8 service pages carried Tamil Nadu titles and descriptions, visible regional guidance, 18 buyer questions, Service `areaServed` matching the Organization, and 6 reciprocal case-study links. The homepage, services index, contact, FAQ, About and discovery files named Tamil Nadu without asserting an office address. All 21 pages retained unique metadata and canonical URLs. The live command palette returned the intended service first for Tamil-script, city-qualified, spelling-variant and service-first queries.
- **Discovery:** `robots.txt` points to the production sitemap. Both `llms.txt` and `llms-full.txt` link to all 21 pages. The 1200 × 630 social card matched the local PNG. Nine private shells and the 404 page had `noindex` and no canonical. An unknown page returned HTTP 404 with `noindex`.
- **Redirects:** `www.insyraa.com` and `synergyx-client.vercel.app` returned 308 to the canonical homepage, sitemap and a nested service URL with its query string intact. `/api/health` on these frontend aliases did not redirect. HTTP on the apex redirected to HTTPS.
- **Browser:** With JavaScript disabled at 375px, all eight homepage service links, three case-study links, the FAQ link and ten answers on `/faq` were visible. Keyboard search handled `secure api`, `image compresosr` and `ＪＰＧ → ＰＮＧ`, opening the converter at `/tools#image-converter`. Live checks also covered `தமிழ்நாடு மென்பொருள்`, `AI chatbot Coimbatore`, `technical seo in Tamil Nadu`, `Brochure design Erode` and `custom software development company in Tamilnadu`. A mobile flow moved from a service page to its case study, back to the service, then to contact with the service pre-selected.
- **API:** `dpl_Fn4n6pspFVBoKBsC2o2DcvVF71Rs`. `CORS_SITE_ORIGIN` adds `https://insyraa.com` to the existing allow-list. A credentialed browser health request returned 200 with the database connected. Enquiry, chat and streaming chat preflights returned 204 for the site origin. The API responses included `X-Robots-Tag: noindex, nofollow`. Live submissions and AI generation were not exercised in this baseline crawl; see the follow-up release below.

## Follow-up release: analytics and IndexNow

Commit `d762774` deployed through the Vercel Git integration: frontend `dpl_HgqhKdSAXdGk2yx9x58t8oE1t82o` (`synergyx-client-iomxx1mcr-sivas-projects-7ebe3374.vercel.app`, aliases `insyraa.com` and `www.insyraa.com`) and API `dpl_HLrfFhCJ5qSVfZGxEyMrx65R5RJz` (`synergyx-u6x7-9oyy7onlw-sivas-projects-7ebe3374.vercel.app`, alias `synergyx-u6x7.vercel.app`). Both reported `Ready`.

- **Conversion analytics:** Vercel Web Analytics is enabled for `synergyx-client`. `@vercel/analytics` 2.0.1 renders only on `insyraa.com` and `www.insyraa.com`; local and preview hosts send no analytics request. On production, `GET /_vercel/insights/script.js` and `POST /_vercel/insights/view` returned 200. A mocked server-confirmed form submission sent `POST /_vercel/insights/event` with `enquiry_submitted` and `{"service":"Web & Mobile Development"}` only; no enquiry was stored. The contact form and guided wizard both send this event after HTTP success. The privacy page discloses the cookieless measurement.
- **IndexNow:** `https://insyraa.com/437d8594212db6bf2abb5bc9bcba6016.txt` returned 200. `npm --workspace=@synergyx/client run indexnow` submitted all 21 sitemap URLs: HTTP 202. This notifies IndexNow endpoints including Bing; the Bing Webmaster Tools account report was not checked because it needs a Microsoft sign-in.
- **Live crawl after deploy:** All 21 sitemap URLs returned 200 with unique titles and descriptions, matching canonicals, one H1 and valid JSON-LD. `/admin` returned a noindex shell and an unknown URL returned 404 with noindex.
- **API:** `/api/health` returned 200 with `dbConnected:true`, `geminiConfigured:true`, `turnstileConfigured:false` and `emailConfigured:false`. Credentialed health and preflight requests allowed `https://insyraa.com` and returned `X-Robots-Tag: noindex, nofollow`.
- **Live enquiry test:** A marked test enquiry (`SYN-20261217-126334`) saved with HTTP 201 before this release and remains in the production database. No email notification was delivered because `RESEND_API_KEY` and `EMAIL_FROM` are not configured on the API project. Delete or archive the test record in the admin dashboard once reviewed.
- **AI consultant test:** `/api/ai/chat` returned its fallback reply after Gemini `gemini-3.8-flash` returned HTTP 503 (high demand). Later attempts did not respond within 30 seconds and 75 seconds, so live AI generation was not confirmed.
- **Search Console:** The Sitemaps report still showed Success with 21 discovered pages. Aggregate Page indexing and Performance reports were still processing; check them after 48–72 hours. No duplicate indexing requests were sent.
- **Local verification:** On `d762774`, TypeScript, ESLint/Prettier, shared tests 10/10, API/Vercel tests 11/11, the full build (21 prerendered routes verified) and Playwright 19/19 passed. Local E2E produced no console errors and no analytics requests because the host guard suppresses analytics off the production hosts. Regenerated research reported 1,278 unique source words, 11,294 source candidates, 1,072 templates, 1,032 accepted queries and 88 intent clusters; 1,032/1,032 overall and 117/117 Tamil Nadu queries still ranked the intended destination first.

## Brand assets release: favicon and logo schema

Commit `0565664` deployed through the Vercel Git integration: frontend `dpl_5WiYPQukhi39yBCe7J31hsvw6Cft` (`synergyx-client-7w51ilx2u-sivas-projects-7ebe3374.vercel.app`, aliases `insyraa.com` and `www.insyraa.com`) and API `dpl_87wCswqQ1AKDySYNjqKo7t4C1GBz` (`synergyx-u6x7-gccsky4ry-sivas-projects-7ebe3374.vercel.app`). Both reported `Ready`. This followed a report that the Google result showed the default globe icon and the bare URL as its title.

- **Initial findings:** the site declared only `favicon.svg`, which is outside [Google Search's list of favicon formats](https://developers.google.com/search/docs/appearance/favicon-in-search). The Organization schema also had no `logo` property. Neither finding establishes why Google showed a globe.
- **Fix:** rendered the existing `favicon.svg` brand mark into `favicon.ico` (16, 32, 48, 64, 128 and 256 px), transparent 48/96/192 px PNGs, an opaque 180 px `apple-touch-icon.png` and an opaque 512 px `logo-512x512.png` (no new logo artwork). Added `manifest.webmanifest`. Linked the icons and manifest from `index.html`. Added `Organization.logo` (512×512 ImageObject), `Organization.image`, `Organization.description`, and `WebSite.description`/`inLanguage` to the JSON-LD graph. Extended `scripts/seo.mjs` to fail the build if icon links, public assets or organization logo are missing. Mirrored every change in `Nexoracrew-new-main/` and `synergyx/`.
- **Live checks:** `favicon.ico` returned 200 `image/vnd.microsoft.icon`; the SVG, PNGs and manifest returned 200 with the expected types. All 21 sitemap pages returned 200 with unique titles/descriptions, matching canonicals, one H1, the new icon/manifest links and the Organization logo. `www.insyraa.com` and the legacy frontend alias still returned 308 to `https://insyraa.com`; `/api/health` returned 200 with the production CORS origin.
- **IndexNow:** resubmitted all 21 sitemap URLs after deploy: HTTP 200.
- **Local verification:** TypeScript, ESLint/Prettier, build with 21 prerendered routes and Playwright 19/19 passed on `0565664`.
- **Search appearance:** Google chooses whether to show a favicon. Recrawling and processing can take several days to several weeks. Use URL Inspection for `https://insyraa.com/` and avoid repeat requests while a recrawl is pending.

### Favicon follow-up, 18 December 2026

The new search screenshot showed a title and snippet but still had the globe. The homepage now lists the existing `/favicon-96x96.png` URL first and `/favicon.ico` with its actual 16, 32 and 48 px sizes. Each ICO frame uses an uncompressed Windows bitmap. The navy three-node mark also appears in the touch icon, manifest icons and 512 px organization logo.

Local checks passed for all 21 prerendered routes, the manifest dimensions and all three decoded ICO sizes. TypeScript, lint, 10 shared tests, 11 API/Vercel tests and 19 browser tests passed. Mobile Lighthouse scored 100 for SEO, accessibility and best practices on both targets; performance was 90 on the homepage and 87 on the web development page.

## Local checks

| Check | Result |
|---|---|
| Repository skills | 11/11 passed |
| Shared build, TypeScript, ESLint and Prettier | Passed |
| Shared / API and Vercel tests | 10/10 and 11/11 passed, including the production CORS allow-list |
| Full workspace build | Passed, including server bundle, browser and static rendering |
| Playwright | 19/19 passed, none skipped; AI interaction used mocks |
| Public pages | 21/21 returned HTML with an H1 and canonical URL; hydrated metadata remained unique |
| Regional content | 8/8 service pages exposed Tamil Nadu titles, 18 buyer questions, matching `areaServed` and 6 reciprocal case-study links; all 21 public pages retained canonical and social metadata |
| Discovery | All 21 canonical URLs, Open Graph URLs, social images, JSON-LD references, QR default and four crawler files use `https://insyraa.com`. Nine private shells and the 404 document are excluded with noindex and no canonical. |
| Local HTTP behavior | Clean paths, 308 redirects, missing pages, missing assets, sitemap, robots, both LLM summaries and the PNG returned expected responses |
| Structured data | JSON parsed and identifiers checked; all 18 buyer questions and 11 FAQ answers matched the machine-readable summaries without JavaScript |
| Links | Build checked public internal anchor destinations and fragment IDs. External sites were not crawled. |
| Responsive rendering | 40 service-page layouts across 5 widths, all 21 public routes at 1440px and without JavaScript at 375px; no horizontal overflow, undersized example links or browser errors. |
| Browser bundles | 43 JavaScript files scanned; no matches for the six checked server-only environment variable names or offline keyword report names |
| Site search | 11,294 source candidates, 1,072 templates, 1,032 accepted queries, 88 intent clusters and 35 destinations. 1,032/1,032 synthetic queries and 117/117 Tamil Nadu queries ranked the intended destination first. See `KEYWORD-COMBINATIONS.csv` and `TAMIL-NADU-QUERIES.csv`. |

The generated query set was used to tune search. This measures coverage of those examples, not performance on independent visitor queries. The reports are offline artifacts outside the published frontend.

## Lighthouse mobile

One local simulated mobile run per page, after font preloading. These are lab results, not site-wide measurements or real-user Core Web Vitals.

| Page | Performance | Accessibility | Best practices | SEO | LCP | CLS |
|---|---:|---:|---:|---:|---:|---:|
| `/` | 99 | 100 | 100 | 100 | 1.798 s | 0 |
| `/services/web-mobile-development` | 100 | 100 | 100 | 100 | 1.149 s | 0 |

The homepage remains the heavier page. Vite warned about the lazy 3D canvas chunk (881 kB minified). These lab results are not real-user Core Web Vitals; check field data after release.

## Reproduce

Run `node scripts/validate-skills.mjs` at the repository root, then run these commands from `Nexoracrew-new-main/` with dependencies and a Playwright-compatible browser installed:

```sh
npm --workspace=@synergyx/shared run build
npm run typecheck
npm run lint
npm test
npm run build
npm run test:e2e
node client/scripts/run-lighthouse.mjs
npm --workspace=@synergyx/client run seo:research
```

The Tamil Nadu release is live on `https://insyraa.com`. Google URL Inspection confirmed that the homepage was indexed. Google had discovered the web development and AI automation pages; indexing was requested for both. The aggregate Page indexing and Performance reports were still processing. See [SEO next steps](SEO-NEXT-STEPS.md) for the checks and proposed service-page improvements. Search demand, rankings and external rich-result eligibility remain unmeasured.

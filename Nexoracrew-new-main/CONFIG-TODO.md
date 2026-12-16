# CONFIG-TODO.md — Placeholders & Content Checklist (INSYRAA)

All unverified company facts, external portfolio assets, links, and credentials are isolated in `client/src/config/site.ts` and `.env.local` (never fabricated in UI copy).

## 1. Domain, Brand & Status
- [ ] **`VITE_SITE_URL`** (`.env.local` & `client/src/config/site.ts`): Replace `https://insyraa.example.com` with your verified production domain so canonical URLs, Open Graph metadata, default QR payload, `sitemap.xml`, `robots.txt`, and `llms.txt` match the live origin.
- [ ] **`SITE_CONFIG.brand.statusLine`** (`client/src/config/site.ts`): Currently blank (hidden). Set only once capacity is confirmed.
- [ ] **Logo Artwork & Clear-Space Rules**: Currently using `client/public/favicon.svg` and inline `BrandMark`. Supply dedicated INSYRAA vector/PNG wordmarks when ready.

## 2. Contact Channels, Founder Profile & Social Links (`client/src/config/site.ts`)
- [ ] **Verify Email & Phone**: Currently `insyraatech@gmail.com` and `+91 96267 35840`.
- [ ] **`VITE_WHATSAPP_NUMBER`**: Set country-code digits (e.g., `919626735840`) to display WhatsApp quick links.
- [ ] **`SITE_CONFIG.contact.socials`**: Populate `github`, `linkedin`, `instagram`, and `x` URLs (hidden automatically while empty).
- [ ] **`SITE_CONFIG.founder`**: Supply confirmed founder `name`, `role`, WebP/AVIF `portraitUrl`, `shortBio`, `background`, `vision`, and verified links (section stays hidden while `name` is empty).

## 3. External Portfolio & Case Study Checklist (`SITE_CONFIG.projects`)
*Note: College projects (`JJ Canteen Portal`, `Faculty Payslip System`, `TechFest 2025 Visual Identity`) were removed. Active showcase cards currently document verified engineering systems running in this platform.*

When adding external INSYRAA client/product case studies (e.g., Civic Technology, AI Applications, Cloud/Analytics, Smart Mobility), supply each item below rather than inventing data:
- [ ] Verified Project Title, Category, Summary, Problem Statement, Technical Solution, and System Architecture.
- [ ] Verified Status (`DEPLOYED`, `IN DEVELOPMENT`, `PROTOTYPE`, or `ARCHIVED`). Never set `DEPLOYED` without verifiable deployment evidence.
- [ ] Real Public Deployment URL (`liveUrl`) and Repository URL (`githubUrl`, or leave blank so UI shows `Repository: Private`).
- [ ] Verified WebP/AVIF Screenshots (`screenshotUrl` under `client/public/`).
- [ ] Confirmed Outcomes / Client Testimonials (`TODO: verify` until written permission/metrics exist).

## 4. Legal & Compliance (`SITE_CONFIG.origin`)
- [ ] **`legalEntityPlaceholder`**: Confirm registered entity name and jurisdiction notice for `/privacy` and `/terms`.
- [ ] **`responseExpectationPlaceholder`**: Confirm response SLA expectations if needed before adding them to acknowledgement emails.

## 5. Server Secrets (`.env.local` — Never Commit)
- [ ] `MONGODB_URI` (MongoDB Atlas connection string)
- [ ] `JWT_ACCESS_SECRET` & `JWT_REFRESH_SECRET` (>= 32 random chars each)
- [ ] `GEMINI_API_KEY` (Google AI Studio API key)
- [ ] `VITE_TURNSTILE_SITE_KEY` & `TURNSTILE_SECRET_KEY` (Cloudflare Turnstile)
- [ ] `RESEND_API_KEY` & `EMAIL_FROM` (verified Resend sending domain)
- [ ] `CLOUDINARY_*` or `STORAGE_PROVIDER=s3` (for production file storage)
- [ ] Seed admin user via `npm run seed:admin`

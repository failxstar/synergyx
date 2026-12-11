# CONFIG-TODO.md — Placeholders & Items Requiring Team Confirmation

All unverified studio facts, links, and credentials are intentionally isolated in `client/src/config/site.ts` and `.env.local` (never fabricated in UI copy). Review and update each item below before public launch:

## 1. Domain, Brand & Status
- [ ] **`VITE_SITE_URL`** (`.env.local` & `client/src/config/site.ts`): Replace `https://nexoracrew.example.com` with your actual production domain so canonical URLs, Open Graph metadata, `sitemap.xml`, and `robots.txt` point to the live site.
- [ ] **`SITE_CONFIG.brand.statusLine`** (`client/src/config/site.ts`): Currently blank (hidden). Set e.g. `"Accepting new projects — Q1"` only after the crew confirms capacity.
- [ ] **Brand Copy & Positioning**: Confirm whether `"WE ENGINEER WHAT'S NEXT."` / studio overview paragraphs match your current pitch.

## 2. Contact Channels & Social Links (`client/src/config/site.ts`)
- [ ] **Verify Email & Phone**: Confirm `nexora.crew@gmail.com` and `+91 95976 46460` (retained from the original codebase).
- [ ] **`VITE_WHATSAPP_NUMBER`**: Set digits with country code (e.g., `919597646460`) to display WhatsApp quick links in Footer, AI Consultant, and Contact page.
- [ ] **`SITE_CONFIG.contact.socials`**: Populate `github`, `linkedin`, `instagram`, and `x` URLs (hidden automatically while empty).

## 3. Case Studies (`SITE_CONFIG.projects`)
- [ ] **`JJ Canteen Portal`**, **`Faculty Payslip System`**, **`TechFest 2025 Visual Identity`**:
  - Confirm metrics (`40% queue reduction`, `500+ faculty members`) and provide real case study copy if updated.
  - Add real `liveUrl`, `githubUrl`, and `screenshotUrl` (WebP/AVIF under `client/public/`).
- [ ] **Testimonials & Collaborators**: Confirm written permission to display Principal / HOD / Team Securix / Ummati / Cyber Dept quotes and names publicly.

## 4. Team Roster (`SITE_CONFIG.team`)
- [ ] Confirm full names, current roles, bios, and provide real square portraits (`photoUrl` in WebP/AVIF under `client/public/`) for all listed leads.

## 5. Legal & Compliance (`SITE_CONFIG.origin`)
- [ ] **`legalEntityPlaceholder`**: Supply registered entity name, Udyam / MSME registration number, and registered office address for `/privacy` and `/terms`.
- [ ] Have legal counsel review the `/privacy` and `/terms` policy text before accepting live client payments or international leads.
- [ ] **`responseExpectationPlaceholder`**: Confirm expected enquiry response SLA (if any) before adding it to email auto-acknowledgements.

## 6. Pricing Rules (`packages/shared/src/pricing.ts` & Admin Dashboard)
- [ ] Confirm seeded indicative INR pricing ranges and `inrPerUsd` exchange rate via `/admin` (`Pricing Config` tab).

## 7. Credentials (`.env.local`)
- [ ] `MONGODB_URI` (MongoDB Atlas connection string)
- [ ] `JWT_ACCESS_SECRET` & `JWT_REFRESH_SECRET` (>= 32 random chars each)
- [ ] `GEMINI_API_KEY` (Google AI Studio / Vertex API key)
- [ ] `VITE_TURNSTILE_SITE_KEY` & `TURNSTILE_SECRET_KEY` (Cloudflare Turnstile)
- [ ] `RESEND_API_KEY` & `EMAIL_FROM` (verified Resend sending domain)
- [ ] `CLOUDINARY_*` (or configure `STORAGE_PROVIDER=s3` if deploying beyond local disk)
- [ ] Seed production admin via `npm run seed:admin`

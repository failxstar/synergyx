# SYNERGYX 2.0 — Studio Platform & API

Full-stack digital innovation studio web application and API built as an npm workspaces monorepo (`packages/shared`, `client`, `server`).

## Monorepo Layout

```text
Nexoracrew-new-main/
├── packages/shared/   # Shared Zod 4 schemas, pricing calculator, client-side tool helpers
├── client/            # React 19, Vite 8, Tailwind CSS v4, React Router 8, lazy R3F hero
├── server/            # Express 5, TypeScript, Mongoose 9, JWT httpOnly auth, Gemini & email adapters
├── .env.example       # Client & server environment reference (no secrets)
└── CONFIG-TODO.md     # Placeholders requiring studio confirmation
```

## Prerequisites

- **Node.js** `22+` (tested on `v24.13.0`)
- **npm** `10+`
- **MongoDB Atlas** URI (or `USE_IN_MEMORY_DB=true` for ephemeral local development)

## Quick Start

1. **Install dependencies** across all workspaces:
   ```bash
   npm install
   ```
2. **Create `.env.local`** at the repository root from `.env.example`:
   ```bash
   cp .env.example .env.local
   ```
   For ephemeral local development without MongoDB installed, keep `USE_IN_MEMORY_DB=true`.
3. **Build shared package & start dev servers** (client on `:3000`, API on `:5000`):
   ```bash
   npm --workspace=@synergyx/shared run build
   npm run dev
   ```

## Scripts

- `npm run dev` — Run Express API and Vite frontend concurrently
- `npm run build` — Build `shared`, `server`, and `client` (also generates `sitemap.xml` & `robots.txt`)
- `npm run typecheck` — Run `tsc --noEmit` across all workspaces
- `npm test` — Run Vitest unit and Supertest + MongoDB Memory Server API tests
- `npm run test:e2e` — Run Playwright end-to-end tests against the built client & server
- `npm run lint` — Run ESLint 10 and Prettier check
- `npm run seed:admin` — Seed an admin user (`ADMIN_SEED_EMAIL` & `ADMIN_SEED_PASSWORD`)

## Service Configuration

### MongoDB Atlas
1. Create a free M0 cluster in MongoDB Atlas and add a database user.
2. Allow your backend host IP (or `0.0.0.0/0` with strong credentials if behind serverless dynamic IPs).
3. Set `MONGODB_URI` in `.env.local` (and set `USE_IN_MEMORY_DB=false` in production).

### Seeding Admin User
```bash
ADMIN_SEED_EMAIL=admin@yourdomain.com ADMIN_SEED_PASSWORD="StrongPassword!123" npm run seed:admin
```
Then sign in at `/admin/login`.

### Gemini AI Consultant
Set `GEMINI_API_KEY` in the **server** environment. Requests go through `POST /api/ai/chat` (never exposed in client bundles). When unset, `/api/ai/chat` returns a graceful offline fallback message.

### Cloudflare Turnstile (Spam Protection)
Set `VITE_TURNSTILE_SITE_KEY` (client) and `TURNSTILE_SECRET_KEY` (server). Forms also enforce a hidden honeypot field and per-IP rate limiting.

### Email Delivery (Resend)
Set `RESEND_API_KEY`, `EMAIL_FROM` (verified domain), and `TEAM_NOTIFICATION_EMAIL`. Enquiries always persist to MongoDB **before** email delivery is attempted; when unconfigured, notifications log cleanly to the server console.

### Resume Upload Storage
By default `STORAGE_PROVIDER=local` writes magic-byte-verified files with UUID names into `UPLOAD_DIR`. Set `STORAGE_PROVIDER=cloudinary` along with `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET` for managed cloud storage.

### WhatsApp Link
Set `VITE_WHATSAPP_NUMBER` (country code + digits, e.g. `919626735840`). Leave empty to hide WhatsApp links automatically.

## Deployment (Two Separate Vercel Projects: Client + Server)

### 1. Backend Project (`Nexoracrew-new-main/server`)
1. Import the repo into Vercel and set **Root Directory** to `Nexoracrew-new-main/server`.
2. In **Settings → Build & Development**, ensure **Include source files outside of the Root Directory in the Build Step** is **enabled** (required so `../packages/shared` and workspace root install work). `server/vercel.json` handles `installCommand` and `buildCommand` automatically.
3. Set Environment Variables on the Server project:
   - `NODE_ENV=production`
   - `MONGODB_URI` (MongoDB Atlas URI)
   - `JWT_ACCESS_SECRET` & `JWT_REFRESH_SECRET` (32+ random chars each)
   - `CORS_SITE_ORIGIN` = `https://insyraa.com` (production client origin). `CORS_ORIGINS` lists additional allowed origins, separated by commas.
   - `COOKIE_SAME_SITE=auto` (automatically sets `SameSite=None; Secure` for cross-origin Vercel cookies)
   - Optional: `GEMINI_API_KEY`, `RESEND_API_KEY`, `EMAIL_FROM`, `TEAM_NOTIFICATION_EMAIL`, `TURNSTILE_SECRET_KEY`, `STORAGE_PROVIDER=cloudinary` + `CLOUDINARY_*`.

### 2. Frontend Project (`Nexoracrew-new-main/client`)
1. Import the same repo as a second Vercel project and set **Root Directory** to `Nexoracrew-new-main/client`.
2. Enable **Include source files outside of the Root Directory in the Build Step** (`client/vercel.json` installs from workspace root, builds `@synergyx/shared` + `@synergyx/client`, and outputs `dist`).
3. Set Environment Variables on the Client project:
   - `VITE_API_URL` = `https://your-server-project.vercel.app` (no trailing slash)
   - `VITE_SITE_URL` = `https://insyraa.com` (also the build default). Keep `VITE_NOINDEX` unset in production. Vercel previews automatically use `noindex`.
   - `VITE_GOOGLE_SITE_VERIFICATION` = the public `content` value from Search Console's HTML tag. Keep it set in production so the generated homepage retains ownership verification across releases.
   - Optional: `VITE_TURNSTILE_SITE_KEY`, `VITE_WHATSAPP_NUMBER`.

### Alternative: Single Full-Stack Vercel Project (`Nexoracrew-new-main`) or Node Host
- For a single Vercel project, set **Root Directory** to `Nexoracrew-new-main` (`vercel.json` + `api/[...path].ts` serve both `client/dist` and `/api/*`).
- For a standalone Node host (Render / Railway / Fly.io), build `shared` + `server` and start `node server/dist/index.js`.

---
name: insyraa-brand-system
description: >-
  Enforces INSYRAA brand identity, exact colour and typography tokens, logo
  usage, visual consistency, and brand voice rules. Use when creating or editing
  visible copy, colour tokens, fonts, brand marks, legal identity text, or
  marketing pages.
---

# INSYRAA Brand System

## Activation

- **Use when:** writing or editing headlines, studio copy, contact details, legal/brand naming, CSS theme colour values, font imports/scales, or brand marks/favicons.
- **Do not use when:** adjusting page layouts or motion timing (defer to `insyraa-ui-ux`), authoring technical capability claims (defer to `technical-expertise`), or updating route SEO metadata tags (defer to `seo-optimization`).

## Execution steps

1. Inspect `Nexoracrew-new-main/client/src/config/site.ts` before writing brand text. Note that current Phase 0 files use `SYNERGYX` / `SynergyX`, `"WE ENGINEER WHAT'S NEXT."`, `"WHERE IDEAS MEET INNOVATION."`, origin `October 2026` / incubation `Nov 2025`, campus `JJ College of Engineering and Technology, Trichy, Tamil Nadu`, email `insyraatech@gmail.com`, and phone `+91 96267 35840`; keep brand replacements strictly centralized in `SITE_CONFIG` rather than scattering hardcoded strings.
2. Synchronize colour updates strictly in `Nexoracrew-new-main/client/src/index.css` custom properties and `Nexoracrew-new-main/client/public/theme-init.js` `theme-color` values:
   - **Light Editorial (`:root` default):** `--color-bg: #f2f1f0`, `--color-surface: #ffffff`, `--color-surface-elevated: #e8eaee`, `--color-fg: #12212e`, `--color-fg-muted: #3d4653`, `--color-fg-subtle: #525e6e`, `--color-accent: #0a6f8c`, `--color-accent-hover: #085d76`, `--color-accent-text: #0a6f8c`, `--color-accent-warm: #c2410c`, `--color-border: rgba(18, 33, 46, 0.13)`, `--color-border-strong: rgba(18, 33, 46, 0.24)`, `--color-divider: rgba(18, 33, 46, 0.1)`.
   - **Engineered Dark (`[data-theme='dark']`):** `--color-bg: #0a0e17`, `--color-surface: #11151d`, `--color-surface-elevated: #171e2b`, `--color-fg: #e8ebf0`, `--color-fg-muted: #9aa7b8`, `--color-fg-subtle: #8392a5`, `--color-accent: #0f76c0`, `--color-accent-hover: #1485d6`, `--color-accent-text: #4da6e6`, `--color-accent-warm: #ff6b35`, `--color-border: #1e2329`, `--color-border-strong: #2f3846`, `--color-divider: #2a303d`.
3. Enforce typography imports in `Nexoracrew-new-main/client/src/main.tsx` and typographic tokens in `Nexoracrew-new-main/client/src/index.css`:
   - Fonts: self-hosted `@fontsource/space-grotesk` (`600`, `700`) mapped to `--font-display` and `@fontsource/inter` (`400`, `600`, `700`) mapped to `--font-sans`.
   - Scale: `--text-hero: clamp(2.5rem, 5.4vw, 4.9rem)`, `--text-h1: clamp(2rem, 3.8vw, 3.25rem)`, `--text-h2: clamp(1.5rem, 2.5vw, 2.15rem)`, `--text-h3: clamp(1.125rem, 1.4vw, 1.35rem)`, `--text-body-lg: clamp(1rem, 1.15vw, 1.125rem)`, prose line measure `.type-body-lg { max-width: 68ch; }` and `body { line-height: 1.6; }`.
4. Maintain existing logo marks (`Nexoracrew-new-main/client/public/favicon.svg` 64x64 triangulated 3-node SVG and inline `<BrandMark />` 36x36 SVG in `Navbar.tsx`).
   - Formal INSYRAA logo SVG/PNG wordmark files and logo clear-space rules: **Not present in repo; see Gaps.**
5. Keep voice active, sentence-case, and factual; document any unsupplied legal entity names, SLAs, domains, or copy updates with `[PLACEHOLDER: ...]` in `SITE_CONFIG` and `Nexoracrew-new-main/CONFIG-TODO.md`.
6. Mirror verified brand updates into `CURATED_STUDIO_KNOWLEDGE` (`server/src/routes/ai.ts`) and `llmsTxt` (`client/vite.config.ts`) only when executing an intentional brand update.

## Project file references

- `Nexoracrew-new-main/client/src/config/site.ts`
- `Nexoracrew-new-main/client/src/index.css`
- `Nexoracrew-new-main/client/src/main.tsx`
- `Nexoracrew-new-main/client/src/components/layout/Navbar.tsx` (`BrandMark`)
- `Nexoracrew-new-main/client/public/favicon.svg`
- `Nexoracrew-new-main/client/public/theme-init.js`
- `Nexoracrew-new-main/server/src/routes/ai.ts` (`CURATED_STUDIO_KNOWLEDGE`)
- `Nexoracrew-new-main/CONFIG-TODO.md`

## Do

- Source every visible brand string, email, phone, origin fact, and social URL from `SITE_CONFIG` or `VITE_*` env vars.
- Keep all CSS colour definitions mapped cleanly through `:root`, `[data-theme='dark']`, and `@theme inline`.
- Preserve self-hosted `@fontsource/space-grotesk` and `@fontsource/inter` imports rather than adding unverified external font CDNs.
- Record all pending INSYRAA brand assets and legal confirmations inside `CONFIG-TODO.md`.

## Don't

- Do not invent INSYRAA domain names, legal registration IDs, email addresses, response SLAs, or wordmark geometry.
- Do not fabricate clear-space rules when formal logo artwork does not exist in the repo.
- Do not hardcode raw hex colours outside `client/src/index.css` and pre-paint `theme-init.js` / SVG assets.
- Do not mix stale legacy brand identifiers (`NexoraCrew`) back into copy or email templates.

## Verification checklist

- [ ] Brand copy uses strictly verified studio facts or explicit `[PLACEHOLDER: ...]` markers logged in `CONFIG-TODO.md`.
- [ ] `:root`, `[data-theme='dark']`, `@theme inline`, and `theme-init.js` match exact documented colour tokens.
- [ ] `@fontsource/space-grotesk` (`600`, `700`) and `@fontsource/inter` (`400`, `600`, `700`) remain the only typography sources.
- [ ] `BrandMark` and `favicon.svg` stay consistent and no fabricated wordmark metrics are claimed.
- [ ] `CURATED_STUDIO_KNOWLEDGE` and `llmsTxt` match `SITE_CONFIG` facts without drifting.

## Commands

Run from `Nexoracrew-new-main/`:

```bash
npm --workspace=@synergyx/client run typecheck
npm --workspace=@synergyx/client run build
```

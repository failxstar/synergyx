---
name: insyraa-ui-ux
description: >-
  Guides premium Stripe, Linear, and Vercel-inspired UI architecture, layout
  spacing, dual-theme orchestration, responsive Tailwind grids, interactive motion,
  and mobile tap targets. Use when designing pages, styling components, updating
  navigation or drawers, or refining mobile UX.
---

# INSYRAA UI & UX System

## Activation

- **Use when:** structuring page layouts, choosing `ModuleCard` / `Button` / `SectionWrapper` surface treatments, implementing micro-interactions or view choreography, tuning responsive grids, or reviewing mobile UX spacing and touch targets.
- **Do not use when:** changing raw palette hex values or typography tokens (defer to `insyraa-brand-system`), verifying React/Vite hooks and code-splitting (defer to `react-engineering`), editing 3D scenes (defer to `threejs-experience`), or writing reduced-motion overrides and WCAG checks (defer to `accessibility-audit`).

## Execution steps

1. Apply architectural restraint modeled on Stripe, Linear, and Vercel: prioritize visual clarity, generous vertical rhythm (`SectionWrapper` default `py-16 md:py-24`), subtle 1px hairline structure (`BuildConnector`, `--color-divider`), and max prose width `65ch–68ch`.
2. Enforce container hierarchy using `Nexoracrew-new-main/client/src/components/system/ModuleCard.tsx`:
   - `variant="primary"`: `.sx-chamfer-frame` + cursor spotlight `.sx-spotlight` (`--mx`, `--my`) reserved strictly for primary calls to action or focal highlights.
   - `variant="secondary"`: `.module-surface` bordered `rounded-xl` surface for catalog and workspace cards.
   - `variant="none"`: borderless top-divider ledger block for dense comparisons and studio overview specs.
3. Restrict glassmorphism (`.glass-overlay` backdrop blur) in `client/src/index.css` strictly to navigation (`Navbar.tsx`) and overlay dialogs (`Modal.tsx`, `CommandPalette.tsx`, `DetailDrawer.tsx`).
4. Preserve dual-theme runtime switching in `Nexoracrew-new-main/client/src/context/ThemeContext.tsx` (`localStorage['synergyx-theme']`, `<html data-theme>`, `meta[name="theme-color"]`) paired with `Navbar.tsx` height sync (`--sx-nav-h` via `ResizeObserver` so sticky anchors never clip).
5. Design responsive layouts strictly around Tailwind v4 defaults active in `client/src/index.css` (no custom `--breakpoint-*` overrides in CSS): `sm` (`40rem` / 640px), `md` (`48rem` / 768px), `lg` (`64rem` / 1024px), `xl` (`80rem` / 1280px), `2xl` (`96rem` / 1536px). Verify mobile first at `375px` with zero horizontal overflow (`body { overflow-x: clip }`).
6. Keep interactive controls tactile with minimum `44x44px` hit areas (`Button.tsx` `SIZE_CLASSES` `md: min-h-[44px]`, `lg: min-h-[50px]`, and ensure `sm` / icon buttons meet `>= 44x44px` spacing/target footprint on touch viewports).
7. Restrain motion to purposeful GPU-composited feedback (`heroReveal` `400ms cubic-bezier(0.22, 1, 0.36, 1)`, subtle hover lift `-translate-y-0.5`, scroll progress bar `scaleX(...)` in `PublicLayout.tsx`); defer all `prefers-reduced-motion` rules strictly to `accessibility-audit`.

## Project file references

- `Nexoracrew-new-main/client/src/index.css`
- `Nexoracrew-new-main/client/src/context/ThemeContext.tsx`
- `Nexoracrew-new-main/client/src/components/system/ModuleCard.tsx`
- `Nexoracrew-new-main/client/src/components/system/Button.tsx`
- `Nexoracrew-new-main/client/src/components/system/SectionWrapper.tsx`
- `Nexoracrew-new-main/client/src/components/system/Reveal.tsx`
- `Nexoracrew-new-main/client/src/components/system/StatusPill.tsx`
- `Nexoracrew-new-main/client/src/components/layout/Navbar.tsx`
- `Nexoracrew-new-main/client/src/components/layout/Footer.tsx`
- `Nexoracrew-new-main/client/src/components/layout/PublicLayout.tsx`
- `Nexoracrew-new-main/client/src/pages/DevSystemPage.tsx`

## Do

- Vary `ModuleCard` treatments (`primary`, `secondary`, `none`) deliberately by visual hierarchy.
- Use sentence-case navigation labels, clean status badges (`StatusPill`), and uncluttered CTA copy without template chrome.
- Test desktop and mobile drawers, modals, and `CommandPalette` across both Light Editorial and Engineered Dark themes.

## Don't

- Do not use uniform rounded shadowed SaaS cards across every page section.
- Do not append decorative `→` glyphs into `Button` labels, use ALL-CAPS tracked eyebrows on every heading, or join metadata items with `·` middle-dot chrome.
- Do not apply `.glass-overlay` blur to general body cards.
- Do not allow mobile elements narrower than viewport or touch controls smaller than `44x44px` without expanded hit padding.

## Verification checklist

- [ ] `/dev/system` (when `DEV` or `VITE_ENABLE_DEV_SYSTEM=true`) previews Light Editorial and Engineered Dark consistently.
- [ ] No horizontal overflow occurs across `375`, `768`, `1024`, `1440`, and `1920` viewport widths.
- [ ] All primary buttons, nav drawer controls, theme toggles, and interactive controls meet `>= 44x44px` touch targets.
- [ ] Theme preference persists across page reload in both light and dark states.

## Commands

Run from `Nexoracrew-new-main/`:

```bash
npm --workspace=@synergyx/client run build
npm run test:e2e
```

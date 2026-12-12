---
name: accessibility-audit
description: >-
  Audits WCAG 2.2 AA compliance including keyboard navigation, focus outlines
  and traps, semantic landmarks, reduced motion overrides, dual-theme contrast,
  and accessible form errors. Use when auditing or changing interactive UI,
  navigation, dialogs, forms, themes, or animations.
---

# Accessibility Audit (WCAG 2.2 AA)

## Activation

- **Use when:** modifying keyboard interactions, focus indicators, headings/landmarks, forms, modals, navigation drawers, theme contrast ratios, or any `prefers-reduced-motion` behavior.
- **Do not use when:** choosing non-a11y visual layouts/spacing (defer to `insyraa-ui-ux`) or writing Three.js disposal logic (defer to `threejs-experience`).

## Execution steps

1. Verify global CSS foundations in `Nexoracrew-new-main/client/src/index.css`:
   - Confirm visible focus indicator: `*:focus-visible { outline: 2px solid var(--color-accent); outline-offset: 2px; }` and button overrides in `Button.tsx`.
   - Enforce **reduced motion** strictly here (sole owner): keep `@media (prefers-reduced-motion: reduce)` (`scroll-behavior: auto`, `animation-duration: 0.01ms !important`, `transition-duration: 0.01ms !important`, `.hero-reveal` reset, hover lift & `.sx-spotlight::before` disabled) paired with `prefersReducedMotion()` in `client/src/utils/motionPreferences.ts` and `Reveal.tsx`.
   - Maintain WCAG AA contrast across `:root` (Light Editorial) and `[data-theme='dark']` (`>= 4.5:1` body text via `--color-fg-muted: #3d4653` light / `#9aa7b8` dark, `>= 3:1` UI/large text).
2. Audit semantic structure & landmarks:
   - `PublicLayout.tsx`: keep `.skip-link` pointing to `#main-content`, `<Navbar />` header landmark, `<main id="main-content">`, and `<Footer />`.
   - Every route renders strictly one `<h1>` (`HomePage` + page modules) with ordered `<h2>`–`<h3>` nesting.
   - Decorative visuals (`Navbar.tsx` `BrandMark`, `SectionWrapper.tsx` `BuildConnector`, `WorkMockupPreview.tsx`, `HeroBuildCanvas.tsx`) carry `aria-hidden="true"`.
3. Audit keyboard navigation & overlays:
   - `Navbar.tsx`: mobile drawer supports `Escape` close, focus management with `toggleBtnRef`, and accessible `aria-label` on theme toggle (`Switch to engineered dark theme` / `Switch to light editorial theme`).
   - `Modal.tsx`, `DetailDrawer.tsx`, `CommandPalette.tsx`, and `SynergyXConsultant.tsx`: keyboard-focusable triggers, `Escape` dismissal, semantic dialog semantics, and clean close buttons.
4. Audit accessible forms (`FormField.tsx`, `ContactPage.tsx`, `GuidedScopeWizard.tsx`, `CareerDetailPage.tsx`, `CommunityPage.tsx`, `AdminLoginPage.tsx`, `PortalLoginPage.tsx`):
   - Explicit `<label>` paired with `htmlFor` / input `id`.
   - Validation errors connected with `aria-describedby` / `aria-invalid`, plus focusing the first invalid control on submit failure (verified in `client/tests/e2e/app.spec.ts`).

## Project file references

- `Nexoracrew-new-main/client/src/index.css`
- `Nexoracrew-new-main/client/src/utils/motionPreferences.ts`
- `Nexoracrew-new-main/client/src/components/layout/PublicLayout.tsx`, `Navbar.tsx`, `Footer.tsx`
- `Nexoracrew-new-main/client/src/components/system/Button.tsx`, `FormField.tsx`, `Modal.tsx`, `CommandPalette.tsx`, `Reveal.tsx`, `SectionWrapper.tsx`
- `Nexoracrew-new-main/client/src/components/admin/DetailDrawer.tsx`
- `Nexoracrew-new-main/client/src/components/hero/HeroSection.tsx` & `HeroBuildCanvas.tsx`
- `Nexoracrew-new-main/client/src/pages/ContactPage.tsx`, `CareerDetailPage.tsx`, `CommunityPage.tsx`
- `Nexoracrew-new-main/client/tests/e2e/app.spec.ts`
- `Nexoracrew-new-main/client/scripts/run-lighthouse.mjs`

## Do

- Test keyboard-only Tab / Shift+Tab / Enter / Escape traversal on every new drawer, tab switcher (`ToolsPage`), wizard (`GuidedScopeWizard`), or modal.
- Keep inline validation errors descriptive, linked via `aria-describedby`, and auto-focused on the first error.
- Re-check contrast tokens whenever introducing new badge or status combinations.

## Don't

- Do not remove focus outlines or suppress `.skip-link` visibility on focus.
- Do not place non-decorative animations inside components without honoring `@media (prefers-reduced-motion: reduce)` and `prefersReducedMotion()`.
- Do not rely purely on placeholder text instead of `<label>` elements.

## Verification checklist

- [ ] Every page renders exactly one `<h1>` and contains `.skip-link[href="#main-content"]`.
- [ ] All interactive controls expose visible focus rings and respond to keyboard activation/`Escape`.
- [ ] Contact & login form errors bind `aria-describedby` and focus the first invalid input cleanly.
- [ ] Reduced-motion check disables 3D Hero, scroll/reveal motion, and hover transforms.
- [ ] Mobile Lighthouse Accessibility score (`node client/scripts/run-lighthouse.mjs`) stays `>= 95`.

## Commands

Run from `Nexoracrew-new-main/`:

```bash
npm run build
npm run test:e2e
node client/scripts/run-lighthouse.mjs
```

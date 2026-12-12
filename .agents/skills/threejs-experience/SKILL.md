---
name: threejs-experience
description: >-
  Controls Three.js 0.175, React Three Fiber 9, and Drei 10 3D scene composition,
  lazy loading, device gating, SVG mobile fallback, WebGL budget, and GPU disposal.
  Use when modifying HeroSection, HeroBuildCanvas, HeroBuildFallback, or 3D
  preferences.
---

# Three.js & WebGL Hero Experience

## Activation

- **Use when:** editing `HeroSection.tsx`, `HeroBuildCanvas.tsx`, `HeroBuildFallback.tsx`, `motionPreferences.ts`, or introducing any Three.js / R3F / Drei geometry, material, texture, lighting, or animation logic.
- **Do not use when:** tuning hero headline copy/colors outside the scene (defer to `insyraa-brand-system`), adjusting layout spacing (defer to `insyraa-ui-ux`), or setting global CSS reduced-motion policies (defer to `accessibility-audit`).

## Execution steps

1. Render static SVG/CSS `<HeroBuildFallback />` unconditionally in `HeroSection.tsx` so immediate paint has zero layout shift and zero WebGL dependency.
2. Mount `HeroBuildCanvas.tsx` strictly through `React.lazy(() => import('./HeroBuildCanvas'))` wrapped in `<WebGLErrorBoundary>` and `<Suspense fallback={null}>`, scheduled after idle (`requestIdleCallback` `{ timeout: 1400 }` or `setTimeout(..., 350)`).
3. Enforce all device and preference gates in `HeroSection.tsx` before mounting WebGL:
   - Mobile / narrow screens (`< 768px`, inverse of `(min-width: 768px)`): keep canvas disabled, use `HeroBuildFallback`.
   - `prefersReducedMotion()` or `prefersDataSaver()` (`client/src/utils/motionPreferences.ts`): keep canvas disabled.
   - `navigator.hardwareConcurrency < 4` (when available) or failed `canUseWebGL()` check: keep canvas disabled.
4. Respect Three.js `0.175.0`, `@react-three/fiber` `9.8.2`, `@react-three/drei` `10.7.9` performance & lighting budgets inside `HeroBuildCanvas.tsx`:
   - Keep polygon count `< 500` total (currently 8 nodes sharing two `IcosahedronGeometry(..., 0)` instances and `<Line>` edges).
   - Use lightweight theme-derived `MeshBasicMaterial` (avoid expensive multi-light / shadow-map passes unless strictly profiled and justified).
   - Cap pixel ratio `dpr={[1, 2]}` with `gl={{ antialias: true, alpha: true, powerPreference: 'low-power' }}`.
   - Pre-allocate `THREE.Vector3` endpoints in `useMemo`; mutate transforms smoothly inside `useFrame` with zero object allocations per frame.
5. Implement complete GPU disposal in `useEffect` unmount cleanups for every created `BufferGeometry`, `Material`, and any added `Texture` whenever component unmounts or theme materials recreate.

## Project file references

- `Nexoracrew-new-main/client/package.json` (`three`, `@react-three/fiber`, `@react-three/drei`)
- `Nexoracrew-new-main/client/src/components/hero/HeroSection.tsx`
- `Nexoracrew-new-main/client/src/components/hero/HeroBuildCanvas.tsx`
- `Nexoracrew-new-main/client/src/components/hero/HeroBuildFallback.tsx`
- `Nexoracrew-new-main/client/src/utils/motionPreferences.ts`

## Do

- Keep `<HeroBuildFallback />` crisp and visually faithful in both Light Editorial and Engineered Dark modes.
- Mark the 3D wrapper `aria-hidden="true"` and `pointer-events-none`.
- Dispose every memoized `BufferGeometry`, `Material`, and `Texture` in `useEffect` return hooks.
- Match node/edge colors cleanly to `useTheme()` tokens.

## Don't

- Do not synchronously import `three`, `@react-three/fiber`, or `@react-three/drei` inside `HeroSection.tsx` or `HomePage.tsx`.
- Do not instantiate `new THREE.Vector3()`, geometries, or materials inside `useFrame`.
- Do not mount WebGL on `< 768px` viewports, reduced-motion environments, or low-core devices.
- Do not exceed the `< 500` triangle ceiling without explicit performance validation.

## Verification checklist

- [ ] `three` and `@react-three/fiber` compile into a separate lazy JS chunk inside `client/dist/assets/`.
- [ ] Every `BufferGeometry` / `Material` / `Texture` in `HeroBuildCanvas.tsx` has a corresponding `.dispose()` call on cleanup.
- [ ] Mobile viewport (`375px`) and WebGL-disabled states render `HeroBuildFallback` with zero console errors.
- [ ] Theme toggling disposes old materials cleanly and re-renders node/edge palette without errors.

## Commands

Run from `Nexoracrew-new-main/`:

```bash
npm --workspace=@synergyx/client run typecheck
npm --workspace=@synergyx/client run build
npm run test:e2e
```

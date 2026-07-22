# Build Log — GeoLayers

Per-milestone record of what was delivered, verified, and deliberately deferred.

---

## M0 — Foundation & scaffolding ✅ (2026-07-22)

**Delivered**
- Next.js (App Router) + React 19 + TypeScript **strict** (with `noUncheckedIndexedAccess`, `noImplicitOverride`, `noFallthroughCasesInSwitch`).
- Astryx design system wired: runtime `Theme` provider with an original dark-first
  `geolayers` theme; `reset.css` + `astryx.css` imported in the root layout.
- Tailwind v3 as scoped utility scaffolding with **preflight disabled** so it does
  not clobber Astryx's reset (per the design-system boundary in `architecture.md`).
- Editor shell route (`/editor`) built from **small components** (no god-component)
  via Astryx `Layout`: top bar (project name, undo/redo, canvas format, preview
  quality, export), fixed-width vertical tool rail, centered map-canvas region,
  inspector panel, timeline transport footer.
- Landing route (`/`) linking into the editor.
- Pure, import-fenced domains: `domains/schema` (exports `CURRENT_SCHEMA_VERSION`)
  and `domains/animation` (`clamp` / `lerp` / `normalize`). ESLint
  `no-restricted-imports` forbids React/DOM/MapLibre/deck.gl/Node in these two
  domains so they stay isomorphic (browser + Remotion).
- Vitest configured; 8 passing unit tests for the animation math primitives.

**Verified**
- `tsc --noEmit` (strict): clean.
- `next lint`: no warnings or errors.
- `vitest run`: 8/8 passing.
- Manual: editor shell renders with the dark Astryx theme; selecting a tool
  updates the active state; toggling the canvas format (9:16 ↔ 16:9) updates the
  control and the canvas readout. Confirmed in-browser at `localhost:3000/editor`.

**Known gaps (by design for M0)**
- Map canvas, inspector, and timeline are Astryx **placeholders** — the MapLibre
  viewport (M2), inspector controls (M4), and timeline lane (M3) are not built yet.
- Undo/Redo and Export controls are present but **honestly disabled** (history in
  M3, export pipeline in M6).
- Disabled tools (Shape / GeoJSON / Image) are shown but inert until their milestone.
- Theme is a **runtime** Astryx theme; switch to a built theme (`astryx theme
  build`) later for first-paint/SSR performance.
- No git repository initialised in this workspace yet, so the "commit coherent
  changes" step is pending repo init.

**Next:** M1 — the pure schema + animation engine (Zod project model, discriminated
layer union, migration chain, interpolators, easings, `evaluateProject`).

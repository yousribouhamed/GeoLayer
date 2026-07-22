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

---

## M1 — Schema + animation engine (pure core) ✅ (2026-07-22)

The isomorphic heart both the preview and the export pipeline depend on. Zero UI;
verified entirely by unit tests (no browser-observable surface at this milestone).

**Delivered — `domains/schema` (pure, Zod)**
- Primitives: coordinate (WGS84 bounds), hex color, easing union, keyframe +
  property-track factories (validated sorted/unique frames), resolution
  (preset/custom), map style ref, text style, export settings.
- **Discriminated layer union** on `type` (map, countryHighlight, geoJson, route,
  marker, label, shape, image) sharing a base (id, name, visibility, lock, frame
  window, z-index, transform, animation channels), with exhaustive handling.
- Project document + `superRefine` validation (endFrame ≥ startFrame, frame within
  duration, text-style reference integrity), `parseProject` / `safeParseProject`.
- **Migration chain**: `migrateToLatest` runs ordered vN→vN+1 steps, defaults a
  missing version, stamps the current version before the final parse, and refuses
  documents newer than the app supports.

**Delivered — `domains/animation` (pure, isomorphic)**
- Easings: linear / easeIn / easeOut / easeInOut / **cubicBezier** (Newton–Raphson
  + bisection) / **hold** (step), with an exhaustiveness guard.
- Interpolators with exact-endpoint short-circuits: number, **angle** (shortest
  path, wrapped), **geo coordinate** (linear lat + antimeridian-aware lng), **color
  in Oklab** (perceptual, dependency-free), route progress (clamped).
- **Great-circle geo**: slerp sampler with antimeridian-continuous longitudes +
  `greatCircleReveal` for animated route drawing.
- **`evaluateProject(project, frame) → RenderState`** — the determinism contract:
  pure function of an integer frame; resolves camera channels + per-layer animated
  props + visibility windows; layers returned z-index sorted.

**Verified**
- `tsc --noEmit` (strict): clean.
- `next lint`: clean — the ESLint import fence confirms `schema` + `animation`
  pull in no React/DOM/MapLibre/deck.gl/Node (they stay Remotion-safe).
- `vitest run`: **55/55 passing** across 7 files — easings, interpolators (angle
  wrap, geo shortest-path, Oklab color), great-circle (antimeridian, poleward
  bulge), `evaluateProject` determinism on the golden Algeria→Bahrain fixture,
  schema accept/reject, migration mechanism.
- Running dev server: no errors (app bundle unaffected; engine not yet wired to UI).

**Known gaps (by design for M1)**
- The engine is not yet consumed by the editor — that wiring (MapLibre applying
  `RenderState`) is **M2**, the first end-to-end vertical slice.
- Oklab color mix is perceptual but not gamut-mapped; extreme mixes clamp per
  channel. Fine for UI colors; revisit if wide-gamut sources appear.
- Only schema v1 exists, so the migration chain has no real upgrade step yet; the
  harness (version stamping, missing-step + newer-than-supported errors) is tested,
  and real vN→vN+1 steps get their own tests when v2 lands.

**Next:** M2 — first vertical slice: MapLibre canvas loads, add two markers, draw a
route, add camera keyframes, scrub the timeline, map updates deterministically via
`evaluateProject`, JSON export/reimport roundtrip.

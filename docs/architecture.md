# Architecture — GeoLayers Map Animation Editor

> Status: Draft v0.1 · Last updated: 2026-07-22

## 1. Guiding principles

1. **One schema, one animation math, two consumers.** The browser preview and
   the server-side video render must consume the **same normalized project
   schema** and the **same pure animation evaluation functions**. There is no
   "preview logic" that diverges from "render logic."
2. **Deterministic by frame.** Rendering is a **pure function of an integer
   frame number**, never `Date.now()`, `performance.now()`, or raw
   `requestAnimationFrame` timestamps. The clock advances the frame counter;
   the renderer derives state from the frame.
3. **Domain isolation.** No god-components. Each domain owns its state, hooks,
   and types, and exposes a narrow public API.
4. **Provider abstraction at every external edge.** Geocoding, auth, storage,
   and rendering are behind interfaces so implementations can be swapped
   (mock → real) without touching editor code.

## 2. Domain decomposition

Ten independent domains. Arrows show allowed dependency direction (a domain may
depend only on `schema` + `animation` + its own utilities, never sideways into a
peer's internals).

```
                         ┌────────────────────────┐
                         │   schema  (Zod types)   │  ← source of truth
                         └───────────┬────────────┘
                                     │
                         ┌───────────▼────────────┐
                         │  animation engine       │  pure fns: (project, frame) → RenderState
                         │  (interpolation/easing) │
                         └───────────┬────────────┘
        ┌──────────────┬────────────┼──────────────┬───────────────┐
        ▼              ▼            ▼               ▼               ▼
   map renderer    timeline      editor        geographic       templates
   (MapLibre +     (tracks,      (state,       search           (presets)
    deck.gl)       keyframes)    tools, undo)  (provider)
        │                                            
        └──────────────► consumed by both preview + video rendering
                                     ▲
                         ┌───────────┴────────────┐
                         │  project persistence    │  (Prisma/Postgres + local autosave)
                         └────────────────────────┘
                         ┌────────────────────────┐   ┌───────────────────┐
                         │  video rendering        │   │  authentication   │
                         │  (Remotion/BullMQ/S3)   │   │  (adapter)        │
                         └────────────────────────┘   └───────────────────┘
                         ┌────────────────────────┐
                         │  billing abstraction    │  (interface only in MVP)
                         └────────────────────────┘
```

| Domain | Responsibility | Key tech |
|---|---|---|
| **schema** | Versioned, Zod-validated project model + migrations | Zod, TypeScript |
| **animation engine** | Pure interpolation/easing; `evaluateProject(project, frame)` → `RenderState` | Pure TS, no DOM |
| **map renderer** | Apply `RenderState` to MapLibre + deck.gl overlays | MapLibre GL, deck.gl |
| **timeline** | Track UI, keyframe editing, playhead, scrubbing | React + canvas/SVG |
| **editor** | Tool state, selection, undo/redo, orchestration | Zustand |
| **project persistence** | Load/save, local autosave, DB CRUD | Prisma, Postgres, localStorage |
| **geographic search** | `PlaceProvider` interface + mock provider | Interface + mock |
| **templates** | Animation presets (e.g. "Travel zoom") that emit keyframes | Pure TS |
| **video rendering** | Queue jobs; render frames via Remotion; encode via FFmpeg; upload to S3 | Remotion, BullMQ, Redis, FFmpeg, S3 |
| **authentication** | `AuthAdapter` interface; Supabase impl (replaceable) | Supabase Auth adapter |
| **billing abstraction** | `BillingProvider` interface (no impl in MVP) | Interface only |

## 3. The determinism contract (the crux)

```ts
// animation engine — pure, isomorphic (runs in browser AND node/Remotion)
function evaluateProject(project: Project, frame: number): RenderState

interface RenderState {
  camera: { center: [lng, lat]; zoom: number; bearing: number; pitch: number };
  layers: EvaluatedLayer[];   // resolved opacity/scale/rotation/progress/colors per layer at `frame`
}
```

- **Preview** = a rAF loop that only advances `currentFrame` at `fps`; each tick
  calls `evaluateProject(project, currentFrame)` and applies the result to the
  map with `map.jumpTo(...)` (never `easeTo`/`flyTo`, which are time-based and
  non-deterministic).
- **Scrubbing** = set `currentFrame` directly → same `evaluateProject` call.
- **Export** = Remotion iterates `frame = 0..durationInFrames-1`, calls the
  **identical** `evaluateProject`, applies to a MapLibre instance, waits for the
  map to reach `idle`, and captures the frame.

**Determinism scope:** the guarantee is that `RenderState` is a pure function of
`frame`. Tile *pixels* load asynchronously; the preview may briefly show loading
tiles, but the camera + layer geometry are always exact. Export blocks on
`map idle` per frame so captured pixels are complete.

### Two cameras, one source of truth
MapLibre owns the base-map camera; deck.gl overlays (routes/arcs) must share the
**exact same view state**. We use deck.gl's `MapboxOverlay` in **interleaved**
mode so deck.gl reads MapLibre's view state — a single camera driven only by the
project's camera track. deck.gl is used specifically where it adds value:
animated **arc/path route reveals** and large geographic-data layers.

## 4. Interpolation & easing

Interpolators (pure): `number`, `geoCoordinate` (lng/lat, shortest-path aware),
`color` (perceptual/`oklch`-safe mix), `opacity`, `scale`, `rotation` (angle
wrap), `cameraZoom`, `cameraPitch`, `cameraBearing` (shortest angular path),
`routeProgress` (0→1 with along-path sampling).

Easings: `linear`, `easeIn`, `easeOut`, `easeInOut`, `cubicBezier(p1x,p1y,p2x,p2y)`, `hold`.

All easings and interpolators are **pure functions with unit tests** (property +
snapshot).

## 5. Rendering parity (preview vs export)

```
        project schema  ─────────────►  evaluateProject(frame)  ─────────────► RenderState
                                                                                    │
                 ┌──────────────────────────────────────────────────────────────┬──┘
                 ▼ (browser)                                                     ▼ (node, Remotion)
        MapRenderer.applyRenderState()                              MapRenderer.applyRenderState()
        + rAF frame clock                                           + per-frame `await map.once('idle')`
        → on-screen preview                                         → PNG frames → FFmpeg → MP4 → S3
```

The `MapRenderer.applyRenderState()` module is **shared code**. Remotion runs it
inside its headless Chromium, so the same MapLibre/deck.gl draw path executes in
both places.

## 6. Design-system boundary (Astryx)

Astryx forbids raw `<div>` layout — components own layout/spacing. That rule
governs **100% of the editor chrome**: top bar, left toolbar, right inspector,
dialogs, all form controls (`Slider`, `NumberInput`, `SegmentedControl`, `Field`,
`Tabs`, `Collapsible`, `PowerSearch`, `IconButton`, `ToggleButtonGroup`, …).

**Sanctioned exceptions — two bespoke rendering surfaces:**
1. **Map viewport** — MapLibre must mount into a real DOM element and draw to a
   WebGL canvas. Astryx has no primitive for this.
2. **Timeline track lane** — frame-accurate keyframe editing requires
   pixel-precise absolute positioning / canvas drawing that a component library
   cannot express.

For these two surfaces we use minimal raw elements **but pull all colors, radii,
spacing, and typography from Astryx tokens via `useTheme()`** so they remain
visually on-system. This boundary is deliberate and documented; everything
outside these two rectangles stays 100% Astryx. See §11 risk R1.

## 7. Tech-stack mapping

| Concern | Choice |
|---|---|
| App framework | Next.js (App Router) + React + TypeScript **strict** |
| Styling / UI | Tailwind (utility scaffolding) + **Astryx** design system |
| Map | MapLibre GL JS |
| Geo animation layers | deck.gl (`MapboxOverlay` interleaved) |
| Editor state | Zustand (with undo/redo middleware) |
| Schema validation | Zod |
| DB / ORM | PostgreSQL + Prisma |
| Auth | Supabase Auth behind `AuthAdapter` |
| Video render | Remotion (frame capture) + FFmpeg (encode) |
| Job queue | BullMQ + Redis |
| Object storage | S3-compatible |

## 8. Proposed repository structure

```
geolayers/
├── docs/                         # product-spec, architecture, project-schema, mvp-milestones
├── prisma/
│   ├── schema.prisma
│   └── migrations/
├── src/
│   ├── app/                      # Next.js App Router
│   │   ├── (marketing)/          # landing (later)
│   │   ├── editor/[projectId]/   # editor route
│   │   └── api/
│   │       ├── projects/         # CRUD
│   │       └── render/           # enqueue + status (placeholder in MVP)
│   ├── domains/
│   │   ├── schema/               # zod schemas, types, versioning, migrations/
│   │   ├── animation/            # interpolators, easings, evaluateProject (PURE, no React)
│   │   ├── map-renderer/         # MapLibre + deck.gl bindings, applyRenderState
│   │   ├── timeline/             # tracks, keyframe editing UI + logic
│   │   ├── editor/               # zustand store, tools, selection, undo/redo, hooks
│   │   ├── geo-search/           # PlaceProvider interface + mockProvider
│   │   ├── templates/            # animation presets (Travel zoom, …)
│   │   ├── persistence/          # autosave, import/export, db repo
│   │   ├── video-render/         # remotion composition, worker (placeholder), job contracts
│   │   ├── auth/                 # AuthAdapter + supabase impl
│   │   └── billing/              # BillingProvider interface (stub)
│   ├── components/               # shared Astryx-based UI atoms/molecules
│   ├── lib/                      # cross-cutting utils (id, math, geo helpers)
│   └── styles/                   # tailwind + astryx css entry
├── tests/
│   ├── unit/                     # interpolation, easing, migrations
│   └── integration/              # project save/load, import/export roundtrip
├── remotion/                     # remotion entry (imports domains/animation + map-renderer)
├── worker/                       # BullMQ render worker (placeholder)
└── package.json
```

**Boundary enforcement:** `domains/animation` and `domains/schema` must import
**nothing** from React, DOM, MapLibre, or Node — they are isomorphic and pure.
A lint rule (`no-restricted-imports`) guards this.

## 9. Data flow (editor session)

```
User action → tool/dispatch → zustand editor store → (immutable) project mutation
   → schema-validated → autosave debounce (localStorage) + undo stack push
   → currentFrame or project change → evaluateProject(project, frame)
   → RenderState → MapRenderer.applyRenderState() → map/deck redraw
                 → timeline re-derives visible keyframes
```

## 10. Persistence & autosave

- **Local autosave:** debounced write of the validated project JSON to
  `localStorage` keyed by project id; restored on load with a "recovered draft" affordance.
- **Server:** Prisma `Project` row storing `schemaVersion` + JSONB document;
  migrations run on load so old documents upgrade forward safely.
- **Import/Export:** JSON download/upload; import runs through Zod + migration chain.

## 11. Technical risks & mitigations

| # | Risk | Impact | Mitigation |
|---|---|---|---|
| **R1** | Astryx "no raw layout" vs. map/timeline needing raw DOM/WebGL | Style drift, rule violation | Two documented exception surfaces; tokens via `useTheme`; lint scoping. |
| **R2** | **MapLibre inside Remotion/headless Chromium** may lack GPU/WebGL | Export blocked | Use Remotion's Chromium with `--use-gl=angle/swiftshader`; per-frame `await idle`; spike this early (Milestone 6). Fallback: server-side static style render or `maplibre-gl-native`. |
| **R3** | Async tile loading breaks frame determinism of *pixels* | Flicker/missing tiles in export | Determinism guaranteed for RenderState; export blocks on `map.once('idle')` + tile preload before capture. |
| **R4** | Two camera systems (MapLibre + deck.gl) desync | Route detaches from map | `MapboxOverlay` interleaved; single view-state source (camera track). |
| **R5** | Great-circle route + antimeridian crossing | Route draws wrong way | Use turf-style great-circle sampling with antimeridian split; unit-tested. (No new dep if we vendor a tiny great-circle fn.) |
| **R6** | Custom resolution × Remotion composition sizing | Wrong export dims | Pass dimensions as Remotion input props; validate against schema. |
| **R7** | deck.gl + MapLibre + Next SSR (WebGL is client-only) | Hydration/SSR errors | Map + deck strictly client components, dynamic import, `ssr:false`. |
| **R8** | Bundle size (MapLibre + deck.gl + Remotion) | Slow editor load | Code-split; Remotion never in the editor bundle (server/worker only). |

## 12. Licensing dependencies (must review before GA)

| Dependency | License | Note / action |
|---|---|---|
| MapLibre GL JS | BSD-3-Clause | ✅ Permissive. |
| deck.gl / luma.gl | MIT | ✅ Permissive. |
| **Remotion** | **Remotion License (free for individuals & companies ≤3 people; paid company license above)** | ⚠️ **Commercial licensing required for teams >3.** Flag to stakeholders before launch; keep render layer swappable behind the job interface. |
| **FFmpeg** | LGPL/GPL depending on build/codecs | ⚠️ Use LGPL build; verify codec (H.264/x264 is GPL — may need licensed encoder or use hardware/`openh264`). |
| **Basemap tiles + style** | Varies (OSM data = **ODbL**, requires attribution) | ⚠️ Choose provider (self-hosted Protomaps/PMTiles, MapTiler, etc.); handle API keys + **mandatory attribution** in canvas + export. |
| Country/boundary polygons | Natural Earth = **public domain**; OSM = ODbL | ✅/⚠️ Prefer Natural Earth for `countryHighlight`; attribute OSM-derived data. |
| Map glyphs/fonts & sprite | Font-dependent (e.g. Open Sans OFL) | ⚠️ Ship OFL/redistributable fonts only. |
| Supabase / Prisma / Zustand / Zod / BullMQ | MIT/Apache-2.0 | ✅ Permissive. |

**Biggest two flags:** Remotion's company license (R-license) and basemap
tile/attribution terms. Both are business decisions, not code blockers, but the
architecture keeps the render backend and tile provider swappable.

## 13. Contradiction inspection (pre-implementation)

Resolved before coding:
- **"Deterministic frame engine" vs. rAF playback** → clock advances the frame
  integer; rendering is a pure fn of that integer. No contradiction. ✔
- **"No raw div" (Astryx) vs. map/timeline** → scoped, documented exceptions. ✔
- **deck.gl camera vs MapLibre camera** → single shared view state. ✔
- **"Same code for preview + export"** → shared pure `animation` + shared
  `applyRenderState`; Remotion runs the browser draw path in headless Chromium. ✔
- **Custom resolution vs fixed Remotion comp** → dimensions as input props. ✔

Open items requiring an early spike (before over-investing): **R2** (MapLibre in
headless Chromium) is the single highest-risk assumption; scheduled as its own
milestone gate.

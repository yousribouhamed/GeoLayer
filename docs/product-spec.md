# Product Specification — Map Animation Editor (working name: **GeoLayers**)

> Status: Draft v0.1 · Owner: Product Eng · Last updated: 2026-07-22

A browser-based, frame-accurate **map animation editor** for travel creators,
documentary teams and social-media producers. Users compose animated map
journeys — zooming across the globe, drawing routes, revealing labels — and
export them as video through a server-side render pipeline.

This is an **original** product. It takes inspiration from the *category* of
professional map-animation tooling but copies no product's visual design,
proprietary assets, wording, code or exact interaction patterns.

---

## 1. Target users

| Persona | Goal | Sophistication |
|---|---|---|
| Travel creator | "Show my trip route as a slick vertical clip for Reels/TikTok." | Non-technical. Never wants to see GeoJSON. |
| Documentary editor | "Establish geography for a story beat with a clean animated map." | Comfortable with NLEs, not with GIS. |
| Social/brand team | "Repeatable branded map animations, on-format, fast." | Wants presets and templates. |

**Design north star:** feels like a *creative tool* (video editor energy), not a
GIS console. GIS concepts (projections, tile schemes, feature properties) are
hidden behind sensible defaults.

## 2. First supported use case (the "golden path")

> Create a vertical (9:16) travel animation that opens on a world map, zooms into
> **Algeria**, draws an animated flight route to **Bahrain**, moves the camera to
> Bahrain, and reveals labels for both locations.

This scenario is the acceptance benchmark for the MVP. A first-time user should
complete a version of it in **under two minutes** without understanding any
geographic data format.

### Golden-path flow
1. Create project → pick 9:16.
2. Search "Algeria" → **Add to project** (auto country highlight + label).
3. Search "Bahrain" → **Add to project**.
4. **Add route** between the two (great-circle flight arc).
5. Apply a **"Travel zoom"** preset (auto-generates camera keyframes + route reveal).
6. **Preview** by pressing play / scrubbing the timeline.
7. (Later milestone) **Export** to MP4.

## 3. Core capabilities (product-level)

1. Projects in **9:16, 16:9, 1:1, or custom** resolution.
2. **Search** countries, cities, landmarks (provider-abstracted).
3. Add **countries, regions, routes, labels, markers, GeoJSON, shapes, images** as editable **layers**.
4. **Camera keyframes**: longitude, latitude, zoom, bearing, pitch.
5. **Animate** routes, labels, markers, highlighted areas.
6. **Frame-based timeline** preview.
7. **Save** projects (local autosave + server persistence).
8. **Export** via server-side, frame-based render pipeline.

## 4. MVP scope (Milestone set 1)

**In:**
- New project creation; **9:16 and 16:9** formats.
- MapLibre map canvas.
- Place search abstraction with **mock provider**.
- Camera navigation + camera keyframes.
- Labels, markers, and a **route between two coordinates** with **animated reveal**.
- Layer list; basic timeline; play/pause; frame scrubbing.
- Undo/redo; **local autosave**; JSON project import/export.
- Server-render architecture **placeholder** (contracts + stub worker, no full encode).

**Explicitly out (first milestone):**
- Billing, collaboration/multiplayer, historical borders, advanced 3D (terrain/buildings), real geocoding provider, full video encode.

## 5. UX requirements

- Sensible defaults everywhere; adding a place should "just look good."
- Works well on **≥1280px laptops**; canvas previewable on tablets; **full timeline editing is desktop-first**.
- Every surface has explicit **empty / loading / error** states.
- **Accessible** semantic controls + keyboard shortcuts.
- Presets do the heavy lifting; manual keyframing is available but never required for the golden path.

## 6. Design system

The entire editor **chrome** (top bar, toolbars, inspector, dialogs, controls)
is built with the **Astryx** design system — `AppShell`, `Layout`/`LayoutPanel`,
`Toolbar`, `IconButton`, `Slider`, `NumberInput`, `SegmentedControl`, `Tabs`,
`Field`, `PowerSearch`, etc. Design tokens flow into the two bespoke rendering
surfaces (the **map viewport** and the **timeline track lane**) via Astryx's
`useTheme` hook. See `architecture.md` §"Design-system boundary" for why those
two surfaces are the sanctioned exception to Astryx's "no raw layout element" rule.

## 7. Success criteria (MVP)

- Golden path completable in < 2 min by a new user (measured).
- Timeline scrub is **frame-deterministic**: the same frame always yields the same map state.
- A project exported to JSON and reimported reproduces the identical animation.
- TypeScript strict, no undocumented `any`, unit + integration tests green.

## 8. Non-goals / anti-requirements

- Not a general GIS/mapping analysis tool.
- Not a real-time multiplayer editor (v1).
- No dependency sprawl — new deps require a clear, documented requirement.
- No cloning of any existing product's UI, assets, wording, or interactions.

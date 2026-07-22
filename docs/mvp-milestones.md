# MVP Milestones — GeoLayers

> Status: Draft v0.1 · Last updated: 2026-07-22

Delivery is by **vertical slice**: each milestone ends with something
demonstrable in the running app, plus green TypeScript/lint/tests. We do **not**
build the whole product at once. A feature is "done" only when it can be shown
working in the app.

**Per-slice exit ritual (every milestone):**
1. `tsc --noEmit` (strict) clean.
2. Lint clean.
3. Unit/integration tests green.
4. Manual walkthrough of the slice's core workflow.
5. Document any incomplete behaviour in the milestone's "Known gaps."
6. Commit only coherent, working changes.

---

## M0 — Foundation & scaffolding
**Goal:** Next.js App Router + TS strict + Tailwind + Astryx wired; lint/test/CI
harness; domain folder skeleton; pure-domain import-boundary lint rule.

**Exit criteria**
- App boots; Astryx `<Theme>` + reset/core CSS loaded; a token-driven test page renders.
- `domains/schema` and `domains/animation` folders exist and are import-fenced.
- Vitest configured; a trivial test passes.

**Demo:** blank editor shell route loads with Astryx chrome.

---

## M1 — Schema + animation engine (pure core, no UI)
**Goal:** The isomorphic heart: Zod schema, discriminated layer union, migration
chain, interpolators, easings, `evaluateProject(project, frame)`.

**Exit criteria**
- All easings + interpolators implemented as **pure functions**.
- `evaluateProject` returns correct `RenderState` for the golden-path sample doc.
- **Unit tests** for interpolation (incl. angle wrap, geo shortest-path, color mix, route progress) and easings.
- **Unit tests** for migrations (v1 baseline + a synthetic v0→v1).
- No React/DOM/MapLibre imports in these domains (lint-enforced).

**Demo:** test suite proving frame N always yields identical RenderState.

---

## M2 — First vertical slice: functioning deterministic editor ⭐
**This is the milestone the brief calls "the first vertical slice."**

**Goal:** A working editor where a MapLibre map loads and updates
**deterministically by frame**.

**Must produce (all demonstrable in-app):**
- MapLibre map canvas loads (client-only, `ssr:false`), styled via Astryx tokens.
- User can **change project format** (9:16 ↔ 16:9) and the canvas reframes.
- User can **add two markers**.
- User can **create a route** between them (great-circle path).
- User can **add camera keyframes**.
- **Timeline scrub** drives `currentFrame`.
- Map updates via `evaluateProject` → `applyRenderState` (`map.jumpTo`, deterministic).
- Project **exports and reimports as JSON** (roundtrip identical).

**Exit criteria**
- Golden-path *geometry* visible: two markers + a route on the map.
- Scrubbing to frame N is repeatable and matches export-path math.
- JSON export→import roundtrip test green (integration).
- Zustand editor store with immutable updates; no god-component.

**Known gaps expected:** no animated reveal polish yet, no presets, minimal inspector.

---

## M3 — Timeline & keyframe editing UX
**Goal:** Real timeline interactions.

**Exit criteria**
- Play/pause (rAF advancing integer frame at fps), current frame + time readout.
- Timeline **zoom control** (Astryx `Slider`).
- Layer tracks; **expandable property tracks**; keyframe add/select/move/delete.
- **Drag/resize layer duration** (startFrame/endFrame).
- Playhead scrub; keyboard: space=play, ←/→ = ±1 frame, etc.
- **Undo/redo** across all timeline edits.

**Demo:** hand-author the Algeria→Bahrain camera move on the timeline.

---

## M4 — Layers, inspector & animated route reveal
**Goal:** Selection-driven inspector + polished route animation.

**Exit criteria**
- Left toolbar tools: Select, Search place, Add route, Add marker, Add label,
  Highlight region (+ stubs for Shape/GeoJSON/Image).
- Right inspector switches on `layer.type` (appearance/position/typography/
  animation/route/timing), exhaustive union handling.
- **Animated route reveal** via deck.gl arc/path + `progress` channel.
- `countryHighlight` for Algeria; labels with text styles.
- Selection outlines + safe-area overlays on canvas; loading/error states.

**Demo:** select route → tune reveal easing → see it animate on scrub.

---

## M5 — Search, templates & the < 2-minute golden path
**Goal:** The end-to-end creator flow.

**Exit criteria**
- `PlaceProvider` interface + **mock provider** (Algeria, Bahrain, major places).
- Search → **Add to project** auto-creates highlight + label with good defaults.
- **"Travel zoom" preset** generates camera keyframes + route reveal from two places.
- New user completes golden path in **< 2 min** (measured walkthrough).
- Autosave (localStorage) + recovered-draft affordance.

**Demo:** the full brief scenario, start to finish, from an empty project.

---

## M6 — Persistence + render architecture placeholder + risk spike
**Goal:** Server save/load and the *shape* of rendering, plus de-risk R2.

**Exit criteria**
- Postgres + Prisma; `Project` CRUD API; auth adapter (Supabase, replaceable) gating save.
- Integration tests: project save→load fidelity.
- **Render placeholder:** BullMQ+Redis job contract, a stub worker, Remotion
  composition that imports the **shared** `animation` + `map-renderer` (no full encode yet).
- **R2 spike:** prove (or disprove) MapLibre renders one frame inside Remotion's
  headless Chromium; document result + fallback. **Gate before investing in full export.**

**Demo:** save to server, reload in a new tab; enqueue a (stub) render job; spike report.

---

## Out of scope for MVP (explicitly deferred)
Billing, collaboration/multiplayer, historical borders, advanced 3D
(terrain/buildings), real geocoding provider, full production video encode,
1:1/custom formats in UI (schema-ready, UI later), marketing site.

## Sequencing rationale
- Pure core (M1) before any UI so preview/export share proven math.
- The mandated "first vertical slice" is **M2** — earliest end-to-end proof of the
  determinism contract.
- Highest-risk assumption (MapLibre-in-Remotion, R2) is spiked at **M6** *before*
  building the full encode pipeline, not after.

# Project Schema — GeoLayers

> Status: Draft v0.1 · Last updated: 2026-07-22
> Source of truth lives in `src/domains/schema` as Zod schemas; this document is
> the human-readable contract. **Code and this doc must stay in sync.**

## 1. Versioning strategy

- The document carries `schemaVersion: number` (integer, starts at **1**).
- Every persisted/imported document is passed through a **migration chain**
  (`v1 → v2 → …`) before use. Migrations are **pure, ordered, and unit-tested**.
- `CURRENT_SCHEMA_VERSION` is the app's latest. Loading a newer version than the
  app supports is rejected with a clear error (no silent data loss).
- Migrations are additive/transformative and never mutate input in place.

```ts
type Migration = (doc: unknown) => unknown;      // vN → vN+1
const migrations: Record<number, Migration>;      // keyed by source version
function migrateToLatest(doc: unknown): Project;   // runs chain + final Zod parse
```

## 2. Top-level document

```ts
Project {
  schemaVersion: number;            // = CURRENT_SCHEMA_VERSION
  id: string;                       // stable uuid
  meta: ProjectMeta;
  resolution: Resolution;
  fps: number;                      // e.g. 30
  durationInFrames: number;         // total timeline length
  mapStyle: MapStyleRef;
  scenes: Scene[];                  // ordered; MVP may use a single scene
  layers: Layer[];                  // discriminated union (see §5)
  cameraTracks: CameraTrack[];      // camera keyframe channels
  geoSources: GeoSource[];          // referenced geographic data
  textStyles: TextStyle[];          // reusable typography presets
  exportSettings: ExportSettings;
}
```

### ProjectMeta
```ts
ProjectMeta { name: string; createdAt: string; updatedAt: string; description?: string }
```

### Resolution
```ts
Resolution =
  | { kind: "preset"; format: "9:16" | "16:9" | "1:1"; width: number; height: number }
  | { kind: "custom"; width: number; height: number }   // validated: 16..4096, even numbers
```

### MapStyleRef
```ts
MapStyleRef { id: string; url: string; label: string; theme: "light" | "dark" }
```

## 3. Time model

- **Frame is the unit of time.** `fps` converts to seconds only for display.
- `startFrame` / `endFrame` are **inclusive integer** frame indices.
- Keyframe `frame` is absolute to the project timeline (MVP single-scene);
  scene-relative offsets are reserved for a later version.

## 4. Keyframes, tracks & easing

```ts
Keyframe<T> {
  id: string;
  frame: number;                    // absolute integer frame
  value: T;
  easing: Easing;                   // easing INTO this keyframe from the previous
}

Easing =
  | { type: "linear" | "easeIn" | "easeOut" | "easeInOut" | "hold" }
  | { type: "cubicBezier"; p1x: number; p1y: number; p2x: number; p2y: number }

// A property channel is a sorted list of keyframes for one animatable property.
PropertyTrack<T> { property: string; keyframes: Keyframe<T>[] }

CameraTrack {
  id: string;
  // independent channels so lng/lat/zoom/bearing/pitch can key separately
  center?: PropertyTrack<[number, number]>;   // [lng, lat] (geoCoordinate interp)
  zoom?: PropertyTrack<number>;
  bearing?: PropertyTrack<number>;            // angle interp (shortest path)
  pitch?: PropertyTrack<number>;
}
```

**Interpolation types** (see `architecture.md` §4): number, geoCoordinate, color,
opacity, scale, rotation, cameraZoom, cameraPitch, cameraBearing, routeProgress.

## 5. Layers — discriminated union

Every layer shares a **base**; `type` is the discriminant.

```ts
LayerBase {
  id: string;                       // stable
  name: string;
  type: LayerType;                  // discriminant
  visible: boolean;
  locked: boolean;
  startFrame: number;
  endFrame: number;
  zIndex: number;
  transform: Transform;             // position/scale/rotation/anchor (screen or geo)
  animations: AnimationChannels;    // keyed PropertyTracks for animatable props
}

Transform {
  // For geo-anchored layers, position derives from geometry; screen offset optional.
  offset: [number, number];         // px offset in canvas space
  scale: number;
  rotation: number;                 // degrees
  anchor: "center" | "top-left" | ...;
}

AnimationChannels {
  opacity?: PropertyTrack<number>;
  scale?: PropertyTrack<number>;
  rotation?: PropertyTrack<number>;
  color?: PropertyTrack<string>;    // hex/oklch
  progress?: PropertyTrack<number>; // route reveal 0..1
  // extendable per layer type
}
```

### Layer types (discriminated on `type`)

```ts
type Layer =
  | MapLayer            // { type: "map"; styleRef, interactive }
  | CountryHighlightLayer // { type: "countryHighlight"; countryCode, fill, stroke, sourceId }
  | GeoJsonLayer        // { type: "geoJson"; sourceId; paint }
  | RouteLayer          // { type: "route"; from:[lng,lat]; to:[lng,lat]; mode:"great-circle"|"straight"; style; animate: reveal }
  | MarkerLayer         // { type: "marker"; position:[lng,lat]; icon; size; color }
  | LabelLayer          // { type: "label"; position:[lng,lat]; text; textStyleId; anchor }
  | ShapeLayer          // { type: "shape"; shape:"rect"|"ellipse"|"line"; geometry; style }
  | ImageLayer;         // { type: "image"; assetUrl; fit; position }
```

MVP implements at minimum: `map`, `route`, `marker`, `label`, `countryHighlight`.
`geoJson`, `shape`, `image` are schema-complete but may be UI-deferred.

### Discriminated-union rule
Layer-specific rendering and inspector panels **switch on `layer.type`** with
exhaustive checks (`never` fallthrough), so adding a layer type forces handling
everywhere it matters (compile-time safety).

## 6. Geographic sources

```ts
GeoSource {
  id: string;
  kind: "geojson" | "countryCode" | "coordinatePair" | "remote";
  data?: GeoJSON;                   // inline for small features
  ref?: string;                     // e.g. ISO country code or remote url
  attribution?: string;             // carried through to export overlay
}
```

Layers reference sources by `sourceId` so data is deduplicated and attribution is
tracked for licensing compliance.

## 7. Text styles

```ts
TextStyle {
  id: string;
  fontFamily: string;               // redistributable fonts only
  fontWeight: number;
  fontSize: number;                 // px at project resolution
  color: string;
  letterSpacing?: number;
  halo?: { color: string; width: number };
  align: "left" | "center" | "right";
}
```

## 8. Export settings

```ts
ExportSettings {
  format: "mp4";                    // MVP target
  codec: "h264";                    // subject to licensing (see architecture §12)
  fps: number;                      // usually = project.fps
  quality: "draft" | "standard" | "high";
  includeAttribution: boolean;      // must be true when basemap requires it
}
```

## 9. Validation rules (Zod refinements)

- `endFrame >= startFrame`; both within `[0, durationInFrames)`.
- Keyframes sorted ascending by `frame`, unique frames per channel.
- Resolution dimensions even integers within bounds.
- `zoom ∈ [0, 22]`, `pitch ∈ [0, 85]`, `bearing ∈ [0, 360)`, `lng ∈ [-180,180]`, `lat ∈ [-90,90]`.
- Every `sourceId`/`textStyleId` reference resolves to an existing entity.
- `schemaVersion === CURRENT_SCHEMA_VERSION` after migration.

## 10. Example (abbreviated golden path)

```jsonc
{
  "schemaVersion": 1,
  "id": "prj_01",
  "meta": { "name": "Algeria → Bahrain", "createdAt": "…", "updatedAt": "…" },
  "resolution": { "kind": "preset", "format": "9:16", "width": 1080, "height": 1920 },
  "fps": 30,
  "durationInFrames": 300,
  "mapStyle": { "id": "dark", "url": "…", "label": "Dark", "theme": "dark" },
  "scenes": [{ "id": "s1", "name": "Journey", "startFrame": 0, "endFrame": 300 }],
  "cameraTracks": [{
    "id": "cam1",
    "center": { "property": "center", "keyframes": [
      { "id":"k1","frame":0,  "value":[0,20],       "easing":{"type":"easeInOut"} },
      { "id":"k2","frame":90, "value":[3.05,28.03], "easing":{"type":"easeInOut"} },
      { "id":"k3","frame":240,"value":[50.55,26.06],"easing":{"type":"easeInOut"} }
    ]},
    "zoom": { "property":"zoom","keyframes":[
      { "id":"z1","frame":0,"value":1.2,"easing":{"type":"easeInOut"} },
      { "id":"z2","frame":90,"value":4.5,"easing":{"type":"easeInOut"} },
      { "id":"z3","frame":240,"value":6.5,"easing":{"type":"easeInOut"} }
    ]}
  }],
  "layers": [
    { "type":"map","id":"l0","name":"Base map", /* …base */ },
    { "type":"countryHighlight","id":"l1","name":"Algeria","countryCode":"DZ", /* … */ },
    { "type":"route","id":"l2","name":"DZ→BH flight","from":[3.05,28.03],"to":[50.55,26.06],
      "mode":"great-circle","startFrame":90,"endFrame":240,
      "animations":{ "progress":{ "property":"progress","keyframes":[
        {"id":"p1","frame":90,"value":0,"easing":{"type":"easeInOut"}},
        {"id":"p2","frame":240,"value":1,"easing":{"type":"easeInOut"}}]}}},
    { "type":"label","id":"l3","name":"Algeria label","position":[3.05,28.03],"text":"Algeria" },
    { "type":"label","id":"l4","name":"Bahrain label","position":[50.55,26.06],"text":"Bahrain" }
  ],
  "geoSources": [],
  "textStyles": [{ "id":"ts1","fontFamily":"…","fontWeight":700,"fontSize":48,"color":"#fff","align":"center" }],
  "exportSettings": { "format":"mp4","codec":"h264","fps":30,"quality":"standard","includeAttribution":true }
}
```

## 11. Migration example (forward-safe pattern)

```ts
// v1 → v2: add `pitch` channel default to camera tracks
migrations[1] = (doc) => {
  const d = structuredClone(doc);
  d.schemaVersion = 2;
  for (const cam of d.cameraTracks ?? []) cam.pitch ??= { property: "pitch", keyframes: [] };
  return d;
};
```

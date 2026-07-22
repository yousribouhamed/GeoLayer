/**
 * Domain: schema (PURE) — factories for new documents.
 *
 * `createDefaultProject` produces a valid, sensible empty project. The map style
 * is stored as a `maptiler://<style>` reference (NOT a full URL with an API key),
 * so exported project JSON never carries a secret. The renderer resolves the
 * reference to a real URL at runtime. See map-renderer/mapStyles.
 */
import { CURRENT_SCHEMA_VERSION } from "./version";
import type { Resolution } from "./primitives";
import type { Project } from "./project";

export type PresetFormat = "9:16" | "16:9" | "1:1";

const FORMAT_DIMENSIONS: Record<PresetFormat, { width: number; height: number }> = {
  "9:16": { width: 1080, height: 1920 },
  "16:9": { width: 1920, height: 1080 },
  "1:1": { width: 1080, height: 1080 },
};

export function resolutionForFormat(format: PresetFormat): Resolution {
  const { width, height } = FORMAT_DIMENSIONS[format];
  return { kind: "preset", format, width, height };
}

let idCounter = 0;
/** Deterministic-ish id helper (no crypto dep; unique within a session). */
export function createId(prefix: string): string {
  idCounter += 1;
  return `${prefix}_${Date.now().toString(36)}_${idCounter.toString(36)}`;
}

export interface CreateProjectOptions {
  name?: string;
  format?: PresetFormat;
  fps?: number;
  durationInFrames?: number;
  now?: string;
}

export function createDefaultProject(options: CreateProjectOptions = {}): Project {
  const {
    name = "Untitled journey",
    format = "9:16",
    fps = 30,
    durationInFrames = 300,
    now = new Date().toISOString(),
  } = options;

  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    id: createId("prj"),
    meta: { name, createdAt: now, updatedAt: now },
    resolution: resolutionForFormat(format),
    fps,
    durationInFrames,
    mapStyle: {
      id: "dark",
      url: "maptiler://dataviz-dark",
      label: "Dark",
      theme: "dark",
    },
    scenes: [{ id: "scene_1", name: "Scene 1", startFrame: 0, endFrame: durationInFrames }],
    layers: [],
    cameraTracks: [
      {
        id: "cam_1",
        center: {
          property: "center",
          keyframes: [{ id: createId("kf"), frame: 0, value: [0, 20], easing: { type: "easeInOut" } }],
        },
        zoom: {
          property: "zoom",
          keyframes: [{ id: createId("kf"), frame: 0, value: 1.2, easing: { type: "easeInOut" } }],
        },
      },
    ],
    geoSources: [],
    textStyles: [
      {
        id: "ts_default",
        fontFamily: "Inter, system-ui, sans-serif",
        fontWeight: 700,
        fontSize: 48,
        color: "#FFFFFF",
        align: "center",
      },
    ],
    exportSettings: {
      format: "mp4",
      codec: "h264",
      fps,
      quality: "standard",
      includeAttribution: true,
    },
  };
}

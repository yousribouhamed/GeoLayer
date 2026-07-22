/**
 * The brief's golden-path scenario as a validated project fixture:
 * world map → zoom into Algeria → animated flight route to Bahrain → move camera
 * to Bahrain → reveal both labels. Used across engine + schema tests.
 */
import { parseProject, type Project } from "@/domains/schema";

const ALGIERS: [number, number] = [3.05, 28.03];
const MANAMA: [number, number] = [50.55, 26.06];

export const goldenProjectRaw = {
  schemaVersion: 1,
  id: "prj_golden",
  meta: {
    name: "Algeria → Bahrain",
    createdAt: "2026-07-22T00:00:00.000Z",
    updatedAt: "2026-07-22T00:00:00.000Z",
  },
  resolution: { kind: "preset", format: "9:16", width: 1080, height: 1920 },
  fps: 30,
  durationInFrames: 300,
  mapStyle: {
    id: "dark",
    url: "https://example.com/style.json",
    label: "Dark",
    theme: "dark",
  },
  scenes: [{ id: "s1", name: "Journey", startFrame: 0, endFrame: 300 }],
  cameraTracks: [
    {
      id: "cam1",
      center: {
        property: "center",
        keyframes: [
          { id: "k1", frame: 0, value: [0, 20], easing: { type: "easeInOut" } },
          { id: "k2", frame: 90, value: ALGIERS, easing: { type: "easeInOut" } },
          { id: "k3", frame: 240, value: MANAMA, easing: { type: "easeInOut" } },
        ],
      },
      zoom: {
        property: "zoom",
        keyframes: [
          { id: "z1", frame: 0, value: 1.2, easing: { type: "easeInOut" } },
          { id: "z2", frame: 90, value: 4.5, easing: { type: "easeInOut" } },
          { id: "z3", frame: 240, value: 6.5, easing: { type: "easeInOut" } },
        ],
      },
    },
  ],
  layers: [
    {
      type: "marker",
      id: "m1",
      name: "Algiers marker",
      position: ALGIERS,
      startFrame: 0,
      endFrame: 300,
    },
    {
      type: "marker",
      id: "m2",
      name: "Manama marker",
      position: MANAMA,
      startFrame: 0,
      endFrame: 300,
    },
    {
      type: "route",
      id: "r1",
      name: "DZ → BH flight",
      from: ALGIERS,
      to: MANAMA,
      zIndex: 1,
      startFrame: 90,
      endFrame: 240,
      animations: {
        progress: {
          property: "progress",
          keyframes: [
            { id: "p1", frame: 90, value: 0, easing: { type: "easeInOut" } },
            { id: "p2", frame: 240, value: 1, easing: { type: "easeInOut" } },
          ],
        },
      },
    },
    {
      type: "label",
      id: "l1",
      name: "Algeria label",
      position: ALGIERS,
      text: "Algeria",
      startFrame: 60,
      endFrame: 300,
    },
    {
      type: "label",
      id: "l2",
      name: "Bahrain label",
      position: MANAMA,
      text: "Bahrain",
      startFrame: 200,
      endFrame: 300,
    },
  ],
  geoSources: [],
  textStyles: [],
  exportSettings: {
    format: "mp4",
    codec: "h264",
    fps: 30,
    quality: "standard",
    includeAttribution: true,
  },
} as const;

/** Parsed + validated golden project. */
export function makeGoldenProject(): Project {
  return parseProject(structuredClone(goldenProjectRaw));
}

export const GOLDEN_COORDS = { ALGIERS, MANAMA };

/**
 * Domain: editor — tool + format definitions for the editor chrome.
 *
 * M0 models the left tool rail and canvas-format control as plain unions. When
 * the editor store lands (M2) these drive real selection/creation behaviour.
 */

export type EditorToolId =
  | "select"
  | "search"
  | "route"
  | "marker"
  | "label"
  | "region"
  | "shape"
  | "geojson"
  | "image";

export interface EditorTool {
  id: EditorToolId;
  label: string;
  /** Tools past the MVP core are shown but disabled until their milestone. */
  enabled: boolean;
}

// `enabled` reflects what is wired up in the CURRENT milestone. M2 enables Select
// and Add marker (click the map); routes are created from the timeline. Search
// (M5), Label/Region (M4), and Shape/GeoJSON/Image land in later milestones.
export const EDITOR_TOOLS: readonly EditorTool[] = [
  { id: "select", label: "Select", enabled: true },
  { id: "search", label: "Search place", enabled: false },
  { id: "route", label: "Add route", enabled: false },
  { id: "marker", label: "Add marker", enabled: true },
  { id: "label", label: "Add label", enabled: false },
  { id: "region", label: "Highlight region", enabled: false },
  { id: "shape", label: "Add shape", enabled: false },
  { id: "geojson", label: "Upload GeoJSON", enabled: false },
  { id: "image", label: "Upload image", enabled: false },
];

/** MVP canvas formats (schema-level resolution presets land in M1). */
export type CanvasFormat = "9:16" | "16:9";

export const CANVAS_FORMATS: readonly { id: CanvasFormat; label: string }[] = [
  { id: "9:16", label: "9:16" },
  { id: "16:9", label: "16:9" },
];

export type PreviewQuality = "draft" | "high";

/**
 * Domain: schema (PURE) — the top-level project document + validation.
 *
 * The project is the single source of truth consumed identically by the browser
 * preview and the Remotion render. See docs/project-schema.md.
 */
import { z } from "zod";
import { CURRENT_SCHEMA_VERSION } from "./version";
import {
  coordinateTrackSchema,
  numberTrackSchema,
  resolutionSchema,
  mapStyleRefSchema,
  textStyleSchema,
  exportSettingsSchema,
} from "./primitives";
import { layerSchema } from "./layers";

export const projectMetaSchema = z.object({
  name: z.string(),
  createdAt: z.string(),
  updatedAt: z.string(),
  description: z.string().optional(),
});
export type ProjectMeta = z.infer<typeof projectMetaSchema>;

export const sceneSchema = z.object({
  id: z.string(),
  name: z.string(),
  startFrame: z.number().int().nonnegative(),
  endFrame: z.number().int().nonnegative(),
});
export type Scene = z.infer<typeof sceneSchema>;

/** Independent camera channels so lng/lat/zoom/bearing/pitch can key separately. */
export const cameraTrackSchema = z.object({
  id: z.string(),
  center: coordinateTrackSchema.optional(),
  zoom: numberTrackSchema.optional(),
  bearing: numberTrackSchema.optional(),
  pitch: numberTrackSchema.optional(),
});
export type CameraTrack = z.infer<typeof cameraTrackSchema>;

export const geoSourceSchema = z.object({
  id: z.string(),
  kind: z.enum(["geojson", "countryCode", "coordinatePair", "remote"]),
  data: z.unknown().optional(),
  ref: z.string().optional(),
  attribution: z.string().optional(),
});
export type GeoSource = z.infer<typeof geoSourceSchema>;

export const projectSchema = z
  .object({
    schemaVersion: z.literal(CURRENT_SCHEMA_VERSION),
    id: z.string(),
    meta: projectMetaSchema,
    resolution: resolutionSchema,
    fps: z.number().int().positive(),
    durationInFrames: z.number().int().positive(),
    mapStyle: mapStyleRefSchema,
    scenes: z.array(sceneSchema).default([]),
    layers: z.array(layerSchema).default([]),
    cameraTracks: z.array(cameraTrackSchema).default([]),
    geoSources: z.array(geoSourceSchema).default([]),
    textStyles: z.array(textStyleSchema).default([]),
    exportSettings: exportSettingsSchema,
  })
  .superRefine((project, ctx) => {
    // Frame windows must be well-formed and inside the timeline.
    for (const layer of project.layers) {
      if (layer.endFrame < layer.startFrame) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: `Layer "${layer.id}": endFrame (${layer.endFrame}) < startFrame (${layer.startFrame})`,
          path: ["layers"],
        });
      }
      if (layer.startFrame >= project.durationInFrames) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: `Layer "${layer.id}": startFrame beyond durationInFrames`,
          path: ["layers"],
        });
      }
    }
    // Referenced text styles must exist.
    const styleIds = new Set(project.textStyles.map((s) => s.id));
    for (const layer of project.layers) {
      if (layer.type === "label" && layer.textStyleId && !styleIds.has(layer.textStyleId)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: `Layer "${layer.id}" references unknown textStyleId "${layer.textStyleId}"`,
          path: ["layers"],
        });
      }
    }
  });

export type Project = z.infer<typeof projectSchema>;

/** Parse an already-current-version document, throwing on any violation. */
export function parseProject(input: unknown): Project {
  return projectSchema.parse(input);
}

/** Non-throwing variant for import flows that surface errors to the user. */
export function safeParseProject(input: unknown) {
  return projectSchema.safeParse(input);
}

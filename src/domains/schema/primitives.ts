/**
 * Domain: schema (PURE / isomorphic) — primitive Zod schemas.
 *
 * These are the reusable building blocks: coordinates, colors, easing, keyframes,
 * property tracks, resolution, and reusable styles. No React/DOM/Node imports —
 * this runs identically in the browser preview and the Remotion render.
 */
import { z } from "zod";

/** [longitude, latitude] with WGS84 bounds. */
export const coordinateSchema = z.tuple([
  z.number().min(-180).max(180),
  z.number().min(-90).max(90),
]);
export type Coordinate = z.infer<typeof coordinateSchema>;

/** Hex color, #rgb or #rrggbb. */
export const colorSchema = z
  .string()
  .regex(/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/, "must be a hex color like #34D8C8");
export type Color = z.infer<typeof colorSchema>;

/**
 * Easing applied INTO a keyframe from the previous one. `cubicBezier` carries its
 * four control-point coordinates; the rest are named curves. `hold` steps.
 */
export const easingSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("linear") }),
  z.object({ type: z.literal("easeIn") }),
  z.object({ type: z.literal("easeOut") }),
  z.object({ type: z.literal("easeInOut") }),
  z.object({ type: z.literal("hold") }),
  z.object({
    type: z.literal("cubicBezier"),
    p1x: z.number().min(0).max(1),
    p1y: z.number(),
    p2x: z.number().min(0).max(1),
    p2y: z.number(),
  }),
]);
export type Easing = z.infer<typeof easingSchema>;
export type EasingType = Easing["type"];

/** A single keyframe carrying a value of the track's type + its incoming easing. */
export function keyframeSchema<T extends z.ZodTypeAny>(value: T) {
  return z.object({
    id: z.string(),
    frame: z.number().int().nonnegative(),
    value,
    easing: easingSchema,
  });
}

/**
 * A property channel: keyframes for one animatable property, validated to be
 * sorted ascending with unique frames (a hard requirement of the evaluator).
 */
export function propertyTrackSchema<T extends z.ZodTypeAny>(value: T) {
  return z
    .object({
      property: z.string(),
      keyframes: z.array(keyframeSchema(value)),
    })
    .refine(
      (track) =>
        track.keyframes.every(
          (kf, i) => i === 0 || kf.frame > (track.keyframes[i - 1]?.frame ?? -1),
        ),
      { message: "keyframes must be sorted ascending with unique frames" },
    );
}

export const numberTrackSchema = propertyTrackSchema(z.number());
export const coordinateTrackSchema = propertyTrackSchema(coordinateSchema);
export const colorTrackSchema = propertyTrackSchema(colorSchema);

export type NumberTrack = z.infer<typeof numberTrackSchema>;
export type CoordinateTrack = z.infer<typeof coordinateTrackSchema>;
export type ColorTrack = z.infer<typeof colorTrackSchema>;
export type NumberKeyframe = NumberTrack["keyframes"][number];

/** Project output resolution: a named preset or a custom size. */
export const resolutionSchema = z.discriminatedUnion("kind", [
  z.object({
    kind: z.literal("preset"),
    format: z.enum(["9:16", "16:9", "1:1"]),
    width: z.number().int().positive(),
    height: z.number().int().positive(),
  }),
  z.object({
    kind: z.literal("custom"),
    width: z.number().int().positive(),
    height: z.number().int().positive(),
  }),
]);
export type Resolution = z.infer<typeof resolutionSchema>;

export const mapStyleRefSchema = z.object({
  id: z.string(),
  url: z.string(),
  label: z.string(),
  theme: z.enum(["light", "dark"]),
});
export type MapStyleRef = z.infer<typeof mapStyleRefSchema>;

export const textStyleSchema = z.object({
  id: z.string(),
  fontFamily: z.string(),
  fontWeight: z.number().int().default(600),
  fontSize: z.number().positive().default(48),
  color: colorSchema.default("#FFFFFF"),
  letterSpacing: z.number().optional(),
  halo: z.object({ color: colorSchema, width: z.number().nonnegative() }).optional(),
  align: z.enum(["left", "center", "right"]).default("center"),
});
export type TextStyle = z.infer<typeof textStyleSchema>;

export const exportSettingsSchema = z.object({
  format: z.literal("mp4"),
  codec: z.literal("h264"),
  fps: z.number().int().positive(),
  quality: z.enum(["draft", "standard", "high"]),
  includeAttribution: z.boolean(),
});
export type ExportSettings = z.infer<typeof exportSettingsSchema>;

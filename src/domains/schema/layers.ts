/**
 * Domain: schema (PURE) — layer types as a discriminated union on `type`.
 *
 * Every layer shares a base (id, name, visibility, lock, frame window, z-index,
 * transform, animation channels). Rendering + inspector code switch on `type`
 * with exhaustive checks so adding a layer type is a compile-time forcing
 * function. See docs/project-schema.md §5.
 */
import { z } from "zod";
import {
  coordinateSchema,
  colorSchema,
  numberTrackSchema,
  colorTrackSchema,
  mapStyleRefSchema,
} from "./primitives";

/** Screen-space transform shared by all layers. */
export const transformSchema = z.object({
  offset: z.tuple([z.number(), z.number()]).default([0, 0]),
  scale: z.number().default(1),
  rotation: z.number().default(0),
  anchor: z
    .enum(["center", "top-left", "top-right", "bottom-left", "bottom-right"])
    .default("center"),
});
export type Transform = z.infer<typeof transformSchema>;

/** Per-layer animatable channels. Extendable per layer type as needed. */
export const animationChannelsSchema = z.object({
  opacity: numberTrackSchema.optional(),
  scale: numberTrackSchema.optional(),
  rotation: numberTrackSchema.optional(),
  color: colorTrackSchema.optional(),
  /** Route reveal 0..1. */
  progress: numberTrackSchema.optional(),
});
export type AnimationChannels = z.infer<typeof animationChannelsSchema>;

/** Fields shared by every layer. Spread into each discriminated member. */
const layerBase = {
  id: z.string(),
  name: z.string(),
  visible: z.boolean().default(true),
  locked: z.boolean().default(false),
  startFrame: z.number().int().nonnegative(),
  endFrame: z.number().int().nonnegative(),
  zIndex: z.number().int().default(0),
  transform: transformSchema.default({}),
  animations: animationChannelsSchema.default({}),
} as const;

export const mapLayerSchema = z.object({
  ...layerBase,
  type: z.literal("map"),
  styleRef: mapStyleRefSchema.optional(),
  interactive: z.boolean().default(false),
});

export const countryHighlightLayerSchema = z.object({
  ...layerBase,
  type: z.literal("countryHighlight"),
  countryCode: z.string(),
  fill: colorSchema.default("#34D8C8"),
  stroke: colorSchema.optional(),
  sourceId: z.string().optional(),
});

export const geoJsonLayerSchema = z.object({
  ...layerBase,
  type: z.literal("geoJson"),
  sourceId: z.string(),
});

export const routeLayerSchema = z.object({
  ...layerBase,
  type: z.literal("route"),
  from: coordinateSchema,
  to: coordinateSchema,
  mode: z.enum(["great-circle", "straight"]).default("great-circle"),
  color: colorSchema.default("#FFFFFF"),
  width: z.number().positive().default(3),
});

export const markerLayerSchema = z.object({
  ...layerBase,
  type: z.literal("marker"),
  position: coordinateSchema,
  color: colorSchema.default("#34D8C8"),
  size: z.number().positive().default(12),
});

export const labelLayerSchema = z.object({
  ...layerBase,
  type: z.literal("label"),
  position: coordinateSchema,
  text: z.string(),
  textStyleId: z.string().optional(),
  anchor: z
    .enum(["center", "top", "bottom", "left", "right"])
    .default("center"),
});

export const shapeLayerSchema = z.object({
  ...layerBase,
  type: z.literal("shape"),
  shape: z.enum(["rect", "ellipse", "line"]),
  color: colorSchema.default("#FFFFFF"),
});

export const imageLayerSchema = z.object({
  ...layerBase,
  type: z.literal("image"),
  assetUrl: z.string(),
  fit: z.enum(["cover", "contain", "fill"]).default("cover"),
});

export const layerSchema = z.discriminatedUnion("type", [
  mapLayerSchema,
  countryHighlightLayerSchema,
  geoJsonLayerSchema,
  routeLayerSchema,
  markerLayerSchema,
  labelLayerSchema,
  shapeLayerSchema,
  imageLayerSchema,
]);

export type Layer = z.infer<typeof layerSchema>;
export type LayerType = Layer["type"];
export type MapLayer = z.infer<typeof mapLayerSchema>;
export type CountryHighlightLayer = z.infer<typeof countryHighlightLayerSchema>;
export type GeoJsonLayer = z.infer<typeof geoJsonLayerSchema>;
export type RouteLayer = z.infer<typeof routeLayerSchema>;
export type MarkerLayer = z.infer<typeof markerLayerSchema>;
export type LabelLayer = z.infer<typeof labelLayerSchema>;
export type ShapeLayer = z.infer<typeof shapeLayerSchema>;
export type ImageLayer = z.infer<typeof imageLayerSchema>;

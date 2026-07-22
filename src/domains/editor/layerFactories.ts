/**
 * Domain: editor — builders for new layers.
 *
 * Each builder runs its object through the schema so Zod defaults (visibility,
 * transform, z-index, …) are applied and the result is guaranteed valid.
 */
import {
  markerLayerSchema,
  routeLayerSchema,
  labelLayerSchema,
  createId,
  type Coordinate,
  type MarkerLayer,
  type RouteLayer,
  type LabelLayer,
} from "@/domains/schema";

export function makeMarker(
  position: Coordinate,
  name: string,
  endFrame: number,
): MarkerLayer {
  return markerLayerSchema.parse({
    type: "marker",
    id: createId("layer"),
    name,
    position,
    startFrame: 0,
    endFrame,
  });
}

export function makeLabel(
  position: Coordinate,
  text: string,
  startFrame: number,
  endFrame: number,
): LabelLayer {
  return labelLayerSchema.parse({
    type: "label",
    id: createId("layer"),
    name: `Label — ${text}`,
    position,
    text,
    textStyleId: "ts_default",
    startFrame,
    endFrame,
  });
}

/** A route that reveals from 0→1 across its frame window. */
export function makeRoute(
  from: Coordinate,
  to: Coordinate,
  name: string,
  startFrame: number,
  endFrame: number,
): RouteLayer {
  return routeLayerSchema.parse({
    type: "route",
    id: createId("layer"),
    name,
    from,
    to,
    zIndex: 1,
    startFrame,
    endFrame,
    animations: {
      progress: {
        property: "progress",
        keyframes: [
          { id: createId("kf"), frame: startFrame, value: 0, easing: { type: "easeInOut" } },
          { id: createId("kf"), frame: endFrame, value: 1, easing: { type: "easeInOut" } },
        ],
      },
    },
  });
}

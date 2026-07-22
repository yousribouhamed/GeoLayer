/**
 * Domain: animation (PURE / isomorphic) — the determinism contract.
 *
 * `evaluateProject(project, frame)` is a pure function of an INTEGER frame. The
 * browser preview and the Remotion render both call it and apply the resulting
 * `RenderState`, so preview and export always agree. No Date.now(), no rAF time.
 * See docs/architecture.md §3.
 */
import type { Coordinate, Easing, Layer, LayerType, Project } from "@/domains/schema";
import { normalize } from "./math";
import { applyEasing } from "./easing";
import {
  interpolateNumber,
  interpolateAngle,
  interpolateCoordinate,
  interpolateColor,
  interpolateRouteProgress,
} from "./interpolate";

export interface EvaluatedCamera {
  center: Coordinate;
  zoom: number;
  bearing: number;
  pitch: number;
}

export interface EvaluatedLayer {
  id: string;
  type: LayerType;
  /** True only when the layer is flagged visible AND the frame is in its window. */
  visible: boolean;
  opacity: number;
  scale: number;
  rotation: number;
  /** Resolved animated (or base) color, when the layer has one. */
  color: string | undefined;
  /** Route reveal 0..1, when applicable. */
  progress: number | undefined;
  /** The source layer, for renderer-specific geometry (route from/to, etc.). */
  layer: Layer;
}

export interface RenderState {
  frame: number;
  camera: EvaluatedCamera;
  layers: EvaluatedLayer[];
}

export const DEFAULT_CAMERA: EvaluatedCamera = {
  center: [0, 20],
  zoom: 1,
  bearing: 0,
  pitch: 0,
};

interface Keyframe<V> {
  frame: number;
  value: V;
  easing: Easing;
}

/**
 * Resolve a single property channel at `frame`. Before the first keyframe holds
 * the first value; after the last holds the last; between, eases INTO the later
 * keyframe (easing belongs to the keyframe being approached).
 */
export function evaluateChannel<V>(
  keyframes: readonly Keyframe<V>[] | undefined,
  frame: number,
  interpolate: (a: V, b: V, t: number) => V,
  fallback: V,
): V {
  if (!keyframes || keyframes.length === 0) return fallback;

  const first = keyframes[0];
  if (!first) return fallback;
  if (frame <= first.frame) return first.value;

  const last = keyframes[keyframes.length - 1];
  if (!last) return fallback;
  if (frame >= last.frame) return last.value;

  for (let i = 0; i < keyframes.length - 1; i++) {
    const a = keyframes[i];
    const b = keyframes[i + 1];
    if (!a || !b) continue;
    if (frame >= a.frame && frame < b.frame) {
      const localT = normalize(frame, a.frame, b.frame);
      return interpolate(a.value, b.value, applyEasing(b.easing, localT));
    }
  }
  return last.value;
}

/** The static color a layer carries when it has no animated color channel. */
function baseColor(layer: Layer): string | undefined {
  switch (layer.type) {
    case "marker":
    case "route":
    case "shape":
      return layer.color;
    case "countryHighlight":
      return layer.fill;
    default:
      return undefined;
  }
}

/** Evaluate the project camera at `frame` from its first camera track. */
export function evaluateCamera(project: Project, frame: number): EvaluatedCamera {
  const track = project.cameraTracks[0];
  if (!track) return { ...DEFAULT_CAMERA };
  return {
    center: evaluateChannel(
      track.center?.keyframes,
      frame,
      interpolateCoordinate,
      DEFAULT_CAMERA.center,
    ),
    zoom: evaluateChannel(track.zoom?.keyframes, frame, interpolateNumber, DEFAULT_CAMERA.zoom),
    bearing: evaluateChannel(
      track.bearing?.keyframes,
      frame,
      interpolateAngle,
      DEFAULT_CAMERA.bearing,
    ),
    pitch: evaluateChannel(track.pitch?.keyframes, frame, interpolateNumber, DEFAULT_CAMERA.pitch),
  };
}

/** Evaluate a single layer's animated properties at `frame`. */
export function evaluateLayer(layer: Layer, frame: number): EvaluatedLayer {
  const inWindow = frame >= layer.startFrame && frame <= layer.endFrame;
  const anims = layer.animations;
  return {
    id: layer.id,
    type: layer.type,
    visible: layer.visible && inWindow,
    opacity: evaluateChannel(anims.opacity?.keyframes, frame, interpolateNumber, 1),
    scale: evaluateChannel(anims.scale?.keyframes, frame, interpolateNumber, layer.transform.scale),
    rotation: evaluateChannel(
      anims.rotation?.keyframes,
      frame,
      interpolateNumber,
      layer.transform.rotation,
    ),
    color: evaluateChannel(
      anims.color?.keyframes,
      frame,
      interpolateColor,
      baseColor(layer) ?? "",
    ) || undefined,
    progress: anims.progress
      ? evaluateChannel(anims.progress.keyframes, frame, interpolateRouteProgress, 0)
      : layer.type === "route"
        ? 1
        : undefined,
    layer,
  };
}

/**
 * Evaluate the whole project at an integer `frame`. Layers are returned sorted
 * by z-index (ascending) so the renderer can paint back-to-front. Pure and
 * deterministic: identical inputs always yield an identical RenderState.
 */
export function evaluateProject(project: Project, frame: number): RenderState {
  const layers = [...project.layers]
    .sort((a, b) => a.zIndex - b.zIndex)
    .map((layer) => evaluateLayer(layer, frame));

  return {
    frame,
    camera: evaluateCamera(project, frame),
    layers,
  };
}

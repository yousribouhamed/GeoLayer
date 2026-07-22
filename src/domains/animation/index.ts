/**
 * Domain: animation (PURE / isomorphic) — public entry.
 *
 * Frame-deterministic animation math consumed identically by the browser preview
 * and the Remotion render: numeric primitives, easings, typed interpolators,
 * great-circle route geometry, and the top-level `evaluateProject`. No React/DOM/
 * MapLibre imports (lint-enforced). See docs/architecture.md §3–4.
 */
export { clamp, lerp, normalize } from "./math";
export { applyEasing, cubicBezier } from "./easing";
export {
  parseHex,
  formatHex,
  rgbToOklab,
  oklabToRgb,
  mixOklab,
  type Rgb,
} from "./color";
export {
  interpolateNumber,
  interpolateAngle,
  interpolateCoordinate,
  interpolateColor,
  interpolateRouteProgress,
} from "./interpolate";
export { greatCirclePoint, greatCirclePoints, greatCircleReveal } from "./geo";
export {
  evaluateProject,
  evaluateLayer,
  evaluateCamera,
  evaluateChannel,
  DEFAULT_CAMERA,
  type RenderState,
  type EvaluatedLayer,
  type EvaluatedCamera,
} from "./evaluate";

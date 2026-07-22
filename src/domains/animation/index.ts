/**
 * Domain: animation (PURE / isomorphic) — public entry.
 *
 * M0 exposes the numeric primitives. M1 adds interpolators (number, geo, color,
 * opacity, scale, rotation, camera*, routeProgress), easings, and the top-level
 * `evaluateProject(project, frame) -> RenderState` that both the browser preview
 * and the Remotion render consume. See docs/architecture.md §3.
 */

export { clamp, lerp, normalize } from "./math";

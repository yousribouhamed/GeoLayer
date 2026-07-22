/**
 * Domain: animation (PURE) — typed interpolators.
 *
 * Each interpolator takes endpoints and an eased progress t ∈ [0,1]. Endpoints
 * are short-circuited (t ≤ 0 → a, t ≥ 1 → b) so keyframe values reproduce
 * exactly. Angles and longitudes take the shortest path. See docs/architecture.md §4.
 */
import type { Coordinate } from "@/domains/schema";
import { lerp } from "./math";
import { parseHex, formatHex, rgbToOklab, oklabToRgb, mixOklab } from "./color";

/** Linear number interpolation (unclamped). */
export function interpolateNumber(a: number, b: number, t: number): number {
  if (t <= 0) return a;
  if (t >= 1) return b;
  return lerp(a, b, t);
}

/** Signed shortest angular delta from `a` to `b`, in (-180, 180]. */
function shortestDelta(a: number, b: number): number {
  return ((((b - a) % 360) + 540) % 360) - 180;
}

/** Interpolate an angle (degrees) along the shortest path; result in [0, 360). */
export function interpolateAngle(a: number, b: number, t: number): number {
  const wrap = (deg: number) => ((deg % 360) + 360) % 360;
  if (t <= 0) return wrap(a);
  if (t >= 1) return wrap(b);
  return wrap(a + shortestDelta(a, b) * t);
}

/**
 * Interpolate a geographic coordinate. Latitude is linear; longitude follows the
 * shortest path and wraps across the antimeridian. Result longitude ∈ [-180, 180].
 */
export function interpolateCoordinate(
  a: Coordinate,
  b: Coordinate,
  t: number,
): Coordinate {
  if (t <= 0) return [a[0], a[1]];
  if (t >= 1) return [b[0], b[1]];
  const [lng1, lat1] = a;
  const [lng2, lat2] = b;
  const lng = lng1 + shortestDelta(lng1, lng2) * t;
  const wrappedLng = (((lng + 180) % 360) + 360) % 360 - 180;
  return [wrappedLng, lerp(lat1, lat2, t)];
}

/** Interpolate two hex colors in Oklab space. Endpoints returned verbatim. */
export function interpolateColor(a: string, b: string, t: number): string {
  if (t <= 0) return a;
  if (t >= 1) return b;
  const mixed = mixOklab(rgbToOklab(parseHex(a)), rgbToOklab(parseHex(b)), t);
  return formatHex(oklabToRgb(mixed));
}

/** Route reveal progress: a number clamped to [0, 1]. */
export function interpolateRouteProgress(a: number, b: number, t: number): number {
  const v = interpolateNumber(a, b, t);
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

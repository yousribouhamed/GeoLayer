/**
 * Domain: animation (PURE) — easing curves.
 *
 * `applyEasing` maps a normalized progress t ∈ [0,1] to an eased progress in the
 * same range. Every curve is a pure function; `cubicBezier` is solved with a
 * Newton–Raphson search plus a bisection fallback (the CSS approach). See
 * docs/architecture.md §4.
 */
import type { Easing } from "@/domains/schema";
import { clamp } from "./math";

/** Cubic-bezier basis for a single axis with implied endpoints 0 and 1. */
function bezier(t: number, p1: number, p2: number): number {
  const mt = 1 - t;
  // 3(1-t)^2 t p1 + 3(1-t) t^2 p2 + t^3
  return 3 * mt * mt * t * p1 + 3 * mt * t * t * p2 + t * t * t;
}

function bezierDerivative(t: number, p1: number, p2: number): number {
  const mt = 1 - t;
  return 3 * mt * mt * p1 + 6 * mt * t * (p2 - p1) + 3 * t * t * (1 - p2);
}

/** Solve cubic-bezier(p1x,p1y,p2x,p2y) for y given x ∈ [0,1]. */
export function cubicBezier(
  x: number,
  p1x: number,
  p1y: number,
  p2x: number,
  p2y: number,
): number {
  if (x <= 0) return 0;
  if (x >= 1) return 1;

  // Find parameter s such that bezierX(s) ≈ x.
  let s = x;
  for (let i = 0; i < 8; i++) {
    const xEst = bezier(s, p1x, p2x) - x;
    if (Math.abs(xEst) < 1e-6) break;
    const d = bezierDerivative(s, p1x, p2x);
    if (Math.abs(d) < 1e-6) break;
    s -= xEst / d;
  }
  // Bisection fallback keeps s in [0,1] if Newton overshoots.
  if (s < 0 || s > 1) {
    let lo = 0;
    let hi = 1;
    s = x;
    for (let i = 0; i < 20; i++) {
      const xEst = bezier(s, p1x, p2x);
      if (Math.abs(xEst - x) < 1e-6) break;
      if (xEst < x) lo = s;
      else hi = s;
      s = (lo + hi) / 2;
    }
  }
  return bezier(s, p1y, p2y);
}

/**
 * Map normalized progress `t` to eased progress for the given easing.
 * `hold` steps: it stays at 0 until the target frame is reached (t === 1).
 */
export function applyEasing(easing: Easing, t: number): number {
  const x = clamp(t, 0, 1);
  switch (easing.type) {
    case "linear":
      return x;
    case "easeIn":
      return x * x;
    case "easeOut":
      return 1 - (1 - x) * (1 - x);
    case "easeInOut":
      return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
    case "hold":
      return x >= 1 ? 1 : 0;
    case "cubicBezier":
      return cubicBezier(x, easing.p1x, easing.p1y, easing.p2x, easing.p2y);
    default: {
      // Exhaustiveness guard — a new easing type is a compile error here.
      const _exhaustive: never = easing;
      return _exhaustive;
    }
  }
}

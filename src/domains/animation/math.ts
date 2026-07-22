/**
 * Domain: animation (PURE / isomorphic)
 *
 * Frame-deterministic animation math. Every function here is pure: same inputs
 * always yield the same output, with no dependency on Date.now(), rAF time, or
 * any browser/Node API. See docs/architecture.md §3–4.
 *
 * M0 seeds this module with the primitive numeric helpers the interpolators and
 * easings will build on in M1; kept here so the test harness has real pure code
 * to exercise.
 */

/** Clamp `value` into the inclusive range [min, max]. */
export function clamp(value: number, min: number, max: number): number {
  if (min > max) throw new Error(`clamp: min (${min}) must be <= max (${max})`);
  return value < min ? min : value > max ? max : value;
}

/** Linear interpolation from `a` to `b` at parameter `t` (unclamped). */
export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/**
 * Normalize `value` from the range [start, end] into [0, 1].
 * Returns 0 for a zero-width range to keep the result finite and deterministic.
 */
export function normalize(value: number, start: number, end: number): number {
  if (start === end) return 0;
  return (value - start) / (end - start);
}

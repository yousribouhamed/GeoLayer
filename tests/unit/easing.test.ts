import { describe, it, expect } from "vitest";
import { applyEasing, cubicBezier } from "@/domains/animation";
import type { Easing } from "@/domains/schema";

const NAMED: Easing[] = [
  { type: "linear" },
  { type: "easeIn" },
  { type: "easeOut" },
  { type: "easeInOut" },
];

describe("applyEasing", () => {
  it("all continuous curves pin the endpoints exactly", () => {
    for (const easing of NAMED) {
      expect(applyEasing(easing, 0)).toBeCloseTo(0, 10);
      expect(applyEasing(easing, 1)).toBeCloseTo(1, 10);
    }
  });

  it("linear is the identity", () => {
    expect(applyEasing({ type: "linear" }, 0.37)).toBeCloseTo(0.37, 10);
  });

  it("easeIn starts slow (below linear), easeOut starts fast (above linear)", () => {
    expect(applyEasing({ type: "easeIn" }, 0.5)).toBeLessThan(0.5);
    expect(applyEasing({ type: "easeOut" }, 0.5)).toBeGreaterThan(0.5);
  });

  it("easeInOut is symmetric about the midpoint", () => {
    const a = applyEasing({ type: "easeInOut" }, 0.25);
    const b = applyEasing({ type: "easeInOut" }, 0.75);
    expect(a + b).toBeCloseTo(1, 10);
  });

  it("hold steps: 0 until the target frame, then 1", () => {
    expect(applyEasing({ type: "hold" }, 0)).toBe(0);
    expect(applyEasing({ type: "hold" }, 0.99)).toBe(0);
    expect(applyEasing({ type: "hold" }, 1)).toBe(1);
  });

  it("clamps out-of-range t", () => {
    expect(applyEasing({ type: "linear" }, -1)).toBe(0);
    expect(applyEasing({ type: "linear" }, 2)).toBe(1);
  });

  it("cubicBezier is monotonic and pins endpoints", () => {
    const ease: Easing = { type: "cubicBezier", p1x: 0.25, p1y: 0.1, p2x: 0.25, p2y: 1 };
    expect(applyEasing(ease, 0)).toBe(0);
    expect(applyEasing(ease, 1)).toBe(1);
    let prev = -Infinity;
    for (let t = 0; t <= 1.0001; t += 0.05) {
      const v = applyEasing(ease, t);
      expect(v).toBeGreaterThanOrEqual(prev - 1e-9);
      prev = v;
    }
  });

  it("cubicBezier(0,0,1,1) approximates linear", () => {
    expect(cubicBezier(0.5, 0, 0, 1, 1)).toBeCloseTo(0.5, 3);
    expect(cubicBezier(0.25, 0, 0, 1, 1)).toBeCloseTo(0.25, 3);
  });
});

import { describe, it, expect } from "vitest";
import {
  interpolateNumber,
  interpolateAngle,
  interpolateCoordinate,
  interpolateColor,
  interpolateRouteProgress,
} from "@/domains/animation";

describe("interpolateNumber", () => {
  it("pins endpoints and lerps the middle", () => {
    expect(interpolateNumber(2, 8, 0)).toBe(2);
    expect(interpolateNumber(2, 8, 1)).toBe(8);
    expect(interpolateNumber(2, 8, 0.5)).toBe(5);
  });
});

describe("interpolateAngle (shortest path, wrapped to [0,360))", () => {
  it("crosses 360 the short way (350 → 10 passes through 0)", () => {
    expect(interpolateAngle(350, 10, 0.5)).toBeCloseTo(0, 6);
  });
  it("takes the short arc for a simple span", () => {
    expect(interpolateAngle(10, 80, 0.5)).toBeCloseTo(45, 6);
  });
  it("normalizes endpoints into range", () => {
    expect(interpolateAngle(370, 370, 0)).toBeCloseTo(10, 6);
  });
});

describe("interpolateCoordinate", () => {
  it("returns endpoints verbatim", () => {
    expect(interpolateCoordinate([3, 28], [50, 26], 0)).toEqual([3, 28]);
    expect(interpolateCoordinate([3, 28], [50, 26], 1)).toEqual([50, 26]);
  });
  it("interpolates latitude linearly", () => {
    const [, lat] = interpolateCoordinate([0, 0], [0, 40], 0.25);
    expect(lat).toBeCloseTo(10, 6);
  });
  it("crosses the antimeridian the short way (170 → -170 via ±180)", () => {
    const [lng] = interpolateCoordinate([170, 0], [-170, 0], 0.5);
    expect(Math.abs(lng)).toBeCloseTo(180, 6);
  });
});

describe("interpolateColor (Oklab)", () => {
  it("returns endpoints verbatim", () => {
    expect(interpolateColor("#123456", "#abcdef", 0)).toBe("#123456");
    expect(interpolateColor("#123456", "#abcdef", 1)).toBe("#abcdef");
  });
  it("black → white midpoint is a neutral gray strictly between", () => {
    const mid = interpolateColor("#000000", "#ffffff", 0.5);
    expect(mid).toMatch(/^#[0-9a-f]{6}$/);
    const r = parseInt(mid.slice(1, 3), 16);
    const g = parseInt(mid.slice(3, 5), 16);
    const b = parseInt(mid.slice(5, 7), 16);
    expect(r).toBe(g);
    expect(g).toBe(b);
    expect(r).toBeGreaterThan(0);
    expect(r).toBeLessThan(255);
  });
});

describe("interpolateRouteProgress", () => {
  it("clamps to [0,1]", () => {
    expect(interpolateRouteProgress(-1, 2, 0)).toBe(0);
    expect(interpolateRouteProgress(-1, 2, 1)).toBe(1);
    expect(interpolateRouteProgress(0, 1, 0.5)).toBe(0.5);
  });
});

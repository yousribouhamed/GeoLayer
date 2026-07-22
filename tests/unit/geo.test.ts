import { describe, it, expect } from "vitest";
import { greatCirclePoint, greatCirclePoints, greatCircleReveal } from "@/domains/animation";
import { GOLDEN_COORDS } from "../fixtures/golden-project";

const { ALGIERS, MANAMA } = GOLDEN_COORDS;

describe("greatCirclePoint", () => {
  it("returns endpoints exactly", () => {
    expect(greatCirclePoint(ALGIERS, MANAMA, 0)).toEqual(ALGIERS);
    expect(greatCirclePoint(ALGIERS, MANAMA, 1)).toEqual(MANAMA);
  });
});

describe("greatCirclePoints", () => {
  it("produces steps + 1 points including both ends", () => {
    const pts = greatCirclePoints(ALGIERS, MANAMA, 32);
    expect(pts).toHaveLength(33);
    expect(pts[0]?.[0]).toBeCloseTo(ALGIERS[0], 6);
    expect(pts[0]?.[1]).toBeCloseTo(ALGIERS[1], 6);
    expect(pts[32]?.[0]).toBeCloseTo(MANAMA[0], 6);
    expect(pts[32]?.[1]).toBeCloseTo(MANAMA[1], 6);
  });

  it("bulges poleward: the mid latitude exceeds the linear average", () => {
    const pts = greatCirclePoints(ALGIERS, MANAMA, 64);
    const mid = pts[32];
    const linearAvgLat = (ALGIERS[1] + MANAMA[1]) / 2;
    expect(mid).toBeDefined();
    expect(mid?.[1] ?? 0).toBeGreaterThan(linearAvgLat);
  });

  it("keeps longitudes continuous across the antimeridian", () => {
    const pts = greatCirclePoints([170, 10], [-170, 10], 8);
    // No adjacent longitude jump should approach a full map width.
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1];
      const b = pts[i];
      expect(a).toBeDefined();
      expect(b).toBeDefined();
      expect(Math.abs((b?.[0] ?? 0) - (a?.[0] ?? 0))).toBeLessThan(180);
    }
    // The unwrapped path runs past 180 rather than snapping back through 0.
    const lngs = pts.map((p) => p[0]);
    expect(Math.max(...lngs)).toBeGreaterThan(180);
  });
});

describe("greatCircleReveal", () => {
  it("reveals only the start at progress 0", () => {
    const rev = greatCircleReveal(ALGIERS, MANAMA, 0, 32);
    expect(rev).toHaveLength(1);
    expect(rev[0]).toEqual(ALGIERS);
  });

  it("reveals a longer path as progress grows, ending near the destination", () => {
    const half = greatCircleReveal(ALGIERS, MANAMA, 0.5, 32);
    const full = greatCircleReveal(ALGIERS, MANAMA, 1, 32);
    expect(full.length).toBeGreaterThan(half.length);
    const tip = full[full.length - 1];
    expect(tip?.[0]).toBeCloseTo(MANAMA[0], 4);
    expect(tip?.[1]).toBeCloseTo(MANAMA[1], 4);
  });
});

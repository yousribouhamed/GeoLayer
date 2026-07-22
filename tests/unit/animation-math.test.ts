import { describe, it, expect } from "vitest";
import { clamp, lerp, normalize } from "@/domains/animation";

describe("animation/math (pure primitives)", () => {
  describe("clamp", () => {
    it("returns the value when inside range", () => {
      expect(clamp(5, 0, 10)).toBe(5);
    });
    it("clamps to bounds", () => {
      expect(clamp(-3, 0, 10)).toBe(0);
      expect(clamp(42, 0, 10)).toBe(10);
    });
    it("is deterministic for repeated calls", () => {
      expect(clamp(7, 0, 10)).toBe(clamp(7, 0, 10));
    });
    it("throws when min > max", () => {
      expect(() => clamp(1, 10, 0)).toThrow();
    });
  });

  describe("lerp", () => {
    it("returns endpoints at t=0 and t=1", () => {
      expect(lerp(2, 8, 0)).toBe(2);
      expect(lerp(2, 8, 1)).toBe(8);
    });
    it("returns the midpoint at t=0.5", () => {
      expect(lerp(0, 10, 0.5)).toBe(5);
    });
  });

  describe("normalize", () => {
    it("maps range endpoints to 0 and 1", () => {
      expect(normalize(30, 30, 90)).toBe(0);
      expect(normalize(90, 30, 90)).toBe(1);
    });
    it("returns 0 for a zero-width range", () => {
      expect(normalize(5, 5, 5)).toBe(0);
    });
  });
});

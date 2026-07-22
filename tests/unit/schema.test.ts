import { describe, it, expect } from "vitest";
import { parseProject, safeParseProject, layerSchema } from "@/domains/schema";
import { goldenProjectRaw } from "../fixtures/golden-project";

describe("projectSchema", () => {
  it("accepts the golden project", () => {
    expect(() => parseProject(structuredClone(goldenProjectRaw))).not.toThrow();
  });

  it("rejects a layer whose endFrame precedes startFrame", () => {
    const bad = structuredClone(goldenProjectRaw) as Record<string, unknown>;
    (bad.layers as Array<Record<string, unknown>>)[0]!.startFrame = 200;
    (bad.layers as Array<Record<string, unknown>>)[0]!.endFrame = 100;
    const result = safeParseProject(bad);
    expect(result.success).toBe(false);
  });

  it("rejects a label referencing an unknown text style", () => {
    const bad = structuredClone(goldenProjectRaw) as Record<string, unknown>;
    (bad.layers as Array<Record<string, unknown>>)[3]!.textStyleId = "does-not-exist";
    expect(safeParseProject(bad).success).toBe(false);
  });

  it("rejects out-of-range coordinates", () => {
    const bad = structuredClone(goldenProjectRaw) as Record<string, unknown>;
    (bad.layers as Array<Record<string, unknown>>)[0]!.position = [999, 0];
    expect(safeParseProject(bad).success).toBe(false);
  });
});

describe("layer defaults + discriminated union", () => {
  it("applies base defaults (visible, locked, zIndex, transform)", () => {
    const marker = layerSchema.parse({
      type: "marker",
      id: "m",
      name: "Minimal marker",
      position: [0, 0],
      startFrame: 0,
      endFrame: 100,
    });
    expect(marker.visible).toBe(true);
    expect(marker.locked).toBe(false);
    expect(marker.zIndex).toBe(0);
    expect(marker.transform.scale).toBe(1);
    expect(marker.type).toBe("marker");
  });

  it("rejects an unknown layer type", () => {
    const result = layerSchema.safeParse({
      type: "hologram",
      id: "x",
      name: "x",
      startFrame: 0,
      endFrame: 1,
    });
    expect(result.success).toBe(false);
  });

  it("rejects a malformed hex color", () => {
    const result = layerSchema.safeParse({
      type: "marker",
      id: "m",
      name: "m",
      position: [0, 0],
      startFrame: 0,
      endFrame: 1,
      color: "not-a-color",
    });
    expect(result.success).toBe(false);
  });
});

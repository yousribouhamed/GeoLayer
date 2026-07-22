import { describe, it, expect } from "vitest";
import { evaluateProject } from "@/domains/animation";
import { makeGoldenProject, GOLDEN_COORDS } from "../fixtures/golden-project";

const { ALGIERS, MANAMA } = GOLDEN_COORDS;

describe("evaluateProject — determinism", () => {
  it("is a pure function of the frame (repeated calls are identical)", () => {
    const project = makeGoldenProject();
    const a = evaluateProject(project, 137);
    const b = evaluateProject(project, 137);
    expect(a).toEqual(b);
  });

  it("does not mutate the project (evaluating twice at different frames is stable)", () => {
    const project = makeGoldenProject();
    const at0 = evaluateProject(project, 0);
    evaluateProject(project, 200);
    expect(evaluateProject(project, 0)).toEqual(at0);
  });
});

describe("evaluateProject — camera", () => {
  it("sits on the first keyframe at frame 0", () => {
    const state = evaluateProject(makeGoldenProject(), 0);
    expect(state.camera.center).toEqual([0, 20]);
    expect(state.camera.zoom).toBeCloseTo(1.2, 6);
  });

  it("lands exactly on Algiers at the Algeria keyframe (frame 90)", () => {
    const state = evaluateProject(makeGoldenProject(), 90);
    expect(state.camera.center[0]).toBeCloseTo(ALGIERS[0], 6);
    expect(state.camera.center[1]).toBeCloseTo(ALGIERS[1], 6);
    expect(state.camera.zoom).toBeCloseTo(4.5, 6);
  });

  it("lands exactly on Manama at the Bahrain keyframe (frame 240)", () => {
    const state = evaluateProject(makeGoldenProject(), 240);
    expect(state.camera.center[0]).toBeCloseTo(MANAMA[0], 6);
    expect(state.camera.center[1]).toBeCloseTo(MANAMA[1], 6);
  });

  it("interpolates zoom between keyframes (easeInOut midpoint at frame 45)", () => {
    const state = evaluateProject(makeGoldenProject(), 45);
    // easeInOut(0.5) = 0.5 → halfway between 1.2 and 4.5.
    expect(state.camera.zoom).toBeCloseTo((1.2 + 4.5) / 2, 6);
  });
});

describe("evaluateProject — layers", () => {
  it("orders layers by z-index ascending", () => {
    const state = evaluateProject(makeGoldenProject(), 150);
    const route = state.layers.find((l) => l.id === "r1");
    const lastZ = state.layers[state.layers.length - 1];
    // route has zIndex 1 (all others default 0), so it paints last.
    expect(route).toBeDefined();
    expect(lastZ?.id).toBe("r1");
  });

  it("respects layer visibility windows", () => {
    const early = evaluateProject(makeGoldenProject(), 30);
    const mid = evaluateProject(makeGoldenProject(), 150);
    const route = (s: ReturnType<typeof evaluateProject>) =>
      s.layers.find((l) => l.id === "r1");
    const bahrainLabel = (s: ReturnType<typeof evaluateProject>) =>
      s.layers.find((l) => l.id === "l2");

    expect(route(early)?.visible).toBe(false); // route starts at frame 90
    expect(route(mid)?.visible).toBe(true);
    expect(bahrainLabel(mid)?.visible).toBe(false); // label starts at frame 200
    expect(bahrainLabel(evaluateProject(makeGoldenProject(), 250))?.visible).toBe(true);
  });

  it("animates route reveal progress 0 → 1 across its window", () => {
    const route = (frame: number) =>
      evaluateProject(makeGoldenProject(), frame).layers.find((l) => l.id === "r1");
    expect(route(90)?.progress).toBeCloseTo(0, 6);
    expect(route(165)?.progress).toBeCloseTo(0.5, 6); // easeInOut midpoint
    expect(route(240)?.progress).toBeCloseTo(1, 6);
  });

  it("defaults opacity to 1 when no channel is present", () => {
    const state = evaluateProject(makeGoldenProject(), 150);
    expect(state.layers.every((l) => l.opacity === 1)).toBe(true);
  });
});

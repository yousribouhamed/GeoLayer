/**
 * Domain: editor — the Zustand editor store.
 *
 * Holds the project (schema), the current integer frame, selection, active tool,
 * and an undo/redo history of project snapshots. Frame/selection changes are NOT
 * history steps; structural project edits are. The map renderer and timeline are
 * pure consumers of this state. See docs/architecture.md §9.
 */
"use client";

import { create } from "zustand";
import {
  createDefaultProject,
  resolutionForFormat,
  type PresetFormat,
  type Project,
} from "@/domains/schema";
import type { EvaluatedCamera } from "@/domains/animation";
import type { CanvasFormat, EditorToolId } from "./tools";
import { makeMarker, makeRoute, makeLabel } from "./layerFactories";
import { upsertCameraKeyframe } from "./cameraOps";

const HISTORY_LIMIT = 100;

export interface EditorState {
  project: Project;
  currentFrame: number;
  selectedLayerId: string | null;
  activeTool: EditorToolId;
  past: Project[];
  future: Project[];

  setActiveTool: (tool: EditorToolId) => void;
  setFrame: (frame: number) => void;
  setFormat: (format: CanvasFormat) => void;
  addMarkerAt: (lng: number, lat: number) => void;
  addRouteBetweenLastTwoMarkers: () => void;
  addLabelAt: (lng: number, lat: number, text: string) => void;
  addCameraKeyframe: (camera: EvaluatedCamera) => void;
  selectLayer: (id: string | null) => void;
  deleteSelected: () => void;
  loadProject: (project: Project) => void;
  newProject: (format?: PresetFormat) => void;
  undo: () => void;
  redo: () => void;
}

function clampFrame(frame: number, project: Project): number {
  const max = Math.max(0, project.durationInFrames - 1);
  const f = Math.round(frame);
  return f < 0 ? 0 : f > max ? max : f;
}

export const useEditorStore = create<EditorState>((set, get) => {
  /** Apply a structural edit and push the previous project onto the undo stack. */
  const commit = (mutate: (draft: Project, state: EditorState) => void) => {
    const state = get();
    const draft = structuredClone(state.project);
    mutate(draft, state);
    draft.meta.updatedAt = new Date().toISOString();
    set({
      project: draft,
      past: [...state.past, state.project].slice(-HISTORY_LIMIT),
      future: [],
    });
  };

  return {
    project: createDefaultProject(),
    currentFrame: 0,
    selectedLayerId: null,
    activeTool: "select",
    past: [],
    future: [],

    setActiveTool: (tool) => set({ activeTool: tool }),

    setFrame: (frame) => set((s) => ({ currentFrame: clampFrame(frame, s.project) })),

    setFormat: (format) =>
      commit((draft) => {
        draft.resolution = resolutionForFormat(format);
      }),

    addMarkerAt: (lng, lat) =>
      commit((draft) => {
        const count = draft.layers.filter((l) => l.type === "marker").length;
        draft.layers.push(makeMarker([lng, lat], `Marker ${count + 1}`, draft.durationInFrames));
      }),

    addLabelAt: (lng, lat, text) =>
      commit((draft) => {
        draft.layers.push(makeLabel([lng, lat], text, 0, draft.durationInFrames));
      }),

    addRouteBetweenLastTwoMarkers: () =>
      commit((draft) => {
        const markers = draft.layers.filter((l) => l.type === "marker");
        const a = markers[markers.length - 2];
        const b = markers[markers.length - 1];
        if (!a || !b || a.type !== "marker" || b.type !== "marker") return;
        draft.layers.push(
          makeRoute(a.position, b.position, "Route", 0, draft.durationInFrames),
        );
      }),

    addCameraKeyframe: (camera) =>
      commit((draft, state) => {
        const track = draft.cameraTracks[0];
        if (!track) {
          draft.cameraTracks.push(
            upsertCameraKeyframe({ id: "cam_1" }, state.currentFrame, camera),
          );
          return;
        }
        draft.cameraTracks[0] = upsertCameraKeyframe(track, state.currentFrame, camera);
      }),

    selectLayer: (id) => set({ selectedLayerId: id }),

    deleteSelected: () => {
      const { selectedLayerId } = get();
      if (!selectedLayerId) return;
      commit((draft) => {
        draft.layers = draft.layers.filter((l) => l.id !== selectedLayerId);
      });
      set({ selectedLayerId: null });
    },

    loadProject: (project) =>
      set({ project, currentFrame: 0, selectedLayerId: null, past: [], future: [] }),

    newProject: (format = "9:16") =>
      set({
        project: createDefaultProject({ format }),
        currentFrame: 0,
        selectedLayerId: null,
        past: [],
        future: [],
      }),

    undo: () =>
      set((s) => {
        const prev = s.past[s.past.length - 1];
        if (!prev) return s;
        return {
          project: prev,
          past: s.past.slice(0, -1),
          future: [s.project, ...s.future].slice(0, HISTORY_LIMIT),
          currentFrame: clampFrame(s.currentFrame, prev),
        };
      }),

    redo: () =>
      set((s) => {
        const next = s.future[0];
        if (!next) return s;
        return {
          project: next,
          past: [...s.past, s.project].slice(-HISTORY_LIMIT),
          future: s.future.slice(1),
          currentFrame: clampFrame(s.currentFrame, next),
        };
      }),
  };
});

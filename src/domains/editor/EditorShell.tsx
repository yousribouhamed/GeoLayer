"use client";

import { useEffect } from "react";
import { Layout } from "@astryxdesign/core/Layout";
import { EditorTopBar } from "./components/EditorTopBar";
import { EditorToolRail } from "./components/EditorToolRail";
import { EditorCanvas } from "./components/EditorCanvas";
import { EditorLayersPanel } from "./components/EditorLayersPanel";
import { EditorTimeline } from "./components/EditorTimeline";
import { useEditorStore } from "./store";
import { usePlayback } from "./usePlayback";
import { useAutosave } from "@/domains/persistence";

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return tag === "INPUT" || tag === "TEXTAREA" || target.isContentEditable;
}

/**
 * The editor frame: top bar / left tool rail / center map / right layers / bottom
 * timeline, composed from small store-driven components via Astryx `Layout`. Owns
 * playback + keyboard shortcuts + local autosave; all editor state lives in the
 * Zustand store. Deliberately NOT a god-component.
 */
export function EditorShell() {
  const project = useEditorStore((s) => s.project);
  const { playing, toggle } = usePlayback();

  useAutosave(project);

  // Global keyboard shortcuts (skipped while typing in a field).
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (isTypingTarget(e.target)) return;
      const store = useEditorStore.getState();
      const meta = e.metaKey || e.ctrlKey;

      if (e.code === "Space") {
        e.preventDefault();
        toggle();
      } else if (meta && e.key.toLowerCase() === "z") {
        e.preventDefault();
        if (e.shiftKey) store.redo();
        else store.undo();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        store.setFrame(store.currentFrame - (e.shiftKey ? 10 : 1));
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        store.setFrame(store.currentFrame + (e.shiftKey ? 10 : 1));
      } else if (e.key === "Delete" || e.key === "Backspace") {
        if (store.selectedLayerId) {
          e.preventDefault();
          store.deleteSelected();
        }
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [toggle]);

  return (
    <Layout
      height="fill"
      header={<EditorTopBar />}
      start={<EditorToolRail />}
      end={<EditorLayersPanel />}
      footer={<EditorTimeline playing={playing} onTogglePlay={toggle} />}
    >
      <EditorCanvas />
    </Layout>
  );
}

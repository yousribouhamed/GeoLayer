/**
 * Domain: persistence — local autosave.
 *
 * Debounced write of the validated project to localStorage under a single key
 * (the editor is single-project in the MVP). A "recover draft" affordance on load
 * is scheduled for M5; `loadAutosave` is provided here for it.
 */
"use client";

import { useEffect, useRef } from "react";
import { migrateToLatest, type Project } from "@/domains/schema";

const AUTOSAVE_KEY = "geolayers:autosave:current";

export function saveAutosave(project: Project): void {
  try {
    localStorage.setItem(AUTOSAVE_KEY, JSON.stringify(project));
  } catch {
    // Storage unavailable / quota exceeded — non-fatal for the editor.
  }
}

export function loadAutosave(): Project | null {
  try {
    const raw = localStorage.getItem(AUTOSAVE_KEY);
    if (!raw) return null;
    return migrateToLatest(JSON.parse(raw) as unknown);
  } catch {
    return null;
  }
}

export function clearAutosave(): void {
  try {
    localStorage.removeItem(AUTOSAVE_KEY);
  } catch {
    // ignore
  }
}

/** Debounced autosave of the current project. */
export function useAutosave(project: Project, delayMs = 800): void {
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => saveAutosave(project), delayMs);
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [project, delayMs]);
}

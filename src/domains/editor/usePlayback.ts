/**
 * Domain: editor — playback clock.
 *
 * rAF advances the INTEGER frame counter at the project fps. This is the clock,
 * not the renderer: the map is a pure function of `currentFrame`, so playback and
 * scrubbing produce identical frames. Real elapsed time is used only to decide
 * how many whole frames to step. See docs/architecture.md §3.
 */
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useEditorStore } from "./store";

export function usePlayback() {
  const [playing, setPlaying] = useState(false);
  const fps = useEditorStore((s) => s.project.fps);
  const duration = useEditorStore((s) => s.project.durationInFrames);
  const setFrame = useEditorStore((s) => s.setFrame);

  const rafRef = useRef<number | null>(null);
  const lastRef = useRef<number>(0);
  const accRef = useRef<number>(0);

  useEffect(() => {
    if (!playing) return;
    const frameDurationMs = 1000 / fps;
    lastRef.current = performance.now();
    accRef.current = 0;

    const tick = (now: number) => {
      const dt = now - lastRef.current;
      lastRef.current = now;
      accRef.current += dt;

      let advance = 0;
      while (accRef.current >= frameDurationMs) {
        accRef.current -= frameDurationMs;
        advance += 1;
      }

      if (advance > 0) {
        const current = useEditorStore.getState().currentFrame;
        const next = current + advance;
        if (next >= duration - 1) {
          setFrame(duration - 1);
          setPlaying(false);
          return;
        }
        setFrame(next);
      }
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [playing, fps, duration, setFrame]);

  const toggle = useCallback(() => {
    setPlaying((p) => {
      // Restart from the beginning if we're parked on the last frame.
      if (!p && useEditorStore.getState().currentFrame >= duration - 1) {
        useEditorStore.getState().setFrame(0);
      }
      return !p;
    });
  }, [duration]);

  return { playing, toggle };
}

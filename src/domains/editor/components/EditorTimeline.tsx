"use client";

import { Button } from "@astryxdesign/core/Button";
import { Text } from "@astryxdesign/core/Text";
import { Slider } from "@astryxdesign/core/Slider";
import { captureCamera } from "@/domains/map-renderer";
import { useEditorStore } from "../store";

function formatTime(frame: number, fps: number): string {
  const totalSeconds = frame / fps;
  const mm = Math.floor(totalSeconds / 60);
  const ss = Math.floor(totalSeconds % 60);
  return `${String(mm).padStart(2, "0")}:${String(ss).padStart(2, "0")}`;
}

interface EditorTimelineProps {
  playing: boolean;
  onTogglePlay: () => void;
}

/**
 * Bottom timeline transport (a sanctioned raw-surface; layout is flex + tokens
 * with Astryx controls inside). Scrub the frame, play/pause, capture a camera
 * keyframe, and connect a route. The full track/keyframe lane arrives in M3.
 */
export function EditorTimeline({ playing, onTogglePlay }: EditorTimelineProps) {
  const currentFrame = useEditorStore((s) => s.currentFrame);
  const duration = useEditorStore((s) => s.project.durationInFrames);
  const fps = useEditorStore((s) => s.project.fps);
  const setFrame = useEditorStore((s) => s.setFrame);
  const addCameraKeyframe = useEditorStore((s) => s.addCameraKeyframe);
  const addRoute = useEditorStore((s) => s.addRouteBetweenLastTwoMarkers);
  const markerCount = useEditorStore(
    (s) => s.project.layers.filter((l) => l.type === "marker").length,
  );

  const lastFrame = Math.max(0, duration - 1);

  function onAddKeyframe() {
    const camera = captureCamera();
    if (camera) addCameraKeyframe(camera);
  }

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: "12px",
        padding: "10px 16px",
        borderTop: "1px solid var(--color-border, rgba(255,255,255,0.08))",
        background: "var(--color-background-surface)",
      }}
    >
      <Button
        label={playing ? "Pause" : "Play"}
        size="sm"
        variant="secondary"
        onClick={onTogglePlay}
      />
      <Text type="code" hasTabularNumbers>
        {String(currentFrame).padStart(3, "0")} / {lastFrame} · {formatTime(currentFrame, fps)}
      </Text>
      <div style={{ flex: 1, minWidth: 0 }}>
        <Slider
          label="Playhead"
          isLabelHidden
          valueDisplay="none"
          min={0}
          max={lastFrame}
          step={1}
          value={currentFrame}
          onChange={(v: number | [number, number]) =>
            setFrame(typeof v === "number" ? v : (v[0] ?? 0))
          }
        />
      </div>
      <Button label="Add camera keyframe" size="sm" variant="ghost" onClick={onAddKeyframe} />
      <Button
        label="Add route"
        size="sm"
        variant="ghost"
        isDisabled={markerCount < 2}
        onClick={addRoute}
      />
    </div>
  );
}

import { EmptyState } from "@astryxdesign/core/EmptyState";
import type { CanvasFormat } from "../tools";

/**
 * Center canvas region. In M2 this becomes the MapLibre WebGL viewport (a
 * sanctioned raw-surface exception; see docs/architecture.md §"Design-system
 * boundary"). For M0 it is an Astryx empty state that reflects the chosen format.
 */
export function EditorCanvasPlaceholder({ format }: { format: CanvasFormat }) {
  return (
    <EmptyState
      title="Map canvas"
      description={`Format ${format}. The MapLibre viewport mounts here in milestone M2, rendered deterministically from the current frame.`}
    />
  );
}

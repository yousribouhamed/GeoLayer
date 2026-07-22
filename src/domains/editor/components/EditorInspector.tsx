import { LayoutPanel } from "@astryxdesign/core/Layout";
import { EmptyState } from "@astryxdesign/core/EmptyState";

/**
 * Right inspector as a fixed-width sidebar panel. In M4 this switches on the
 * selected layer's discriminated `type` to show appearance / position /
 * typography / animation / route / timing controls. M0 shows the no-selection
 * empty state.
 */
export function EditorInspector() {
  return (
    <LayoutPanel label="Inspector" width={288} hasDivider padding={4}>
      <EmptyState
        isCompact
        title="No selection"
        description="Select a layer to edit its properties."
      />
    </LayoutPanel>
  );
}

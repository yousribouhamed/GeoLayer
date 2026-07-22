"use client";

import { LayoutPanel } from "@astryxdesign/core/Layout";
import { VStack } from "@astryxdesign/core/Stack";
import { Button } from "@astryxdesign/core/Button";
import { useEditorStore } from "../store";
import { EDITOR_TOOLS } from "../tools";

/**
 * Left tool rail as a fixed-width sidebar. Reads/writes the active tool from the
 * store. Enabled tools in M2: Select and Add marker (click the map to place);
 * the rest are shown but disabled until their milestone.
 */
export function EditorToolRail() {
  const activeTool = useEditorStore((s) => s.activeTool);
  const setActiveTool = useEditorStore((s) => s.setActiveTool);

  return (
    <LayoutPanel label="Tools" width={196} hasDivider padding={2}>
      <VStack gap={1}>
        {EDITOR_TOOLS.map((tool) => (
          <Button
            key={tool.id}
            label={tool.label}
            size="sm"
            variant={activeTool === tool.id ? "primary" : "ghost"}
            isDisabled={!tool.enabled}
            onClick={() => setActiveTool(tool.id)}
          />
        ))}
      </VStack>
    </LayoutPanel>
  );
}

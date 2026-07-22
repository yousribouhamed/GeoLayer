import { LayoutPanel } from "@astryxdesign/core/Layout";
import { VStack } from "@astryxdesign/core/Stack";
import { Button } from "@astryxdesign/core/Button";
import { EDITOR_TOOLS, type EditorToolId } from "../tools";

interface EditorToolRailProps {
  activeTool: EditorToolId;
  onToolChange: (tool: EditorToolId) => void;
}

/**
 * Left tool rail (spec: Select, Search, Route, Marker, Label, Region, Shape,
 * GeoJSON, Image) as a fixed-width sidebar panel. The active tool reads as
 * primary; tools past the MVP core are shown but disabled until their milestone.
 * M0 wires selection state only — tool behaviour lands with the editor store.
 */
export function EditorToolRail({ activeTool, onToolChange }: EditorToolRailProps) {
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
            onClick={() => onToolChange(tool.id)}
          />
        ))}
      </VStack>
    </LayoutPanel>
  );
}

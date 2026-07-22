import { Toolbar } from "@astryxdesign/core/Toolbar";
import { Button } from "@astryxdesign/core/Button";
import { Text } from "@astryxdesign/core/Text";
import {
  SegmentedControl,
  SegmentedControlItem,
} from "@astryxdesign/core/SegmentedControl";
import {
  CANVAS_FORMATS,
  type CanvasFormat,
  type PreviewQuality,
} from "../tools";

interface EditorTopBarProps {
  projectName: string;
  format: CanvasFormat;
  onFormatChange: (format: CanvasFormat) => void;
  quality: PreviewQuality;
  onQualityChange: (quality: PreviewQuality) => void;
}

/**
 * Top bar: project name, undo/redo, canvas format, preview quality, export.
 * M0 renders the controls; history + export become functional in M3/M6, so
 * those actions are honestly disabled for now.
 */
export function EditorTopBar({
  projectName,
  format,
  onFormatChange,
  quality,
  onQualityChange,
}: EditorTopBarProps) {
  return (
    <Toolbar
      label="Editor actions"
      variant="section"
      startContent={
        <>
          <Text weight="semibold">{projectName}</Text>
          <Button label="Undo" variant="ghost" size="sm" isDisabled />
          <Button label="Redo" variant="ghost" size="sm" isDisabled />
        </>
      }
      centerContent={
        <SegmentedControl
          label="Canvas format"
          value={format}
          onChange={(value) => onFormatChange(value as CanvasFormat)}
        >
          {CANVAS_FORMATS.map((f) => (
            <SegmentedControlItem key={f.id} value={f.id} label={f.label} />
          ))}
        </SegmentedControl>
      }
      endContent={
        <>
          <SegmentedControl
            label="Preview quality"
            value={quality}
            onChange={(value) => onQualityChange(value as PreviewQuality)}
          >
            <SegmentedControlItem value="draft" label="Draft" />
            <SegmentedControlItem value="high" label="High" />
          </SegmentedControl>
          <Button label="Export" variant="primary" isDisabled />
        </>
      }
    />
  );
}

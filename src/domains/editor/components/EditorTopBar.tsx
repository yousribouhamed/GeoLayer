"use client";

import { useRef, useState } from "react";
import { Toolbar } from "@astryxdesign/core/Toolbar";
import { Button } from "@astryxdesign/core/Button";
import { Text } from "@astryxdesign/core/Text";
import { Banner } from "@astryxdesign/core/Banner";
import {
  SegmentedControl,
  SegmentedControlItem,
} from "@astryxdesign/core/SegmentedControl";
import { downloadProjectJson, readProjectFile } from "@/domains/persistence";
import { useEditorStore } from "../store";
import { CANVAS_FORMATS, type CanvasFormat } from "../tools";

/**
 * Top bar: project name, undo/redo, canvas format, preview quality, JSON
 * import/export, and the (M6) video export. Reads the store directly.
 */
export function EditorTopBar() {
  const project = useEditorStore((s) => s.project);
  const canUndo = useEditorStore((s) => s.past.length > 0);
  const canRedo = useEditorStore((s) => s.future.length > 0);
  const undo = useEditorStore((s) => s.undo);
  const redo = useEditorStore((s) => s.redo);
  const setFormat = useEditorStore((s) => s.setFormat);
  const loadProject = useEditorStore((s) => s.loadProject);

  const fileRef = useRef<HTMLInputElement>(null);
  const [importError, setImportError] = useState<string | null>(null);

  const format: CanvasFormat =
    project.resolution.kind === "preset" && project.resolution.format !== "1:1"
      ? project.resolution.format
      : "16:9";

  async function onFileChosen(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      loadProject(await readProjectFile(file));
      setImportError(null);
    } catch (err) {
      setImportError(err instanceof Error ? err.message : "Could not import that file.");
    }
  }

  return (
    <>
      <Toolbar
        label="Editor actions"
        variant="section"
        startContent={
          <>
            <Text weight="semibold">{project.meta.name}</Text>
            <Button label="Undo" variant="ghost" size="sm" isDisabled={!canUndo} onClick={undo} />
            <Button label="Redo" variant="ghost" size="sm" isDisabled={!canRedo} onClick={redo} />
          </>
        }
        centerContent={
          <SegmentedControl
            label="Canvas format"
            value={format}
            onChange={(value) => setFormat(value as CanvasFormat)}
          >
            {CANVAS_FORMATS.map((f) => (
              <SegmentedControlItem key={f.id} value={f.id} label={f.label} />
            ))}
          </SegmentedControl>
        }
        endContent={
          <>
            <Button
              label="Import JSON"
              variant="ghost"
              size="sm"
              onClick={() => fileRef.current?.click()}
            />
            <Button
              label="Export JSON"
              variant="secondary"
              size="sm"
              onClick={() => downloadProjectJson(project)}
            />
            <Button label="Export video" variant="primary" isDisabled />
          </>
        }
      />
      <input
        ref={fileRef}
        type="file"
        accept="application/json,.json"
        onChange={onFileChosen}
        style={{ display: "none" }}
      />
      {importError && (
        <Banner
          status="error"
          container="section"
          title="Import failed"
          description={importError}
          isDismissable
          onDismiss={() => setImportError(null)}
        />
      )}
    </>
  );
}

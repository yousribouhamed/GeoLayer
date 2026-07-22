"use client";

import { useState } from "react";
import { Layout } from "@astryxdesign/core/Layout";
import { EditorTopBar } from "./components/EditorTopBar";
import { EditorToolRail } from "./components/EditorToolRail";
import { EditorCanvasPlaceholder } from "./components/EditorCanvasPlaceholder";
import { EditorInspector } from "./components/EditorInspector";
import { EditorTimeline } from "./components/EditorTimeline";
import type { CanvasFormat, EditorToolId, PreviewQuality } from "./tools";

/**
 * The editor frame: top bar / left tool rail / center canvas / right inspector /
 * bottom timeline, composed from small components via Astryx `Layout`.
 *
 * M0 holds only the minimal UI state needed to make the chrome interactive
 * (active tool, canvas format, preview quality). The Zustand editor store,
 * project schema, and deterministic map rendering arrive in M1–M2. Intentionally
 * NOT a god-component: each region is its own presentational unit.
 */
export function EditorShell() {
  const [activeTool, setActiveTool] = useState<EditorToolId>("select");
  const [format, setFormat] = useState<CanvasFormat>("9:16");
  const [quality, setQuality] = useState<PreviewQuality>("draft");

  return (
    <Layout
      height="fill"
      header={
        <EditorTopBar
          projectName="Untitled journey"
          format={format}
          onFormatChange={setFormat}
          quality={quality}
          onQualityChange={setQuality}
        />
      }
      start={<EditorToolRail activeTool={activeTool} onToolChange={setActiveTool} />}
      end={<EditorInspector />}
      footer={<EditorTimeline />}
    >
      <EditorCanvasPlaceholder format={format} />
    </Layout>
  );
}

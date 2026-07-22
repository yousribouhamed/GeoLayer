"use client";

import dynamic from "next/dynamic";
import { Spinner } from "@astryxdesign/core/Spinner";

// MapLibre + deck.gl are WebGL/DOM only — never server-rendered.
const MapCanvas = dynamic(
  () => import("@/domains/map-renderer").then((m) => m.MapCanvas),
  {
    ssr: false,
    loading: () => (
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "var(--color-background-body)",
        }}
      >
        <Spinner />
      </div>
    ),
  },
);

export function EditorCanvas() {
  // Positioned, full-size parent so the absolutely-positioned map fills the
  // Layout content region regardless of the design system's content styling.
  return (
    <div style={{ position: "relative", width: "100%", height: "100%", minHeight: 0 }}>
      <MapCanvas />
    </div>
  );
}

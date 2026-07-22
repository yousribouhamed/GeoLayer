"use client";

import { useEffect, useRef, useState } from "react";
import maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { Spinner } from "@astryxdesign/core/Spinner";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import { Text } from "@astryxdesign/core/Text";
import { evaluateProject } from "@/domains/animation";
import { useEditorStore } from "@/domains/editor/store";
import { resolveStyleUrl } from "./mapStyles";
import { ensureLayers, applyLayers, applyCamera } from "./applyRenderState";
import { setMapInstance } from "./mapInstance";

type Status = "loading" | "ready" | "error";

/** Fit a box of the given aspect ratio inside a measured container. */
function useFitBox(ref: React.RefObject<HTMLDivElement | null>, aspect: number) {
  const [size, setSize] = useState({ w: 0, h: 0 });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => {
      const cw = el.clientWidth;
      const ch = el.clientHeight;
      if (cw === 0 || ch === 0) return;
      const widthLed = { w: cw, h: cw / aspect };
      const fit = widthLed.h <= ch ? widthLed : { w: ch * aspect, h: ch };
      setSize({ w: Math.floor(fit.w), h: Math.floor(fit.h) });
    };
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    measure();
    return () => ro.disconnect();
  }, [ref, aspect]);
  return size;
}

export function MapCanvas() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const lastFrameRef = useRef<number>(-1);
  const [status, setStatus] = useState<Status>("loading");
  const [errorMsg, setErrorMsg] = useState<string>("");

  const project = useEditorStore((s) => s.project);
  const currentFrame = useEditorStore((s) => s.currentFrame);
  const activeTool = useEditorStore((s) => s.activeTool);
  const addMarkerAt = useEditorStore((s) => s.addMarkerAt);

  // Keep the latest tool/action reachable from the once-registered map handler.
  const toolRef = useRef(activeTool);
  toolRef.current = activeTool;
  const addMarkerRef = useRef(addMarkerAt);
  addMarkerRef.current = addMarkerAt;

  const aspect = project.resolution.width / project.resolution.height;
  const box = useFitBox(wrapRef, aspect);

  // Create the map once.
  useEffect(() => {
    const container = mapContainerRef.current;
    if (!container || mapRef.current) return;

    let style: string;
    try {
      style = resolveStyleUrl(project.mapStyle);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to resolve map style");
      setStatus("error");
      return;
    }

    const initial = evaluateProject(project, currentFrame).camera;
    const map = new maplibregl.Map({
      container,
      style,
      center: initial.center,
      zoom: initial.zoom,
      bearing: initial.bearing,
      pitch: initial.pitch,
      attributionControl: { compact: true },
    });
    mapRef.current = map;
    setMapInstance(map);

    const onLoad = () => {
      ensureLayers(map);
      const state = evaluateProject(useEditorStore.getState().project, useEditorStore.getState().currentFrame);
      applyLayers(map, state);
      applyCamera(map, state.camera);
      lastFrameRef.current = useEditorStore.getState().currentFrame;
      setStatus("ready");
    };
    const onStyleData = () => {
      // Re-add custom layers if the style reloaded.
      if (map.isStyleLoaded()) ensureLayers(map);
    };
    const onError = (e: { error?: Error }) => {
      setErrorMsg(e.error?.message ?? "Map failed to load");
      setStatus("error");
    };
    const onClick = (e: maplibregl.MapMouseEvent) => {
      if (toolRef.current === "marker") {
        addMarkerRef.current(e.lngLat.lng, e.lngLat.lat);
      }
    };

    map.on("load", onLoad);
    map.on("styledata", onStyleData);
    map.on("error", onError);
    map.on("click", onClick);

    return () => {
      map.off("load", onLoad);
      map.off("styledata", onStyleData);
      map.off("error", onError);
      map.off("click", onClick);
      setMapInstance(null);
      mapRef.current = null;
      map.remove();
    };
    // Intentionally run once; project/frame updates are handled by effects below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Resize the map when the framed box changes size.
  useEffect(() => {
    if (status === "ready") mapRef.current?.resize();
  }, [box.w, box.h, status]);

  // Apply layers on any change; move the camera only when the frame changed.
  useEffect(() => {
    const map = mapRef.current;
    if (!map || status !== "ready") return;
    const state = evaluateProject(project, currentFrame);
    applyLayers(map, state);
    if (lastFrameRef.current !== currentFrame) {
      applyCamera(map, state.camera);
      lastFrameRef.current = currentFrame;
    }
  }, [project, currentFrame, status]);

  const cursor = activeTool === "marker" ? "crosshair" : "grab";

  return (
    <div
      ref={wrapRef}
      style={{
        position: "absolute",
        inset: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "16px",
        background: "var(--color-background-body)",
      }}
    >
      <div
        style={{
          position: "relative",
          width: box.w || "100%",
          height: box.h || "100%",
          borderRadius: "var(--radius-container, 10px)",
          overflow: "hidden",
          boxShadow: "0 8px 40px rgba(0,0,0,0.45)",
        }}
      >
        <div ref={mapContainerRef} style={{ position: "absolute", inset: 0, cursor }} />

        {/* Safe-area overlay (title/action-safe guides for social formats). */}
        {status === "ready" && (
          <div
            aria-hidden
            style={{
              position: "absolute",
              inset: "8%",
              border: "1px dashed rgba(255,255,255,0.25)",
              borderRadius: "6px",
              pointerEvents: "none",
            }}
          />
        )}

        {status === "loading" && (
          <div
            style={{
              position: "absolute",
              inset: 0,
              display: "flex",
              flexDirection: "column",
              gap: "12px",
              alignItems: "center",
              justifyContent: "center",
              background: "var(--color-background-body)",
            }}
          >
            <Spinner />
            <Text type="supporting">Loading map…</Text>
          </div>
        )}

        {status === "error" && (
          <div
            style={{
              position: "absolute",
              inset: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "24px",
              background: "var(--color-background-body)",
            }}
          >
            <EmptyState
              isCompact
              title="Map failed to load"
              description={errorMsg || "Check your MapTiler key in .env.local."}
            />
          </div>
        )}
      </div>
    </div>
  );
}

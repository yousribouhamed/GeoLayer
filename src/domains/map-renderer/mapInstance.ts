/**
 * Domain: map-renderer — a module-scoped handle to the live MapLibre map.
 *
 * The editor is single-canvas, so a singleton is sufficient. It lets the "Add
 * camera keyframe" action read the map's current camera without threading the map
 * object through React state (which must never hold non-serializable instances).
 */
import type { Map as MapLibreMap } from "maplibre-gl";
import type { EvaluatedCamera } from "@/domains/animation";

let current: MapLibreMap | null = null;

export function setMapInstance(map: MapLibreMap | null): void {
  current = map;
}

export function getMapInstance(): MapLibreMap | null {
  return current;
}

/** Read the map's current camera as an EvaluatedCamera, or null if no map. */
export function captureCamera(): EvaluatedCamera | null {
  if (!current) return null;
  const c = current.getCenter();
  return {
    center: [c.lng, c.lat],
    zoom: current.getZoom(),
    bearing: current.getBearing(),
    pitch: current.getPitch(),
  };
}

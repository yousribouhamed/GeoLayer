/**
 * Domain: map-renderer — apply a RenderState to a MapLibre map.
 *
 * This is the SHARED draw path: the browser preview and (later) the Remotion
 * render both call these functions with a RenderState produced by the pure
 * `evaluateProject`. Camera uses `jumpTo` (frame-deterministic), never the
 * time-based `easeTo`/`flyTo`. See docs/architecture.md §3, §5.
 */
import type { Map as MapLibreMap, GeoJSONSource } from "maplibre-gl";
import type { EvaluatedCamera, EvaluatedLayer, RenderState } from "@/domains/animation";
import { greatCircleReveal } from "@/domains/animation";

const SRC_MARKERS = "geolayers-markers";
const SRC_ROUTE = "geolayers-route";
const SRC_LABELS = "geolayers-labels";
const LAYER_MARKERS = "geolayers-markers-layer";
const LAYER_ROUTE = "geolayers-route-layer";
const LAYER_LABELS = "geolayers-labels-layer";

type FC = GeoJSON.FeatureCollection;

const EMPTY_FC: FC = { type: "FeatureCollection", features: [] };

/**
 * Ensure our sources + layers exist. MapLibre wipes custom layers whenever the
 * style reloads, so this is idempotent and re-run on `styledata`.
 */
export function ensureLayers(map: MapLibreMap): void {
  if (!map.getSource(SRC_MARKERS)) {
    map.addSource(SRC_MARKERS, { type: "geojson", data: EMPTY_FC });
  }
  if (!map.getSource(SRC_ROUTE)) {
    map.addSource(SRC_ROUTE, { type: "geojson", data: EMPTY_FC });
  }
  if (!map.getSource(SRC_LABELS)) {
    map.addSource(SRC_LABELS, { type: "geojson", data: EMPTY_FC });
  }

  if (!map.getLayer(LAYER_ROUTE)) {
    map.addLayer({
      id: LAYER_ROUTE,
      type: "line",
      source: SRC_ROUTE,
      layout: { "line-cap": "round", "line-join": "round" },
      paint: {
        "line-color": ["get", "color"],
        "line-width": ["get", "width"],
        "line-opacity": ["get", "opacity"],
      },
    });
  }
  if (!map.getLayer(LAYER_MARKERS)) {
    map.addLayer({
      id: LAYER_MARKERS,
      type: "circle",
      source: SRC_MARKERS,
      paint: {
        "circle-radius": ["get", "size"],
        "circle-color": ["get", "color"],
        "circle-opacity": ["get", "opacity"],
        "circle-stroke-width": 2,
        "circle-stroke-color": "#ffffff",
        "circle-stroke-opacity": ["get", "opacity"],
      },
    });
  }
  if (!map.getLayer(LAYER_LABELS)) {
    map.addLayer({
      id: LAYER_LABELS,
      type: "symbol",
      source: SRC_LABELS,
      layout: {
        "text-field": ["get", "text"],
        "text-font": ["Open Sans Bold"],
        "text-size": 16,
        "text-anchor": "top",
        "text-offset": [0, 0.8],
        "text-allow-overlap": true,
      },
      paint: {
        "text-color": ["get", "color"],
        "text-halo-color": "#0B0F14",
        "text-halo-width": 1.5,
        "text-opacity": ["get", "opacity"],
      },
    });
  }
}

function markerFeatures(layers: EvaluatedLayer[]): FC {
  const features: GeoJSON.Feature[] = [];
  for (const el of layers) {
    if (el.layer.type !== "marker" || !el.visible) continue;
    features.push({
      type: "Feature",
      geometry: { type: "Point", coordinates: el.layer.position },
      properties: {
        color: el.color ?? el.layer.color,
        size: el.layer.size * el.scale,
        opacity: el.opacity,
      },
    });
  }
  return { type: "FeatureCollection", features };
}

function labelFeatures(layers: EvaluatedLayer[]): FC {
  const features: GeoJSON.Feature[] = [];
  for (const el of layers) {
    if (el.layer.type !== "label" || !el.visible) continue;
    features.push({
      type: "Feature",
      geometry: { type: "Point", coordinates: el.layer.position },
      properties: {
        text: el.layer.text,
        color: el.color ?? "#FFFFFF",
        opacity: el.opacity,
      },
    });
  }
  return { type: "FeatureCollection", features };
}

function routeFeatures(layers: EvaluatedLayer[]): FC {
  const features: GeoJSON.Feature[] = [];
  for (const el of layers) {
    if (el.layer.type !== "route" || !el.visible) continue;
    const progress = el.progress ?? 1;
    const points = greatCircleReveal(el.layer.from, el.layer.to, progress);
    if (points.length < 2) continue;
    features.push({
      type: "Feature",
      geometry: { type: "LineString", coordinates: points },
      properties: {
        color: el.color ?? el.layer.color,
        width: el.layer.width,
        opacity: el.opacity,
      },
    });
  }
  return { type: "FeatureCollection", features };
}

/** Update all layer sources from the evaluated layers (does not move the camera). */
export function applyLayers(map: MapLibreMap, state: RenderState): void {
  const markers = map.getSource(SRC_MARKERS) as GeoJSONSource | undefined;
  const route = map.getSource(SRC_ROUTE) as GeoJSONSource | undefined;
  const labels = map.getSource(SRC_LABELS) as GeoJSONSource | undefined;
  // Sources may briefly be absent during a style reload.
  markers?.setData(markerFeatures(state.layers));
  route?.setData(routeFeatures(state.layers));
  labels?.setData(labelFeatures(state.layers));
}

/** Move the camera deterministically. Uses jumpTo — never the time-based flyTo. */
export function applyCamera(map: MapLibreMap, camera: EvaluatedCamera): void {
  map.jumpTo({
    center: camera.center,
    zoom: camera.zoom,
    bearing: camera.bearing,
    pitch: camera.pitch,
  });
}

/** Apply the full render state (layers + camera). */
export function applyRenderState(map: MapLibreMap, state: RenderState): void {
  applyLayers(map, state);
  applyCamera(map, state.camera);
}

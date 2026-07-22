/**
 * Domain: map-renderer — public entry.
 *
 * Binds the pure RenderState to MapLibre. NOT isomorphic (touches WebGL/DOM), so
 * it is the browser+Remotion draw path, kept separate from the pure `animation`
 * and `schema` domains.
 */
export { MapCanvas } from "./MapCanvas";
export { MAP_STYLES, resolveStyleUrl, hasMapKey, type MapStyleOption } from "./mapStyles";
export { captureCamera, getMapInstance, setMapInstance } from "./mapInstance";
export { applyRenderState, applyLayers, applyCamera, ensureLayers } from "./applyRenderState";

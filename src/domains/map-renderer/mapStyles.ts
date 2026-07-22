/**
 * Domain: map-renderer — basemap style catalog + URL resolution.
 *
 * Project documents store a `maptiler://<style>` reference rather than a full URL
 * so exported JSON never contains the API key. The key is read from the
 * NEXT_PUBLIC_MAPTILER_KEY env var at runtime (client-side; restrict it by domain
 * in the MapTiler dashboard). Non-maptiler URLs pass through unchanged, keeping
 * the basemap provider swappable.
 */
import type { MapStyleRef } from "@/domains/schema";

export interface MapStyleOption {
  id: string;
  label: string;
  theme: "light" | "dark";
  /** Stored in the project as `maptiler://<ref>`. */
  ref: string;
}

export const MAP_STYLES: readonly MapStyleOption[] = [
  { id: "dark", label: "Dark", theme: "dark", ref: "maptiler://dataviz-dark" },
  { id: "light", label: "Light", theme: "light", ref: "maptiler://dataviz-light" },
  { id: "streets", label: "Streets", theme: "dark", ref: "maptiler://streets-v2-dark" },
];

const MAPTILER_SCHEME = "maptiler://";

/** Resolve a stored style reference to a concrete style URL MapLibre can load. */
export function resolveStyleUrl(style: MapStyleRef): string {
  if (style.url.startsWith(MAPTILER_SCHEME)) {
    const styleName = style.url.slice(MAPTILER_SCHEME.length);
    const key = process.env.NEXT_PUBLIC_MAPTILER_KEY;
    if (!key) {
      throw new Error(
        "NEXT_PUBLIC_MAPTILER_KEY is not set. Copy .env.example to .env.local and add your MapTiler key.",
      );
    }
    return `https://api.maptiler.com/maps/${styleName}/style.json?key=${key}`;
  }
  // Any other URL (self-hosted, free provider) is used as-is.
  return style.url;
}

/** Whether a usable MapTiler key is configured (for pre-flight error states). */
export function hasMapKey(): boolean {
  return Boolean(process.env.NEXT_PUBLIC_MAPTILER_KEY);
}

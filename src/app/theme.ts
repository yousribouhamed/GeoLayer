import { defineTheme } from "@astryxdesign/core/theme";

/**
 * GeoLayers theme — an original, dark-first palette tuned for a creative video
 * workspace (deep charcoal surfaces, a teal "route/water" accent). Values are
 * `[light, dark]` tuples; the editor runs in dark mode.
 *
 * M0 uses a runtime theme for speed of iteration. TODO(M-later): switch to a
 * built theme via `npx astryx theme build` for first-paint/SSR performance
 * (see `astryx component Theme` best practices).
 */
export const geoTheme = defineTheme({
  name: "geolayers",
  tokens: {
    "--color-accent": ["#0E7C86", "#34D8C8"],
    "--color-background-body": ["#F5F7FA", "#0B0F14"],
    "--color-background-surface": ["#FFFFFF", "#141A21"],
    "--color-text-primary": ["#0A1317", "#EAF0F2"],
    "--color-text-secondary": ["#4A5A63", "#93A4AE"],
    "--radius-container": "10px",
  },
});

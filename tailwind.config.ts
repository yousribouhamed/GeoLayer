import type { Config } from "tailwindcss";

/**
 * Tailwind is intentionally scoped to *utility scaffolding* for the two bespoke
 * rendering surfaces (map viewport, timeline lane) — see docs/architecture.md
 * §"Design-system boundary". Astryx owns all editor chrome.
 *
 * Preflight is DISABLED so Tailwind's reset does not clobber Astryx's reset.css.
 * Prefer Astryx tokens (CSS custom properties) over hardcoded Tailwind values.
 */
const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  corePlugins: {
    preflight: false,
  },
  theme: {
    extend: {},
  },
  plugins: [],
};

export default config;

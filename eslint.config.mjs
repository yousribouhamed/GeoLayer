import { dirname } from "path";
import { fileURLToPath } from "url";
import { FlatCompat } from "@eslint/eslintrc";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const compat = new FlatCompat({ baseDirectory: __dirname });

const eslintConfig = [
  ...compat.extends("next/core-web-vitals", "next/typescript"),
  {
    // Guard the two isomorphic, pure domains: they must NOT import React, the DOM,
    // MapLibre, deck.gl, or Node builtins. They run identically in browser + Remotion.
    // See docs/architecture.md §8 "Boundary enforcement".
    files: ["src/domains/schema/**/*.ts", "src/domains/animation/**/*.ts"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          paths: [
            { name: "react", message: "Pure domain: no React imports." },
            { name: "react-dom", message: "Pure domain: no React DOM imports." },
            { name: "maplibre-gl", message: "Pure domain: no MapLibre imports." },
            { name: "@deck.gl/core", message: "Pure domain: no deck.gl imports." },
          ],
          patterns: [
            { group: ["react", "react-dom", "next/*", "@astryxdesign/*"], message: "Pure domain: no UI/framework imports." },
            { group: ["node:*", "fs", "path", "crypto"], message: "Pure domain: no Node builtins (must be isomorphic)." },
            { group: ["maplibre-gl", "@deck.gl/*", "@luma.gl/*"], message: "Pure domain: no rendering-library imports." },
          ],
        },
      ],
    },
  },
  {
    ignores: [".next/**", "node_modules/**"],
  },
];

export default eslintConfig;

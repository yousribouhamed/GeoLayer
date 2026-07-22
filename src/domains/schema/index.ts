/**
 * Domain: schema (PURE / isomorphic)
 *
 * Source of truth for the project model. Zod schemas, discriminated layer union,
 * versioning, and migrations live here. MUST NOT import React, the DOM, MapLibre,
 * deck.gl, or Node builtins — this code runs identically in the browser preview
 * and inside the Remotion render. See docs/architecture.md §8.
 *
 * M0 placeholder — schema types + Zod definitions land in M1.
 */

/** The schema version this build of the app understands. */
export const CURRENT_SCHEMA_VERSION = 1 as const;

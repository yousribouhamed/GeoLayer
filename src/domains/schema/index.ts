/**
 * Domain: schema (PURE / isomorphic) — public entry.
 *
 * Source of truth for the project model: Zod schemas, the discriminated layer
 * union, versioning, and the migration chain. MUST NOT import React, the DOM,
 * MapLibre, deck.gl, or Node builtins — runs identically in the browser preview
 * and inside the Remotion render. See docs/architecture.md §8.
 */
export { CURRENT_SCHEMA_VERSION, type SchemaVersion } from "./version";
export * from "./primitives";
export * from "./layers";
export * from "./project";
export * from "./factory";
export { migrations, migrateToLatest, type Migration } from "./migrations";

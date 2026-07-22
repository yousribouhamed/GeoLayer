/**
 * Domain: schema (PURE) — the schema version this build understands.
 *
 * Kept in its own module so both the schema definitions and the migration chain
 * can import it without a circular dependency through the barrel.
 */
export const CURRENT_SCHEMA_VERSION = 1 as const;
export type SchemaVersion = typeof CURRENT_SCHEMA_VERSION;

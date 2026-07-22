/**
 * Domain: schema (PURE) — forward-only migration chain.
 *
 * Every persisted or imported document is passed through ordered migrations
 * (vN → vN+1) before use, then finally validated by the current Zod schema.
 * Migrations are pure and never mutate their input. See docs/project-schema.md §1.
 */
import { CURRENT_SCHEMA_VERSION } from "./version";
import { parseProject, type Project } from "./project";

/** Migrates a document from version N to N+1. Pure: returns a new object. */
export type Migration = (doc: Record<string, unknown>) => Record<string, unknown>;

/**
 * Migrations keyed by SOURCE version. `migrations[n]` upgrades v(n) → v(n+1).
 *
 * There is exactly one shipped version (v1), so no upgrade steps exist yet. The
 * first real entry will look like:
 *
 *   migrations[1] = (doc) => ({ ...structuredClone(doc), schemaVersion: 2, ... });
 */
export const migrations: Readonly<Record<number, Migration>> = {};

/** Reads a numeric schemaVersion from an untrusted document, defaulting to 1. */
function readVersion(doc: Record<string, unknown>): number {
  const v = doc["schemaVersion"];
  return typeof v === "number" && Number.isInteger(v) ? v : 1;
}

/**
 * Upgrade an untrusted document to the latest version and validate it.
 * Throws if the document is newer than this build supports, if a required
 * migration step is missing, or if the final document fails validation.
 */
export function migrateToLatest(input: unknown): Project {
  if (typeof input !== "object" || input === null) {
    throw new Error("migrateToLatest: document must be an object");
  }
  let doc = input as Record<string, unknown>;
  let version = readVersion(doc);

  if (version > CURRENT_SCHEMA_VERSION) {
    throw new Error(
      `Project schemaVersion ${version} is newer than supported version ${CURRENT_SCHEMA_VERSION}. Please update the app.`,
    );
  }

  while (version < CURRENT_SCHEMA_VERSION) {
    const step = migrations[version];
    if (!step) {
      throw new Error(`Missing migration from schema version ${version}`);
    }
    doc = step(doc);
    const next = readVersion(doc);
    if (next <= version) {
      throw new Error(
        `Migration from version ${version} did not advance schemaVersion (got ${next})`,
      );
    }
    version = next;
  }

  // Stamp the current version so a document that arrived without one (or with a
  // stale field the migrations didn't touch) satisfies the schema's version literal.
  return parseProject({ ...doc, schemaVersion: CURRENT_SCHEMA_VERSION });
}

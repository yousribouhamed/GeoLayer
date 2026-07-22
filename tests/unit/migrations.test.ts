import { describe, it, expect } from "vitest";
import { migrateToLatest, CURRENT_SCHEMA_VERSION } from "@/domains/schema";
import { goldenProjectRaw } from "../fixtures/golden-project";

describe("migrateToLatest", () => {
  it("passes a current-version document through and validates it", () => {
    const project = migrateToLatest(structuredClone(goldenProjectRaw));
    expect(project.schemaVersion).toBe(CURRENT_SCHEMA_VERSION);
    expect(project.id).toBe("prj_golden");
  });

  it("is idempotent on an already-current document", () => {
    const once = migrateToLatest(structuredClone(goldenProjectRaw));
    const twice = migrateToLatest(structuredClone(goldenProjectRaw));
    expect(once).toEqual(twice);
  });

  it("defaults a missing schemaVersion to 1 and still validates", () => {
    const doc = structuredClone(goldenProjectRaw) as Record<string, unknown>;
    delete doc.schemaVersion;
    expect(() => migrateToLatest(doc)).not.toThrow();
  });

  it("refuses a document newer than the app supports", () => {
    const doc = structuredClone(goldenProjectRaw) as Record<string, unknown>;
    doc.schemaVersion = CURRENT_SCHEMA_VERSION + 1;
    expect(() => migrateToLatest(doc)).toThrow(/newer than supported/i);
  });

  it("reports a missing migration step for an older, unbridged version", () => {
    // Simulate a v0 document while the chain has no v0 → v1 step yet.
    const doc = structuredClone(goldenProjectRaw) as Record<string, unknown>;
    doc.schemaVersion = 0;
    expect(() => migrateToLatest(doc)).toThrow(/Missing migration from schema version 0/);
  });

  it("rejects non-object input", () => {
    expect(() => migrateToLatest(null)).toThrow();
    expect(() => migrateToLatest(42)).toThrow();
  });
});

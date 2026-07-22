/**
 * Domain: persistence — JSON import/export.
 *
 * Exports run through the schema, imports through the migration chain, so a
 * roundtrip (export → import) always reproduces a valid, current-version project.
 * Exported JSON contains only the `maptiler://` style reference, never the API key.
 */
"use client";

import { migrateToLatest, type Project } from "@/domains/schema";

export function serializeProject(project: Project): string {
  return JSON.stringify(project, null, 2);
}

/** Parse + migrate + validate untrusted JSON text into a Project. Throws on bad input. */
export function deserializeProject(text: string): Project {
  return migrateToLatest(JSON.parse(text) as unknown);
}

function safeFileName(name: string): string {
  const slug = name.replace(/[^a-z0-9-_]+/gi, "-").replace(/^-+|-+$/g, "").toLowerCase();
  return `${slug || "project"}.geolayers.json`;
}

/** Trigger a browser download of the project as JSON. */
export function downloadProjectJson(project: Project): void {
  const blob = new Blob([serializeProject(project)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = safeFileName(project.meta.name);
  anchor.click();
  URL.revokeObjectURL(url);
}

/** Read a user-selected file into a validated Project. */
export async function readProjectFile(file: File): Promise<Project> {
  return deserializeProject(await file.text());
}

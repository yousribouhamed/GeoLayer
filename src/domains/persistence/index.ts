/**
 * Domain: persistence — public entry (client-side JSON + autosave for the MVP;
 * server/Prisma persistence arrives in M6).
 */
export { serializeProject, deserializeProject, downloadProjectJson, readProjectFile } from "./json";
export { useAutosave, saveAutosave, loadAutosave, clearAutosave } from "./autosave";

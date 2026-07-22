import { EditorShell } from "@/domains/editor/EditorShell";

/**
 * Editor route. M0 mounts the shell chrome at a static path; the project-scoped
 * route (`/editor/[projectId]`) and persistence land in M6.
 */
export default function EditorPage() {
  return <EditorShell />;
}

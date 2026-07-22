import { Center } from "@astryxdesign/core/Center";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import { Link } from "@astryxdesign/core/Link";

/**
 * M0 landing placeholder. A real marketing/dashboard surface comes later; for
 * now it routes into the editor shell so the foundation is demonstrable.
 */
export default function HomePage() {
  return (
    <Center>
      <EmptyState
        title="GeoLayers"
        description="A frame-accurate map animation editor for travel and documentary creators."
        actions={<Link href="/editor">Open the editor →</Link>}
      />
    </Center>
  );
}

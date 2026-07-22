import { Toolbar } from "@astryxdesign/core/Toolbar";
import { Button } from "@astryxdesign/core/Button";
import { Text } from "@astryxdesign/core/Text";

/**
 * Bottom timeline. In M3 this becomes the frame-accurate track lane (a
 * sanctioned raw-surface exception) with playhead, keyframes, and layer tracks.
 * M0 shows the transport chrome with an honest "arrives in M3" note.
 */
export function EditorTimeline() {
  return (
    <Toolbar
      label="Timeline"
      variant="section"
      startContent={
        <>
          <Button label="Play" variant="ghost" size="sm" isDisabled />
          <Text type="code" hasTabularNumbers>
            Frame 0 / 300 · 00:00 / 00:10
          </Text>
        </>
      }
      endContent={
        <Text type="supporting">Timeline editing arrives in M3</Text>
      }
    />
  );
}

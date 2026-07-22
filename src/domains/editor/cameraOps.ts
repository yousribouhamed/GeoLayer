/**
 * Domain: editor — pure camera-keyframe upserts.
 *
 * Capturing the live map camera into a camera track: insert a keyframe at the
 * frame, or replace the one already there. Kept pure so it is easily unit-tested.
 */
import {
  createId,
  type CameraTrack,
  type Coordinate,
  type CoordinateTrack,
  type Easing,
  type NumberTrack,
} from "@/domains/schema";
import type { EvaluatedCamera } from "@/domains/animation";

const DEFAULT_EASING: Easing = { type: "easeInOut" };

function upsertNumber(track: NumberTrack | undefined, frame: number, value: number): NumberTrack {
  const keyframes = track ? [...track.keyframes] : [];
  const at = keyframes.findIndex((k) => k.frame === frame);
  if (at >= 0) {
    const prev = keyframes[at];
    keyframes[at] = { id: prev ? prev.id : createId("kf"), frame, value, easing: DEFAULT_EASING };
  } else {
    keyframes.push({ id: createId("kf"), frame, value, easing: DEFAULT_EASING });
    keyframes.sort((a, b) => a.frame - b.frame);
  }
  return { property: track?.property ?? "value", keyframes };
}

function upsertCoordinate(
  track: CoordinateTrack | undefined,
  frame: number,
  value: Coordinate,
): CoordinateTrack {
  const keyframes = track ? [...track.keyframes] : [];
  const at = keyframes.findIndex((k) => k.frame === frame);
  if (at >= 0) {
    const prev = keyframes[at];
    keyframes[at] = { id: prev ? prev.id : createId("kf"), frame, value, easing: DEFAULT_EASING };
  } else {
    keyframes.push({ id: createId("kf"), frame, value, easing: DEFAULT_EASING });
    keyframes.sort((a, b) => a.frame - b.frame);
  }
  return { property: track?.property ?? "center", keyframes };
}

/** Return a new CameraTrack with all four channels keyed at `frame` from `camera`. */
export function upsertCameraKeyframe(
  track: CameraTrack,
  frame: number,
  camera: EvaluatedCamera,
): CameraTrack {
  return {
    id: track.id,
    center: upsertCoordinate(track.center, frame, camera.center),
    zoom: upsertNumber(track.zoom, frame, camera.zoom),
    bearing: upsertNumber(track.bearing, frame, camera.bearing),
    pitch: upsertNumber(track.pitch, frame, camera.pitch),
  };
}

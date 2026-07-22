/**
 * Domain: animation (PURE) — great-circle route geometry.
 *
 * Routes are sampled along the great circle (the real shortest path on a sphere)
 * via spherical linear interpolation on unit vectors. Sampled longitudes are
 * "unwrapped" to stay continuous across the antimeridian so a drawn line never
 * jumps the full width of the map. See docs/architecture.md risk R5.
 */
import type { Coordinate } from "@/domains/schema";

const DEG = Math.PI / 180;
const RAD = 180 / Math.PI;

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

function toVec3([lng, lat]: Coordinate): Vec3 {
  const latR = lat * DEG;
  const lngR = lng * DEG;
  const cosLat = Math.cos(latR);
  return { x: cosLat * Math.cos(lngR), y: cosLat * Math.sin(lngR), z: Math.sin(latR) };
}

function toCoordinate(v: Vec3): Coordinate {
  const lat = Math.asin(Math.max(-1, Math.min(1, v.z))) * RAD;
  const lng = Math.atan2(v.y, v.x) * RAD;
  return [lng, lat];
}

/**
 * The coordinate at fraction `f` ∈ [0,1] along the great circle from → to.
 * Longitude is returned in [-180, 180]. Endpoints are exact.
 */
export function greatCirclePoint(from: Coordinate, to: Coordinate, f: number): Coordinate {
  if (f <= 0) return [from[0], from[1]];
  if (f >= 1) return [to[0], to[1]];

  const v0 = toVec3(from);
  const v1 = toVec3(to);
  const dot = Math.max(-1, Math.min(1, v0.x * v1.x + v0.y * v1.y + v0.z * v1.z));
  const omega = Math.acos(dot);

  // Antipodal or coincident points: fall back to linear on the vectors.
  if (omega < 1e-9 || Math.abs(Math.PI - omega) < 1e-9) {
    return toCoordinate({
      x: v0.x + (v1.x - v0.x) * f,
      y: v0.y + (v1.y - v0.y) * f,
      z: v0.z + (v1.z - v0.z) * f,
    });
  }

  const sinOmega = Math.sin(omega);
  const a = Math.sin((1 - f) * omega) / sinOmega;
  const b = Math.sin(f * omega) / sinOmega;
  return toCoordinate({
    x: a * v0.x + b * v1.x,
    y: a * v0.y + b * v1.y,
    z: a * v0.z + b * v1.z,
  });
}

/**
 * Sample `steps + 1` points along the great circle (inclusive of both ends),
 * with longitudes unwrapped to remain continuous across the antimeridian.
 */
export function greatCirclePoints(
  from: Coordinate,
  to: Coordinate,
  steps = 64,
): Coordinate[] {
  const n = Math.max(1, Math.floor(steps));
  const points: Coordinate[] = [];
  let prevLng: number | null = null;

  for (let i = 0; i <= n; i++) {
    const [lng, lat] = greatCirclePoint(from, to, i / n);
    let continuousLng = lng;
    if (prevLng !== null) {
      // Shift by whole turns to minimize the jump from the previous point.
      while (continuousLng - prevLng > 180) continuousLng -= 360;
      while (continuousLng - prevLng < -180) continuousLng += 360;
    }
    prevLng = continuousLng;
    points.push([continuousLng, lat]);
  }
  return points;
}

/**
 * The revealed portion of a route at progress `p` ∈ [0,1]: the leading points
 * plus an exact head point at `p`. Used to animate a route drawing in.
 */
export function greatCircleReveal(
  from: Coordinate,
  to: Coordinate,
  progress: number,
  steps = 64,
): Coordinate[] {
  const p = progress < 0 ? 0 : progress > 1 ? 1 : progress;
  if (p <= 0) return [[from[0], from[1]]];
  const full = greatCirclePoints(from, to, steps);
  const revealed: Coordinate[] = [];
  const headParam = p;
  for (let i = 0; i < full.length; i++) {
    const point = full[i];
    if (point === undefined) continue;
    if (i / (full.length - 1) <= headParam) revealed.push(point);
    else break;
  }
  // Append the exact head so the tip lands precisely at progress p.
  const head = greatCirclePoint(from, to, headParam);
  const last = revealed[revealed.length - 1];
  if (!last || last[0] !== head[0] || last[1] !== head[1]) {
    // Keep the head longitude continuous with the revealed tail.
    let headLng = head[0];
    if (last) {
      while (headLng - last[0] > 180) headLng -= 360;
      while (headLng - last[0] < -180) headLng += 360;
    }
    revealed.push([headLng, head[1]]);
  }
  return revealed;
}

export type LngLat = [number, number];

const R = 6371000; // metres

export function haversine(a: LngLat, b: LngLat): number {
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(b[0] - a[0]);
  const dLng = toRad(b[1] - a[1]);
  const la1 = toRad(a[0]);
  const la2 = toRad(b[0]);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(la1) * Math.cos(la2) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

export function pathLength(path: LngLat[]): number {
  let total = 0;
  for (let i = 1; i < path.length; i++) total += haversine(path[i - 1], path[i]);
  return total;
}

/** Point at fraction t (0..1) of a path, by geodesic length. */
export function pointAlong(path: LngLat[], t: number): LngLat {
  if (path.length === 0) return [0, 0];
  if (path.length === 1) return path[0];
  const clamped = Math.min(0.999999, Math.max(0, t));
  const segs: number[] = [];
  let total = 0;
  for (let i = 1; i < path.length; i++) {
    const d = haversine(path[i - 1], path[i]);
    segs.push(d);
    total += d;
  }
  let target = clamped * total;
  for (let i = 0; i < segs.length; i++) {
    if (target <= segs[i]) {
      const f = segs[i] === 0 ? 0 : target / segs[i];
      const a = path[i];
      const b = path[i + 1];
      return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
    }
    target -= segs[i];
  }
  return path[path.length - 1];
}

export function routeProgressOf(path: LngLat[], point: LngLat): number {
  const total = pathLength(path);
  let best = 0;
  let bestDist = Infinity;
  const steps = 120;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const p = pointAlong(path, t);
    const d = haversine(p, point);
    if (d < bestDist) {
      bestDist = d;
      best = t;
    }
  }
  return best;
}

/** Destination point given start, bearing (deg) and distance (m). */
export function destination(
  start: LngLat,
  bearingDeg: number,
  distanceM: number
): LngLat {
  const toRad = (d: number) => (d * Math.PI) / 180;
  const toDeg = (r: number) => (r * 180) / Math.PI;
  const brng = toRad(bearingDeg);
  const lat1 = toRad(start[0]);
  const lng1 = toRad(start[1]);
  const lat2 = Math.asin(
    Math.sin(lat1) * Math.cos(distanceM / R) +
      Math.cos(lat1) * Math.sin(distanceM / R) * Math.cos(brng)
  );
  const lng2 =
    lng1 +
    Math.atan2(
      Math.sin(brng) * Math.sin(distanceM / R) * Math.cos(lat1),
      Math.cos(distanceM / R) - Math.sin(lat1) * Math.sin(lat2)
    );
  return [toDeg(lat2), toDeg(lng2)];
}

/** Sub-path of `path` starting at progress t and running to the end. */
export function remainingPath(path: LngLat[], t: number): LngLat[] {
  const start = pointAlong(path, t);
  const out: LngLat[] = [start];
  const total = pathLength(path);
  let acc = 0;
  for (let i = 1; i < path.length; i++) {
    const seg = haversine(path[i - 1], path[i]);
    acc += seg;
    if (acc / total > t) out.push(path[i]);
  }
  return out;
}

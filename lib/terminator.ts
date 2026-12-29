const DEG = Math.PI / 180;
const RAD = 180 / Math.PI;

/**
 * Traces the day/night terminator curve across all longitudes, given the
 * subsolar point (where the sun is directly overhead).
 */
export function terminatorCurve(subLatDeg: number, subLonDeg: number): [number, number][] {
  const subLat = subLatDeg * DEG;
  const subLon = subLonDeg * DEG;
  const tanSubLat = Math.tan(subLat) || 1e-6;

  const points: [number, number][] = [];
  for (let lonDeg = -180; lonDeg <= 180; lonDeg += 2) {
    const lon = lonDeg * DEG;
    const termLat = Math.atan(-Math.cos(lon - subLon) / tanSubLat) * RAD;
    points.push([termLat, lonDeg]);
  }
  return points;
}

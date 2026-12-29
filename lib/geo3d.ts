import { Vector3 } from "three";

export const EARTH_RADIUS_KM = 6371;
const D2R = Math.PI / 180;
const R2D = 180 / Math.PI;

export function latLonToVector3(lat: number, lon: number, radius: number): Vector3 {
  const phi = (90 - lat) * D2R;
  const theta = (lon + 180) * D2R;
  return new Vector3(
    -radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta)
  );
}

export function vector3ToLatLon(v: Vector3, radius: number): { lat: number; lon: number } {
  const phi = Math.acos(Math.min(1, Math.max(-1, v.y / radius)));
  const lat = 90 - phi * R2D;
  const thetaDeg = Math.atan2(v.z, -v.x) * R2D;
  let lon = thetaDeg - 180;
  if (lon < -180) lon += 360;
  if (lon > 180) lon -= 360;
  return { lat, lon };
}

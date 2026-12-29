import {
  twoline2satrec,
  propagate,
  gstime,
  jday,
  eciToEcf,
  ecfToLookAngles,
  radiansToDegrees,
  degreesToRadians,
  sunPos,
} from "satellite.js";

export interface IssPass {
  start: Date;
  end: Date;
  maxElevationDeg: number;
  maxElevationTime: Date;
  startAzimuthDeg: number;
  endAzimuthDeg: number;
}

const AU_KM = 149597870.7;
const EARTH_RADIUS_KM = 6371;
const MIN_ELEVATION_DEG = 10;
const SUN_ELEVATION_THRESHOLD_DEG = -6; // civil twilight or darker
const STEP_SECONDS = 20;
const SCAN_DAYS = 5;
const MAX_PASSES = 6;

const COMPASS = [
  "N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE",
  "S", "SSW", "SW", "WSW", "W", "WNW", "NW", "NNW",
] as const;

export function azimuthToCompass(azimuthDeg: number): string {
  const index = Math.round(((azimuthDeg % 360) + 360) % 360 / 22.5) % 16;
  return COMPASS[index];
}

/** Cylindrical Earth-shadow model: is the satellite on the lit side, or outside the shadow cylinder? */
function isSunlit(satEciKm: { x: number; y: number; z: number }, sunEciAU: number[]): boolean {
  const sunEciKm = { x: sunEciAU[0] * AU_KM, y: sunEciAU[1] * AU_KM, z: sunEciAU[2] * AU_KM };
  const sunDist = Math.hypot(sunEciKm.x, sunEciKm.y, sunEciKm.z);
  const ux = sunEciKm.x / sunDist;
  const uy = sunEciKm.y / sunDist;
  const uz = sunEciKm.z / sunDist;
  const dot = satEciKm.x * ux + satEciKm.y * uy + satEciKm.z * uz;
  if (dot > 0) return true;
  const satMagSq = satEciKm.x ** 2 + satEciKm.y ** 2 + satEciKm.z ** 2;
  const perpDistSq = satMagSq - dot * dot;
  return perpDistSq > EARTH_RADIUS_KM ** 2;
}

/**
 * Scans forward from now using SGP4 propagation to find upcoming windows
 * where the ISS is above the horizon, the sky is dark enough to see it
 * (civil twilight or later), and the station itself is still sunlit —
 * the same three conditions real "visible pass" predictors use.
 */
export function computeVisiblePasses(
  tleLine1: string,
  tleLine2: string,
  observerLat: number,
  observerLon: number
): IssPass[] {
  const satrec = twoline2satrec(tleLine1, tleLine2);
  const observerGd = {
    longitude: degreesToRadians(observerLon),
    latitude: degreesToRadians(observerLat),
    height: 0,
  };

  const passes: IssPass[] = [];
  let current: { time: Date; elevationDeg: number; azimuthDeg: number }[] = [];
  const startMs = Date.now();

  for (let t = 0; t <= SCAN_DAYS * 86400 && passes.length < MAX_PASSES; t += STEP_SECONDS) {
    const date = new Date(startMs + t * 1000);
    const pv = propagate(satrec, date);
    if (!pv || !pv.position) continue;

    const gmst = gstime(date);
    const satEcf = eciToEcf(pv.position, gmst);
    const satLook = ecfToLookAngles(observerGd, satEcf);
    const elevationDeg = radiansToDegrees(satLook.elevation);

    const { rsun } = sunPos(jday(date));
    const sunEciKm = { x: rsun[0] * AU_KM, y: rsun[1] * AU_KM, z: rsun[2] * AU_KM };
    const sunEcf = eciToEcf(sunEciKm, gmst);
    const sunElevationDeg = radiansToDegrees(ecfToLookAngles(observerGd, sunEcf).elevation);

    const visible =
      elevationDeg > MIN_ELEVATION_DEG &&
      sunElevationDeg < SUN_ELEVATION_THRESHOLD_DEG &&
      isSunlit(pv.position, rsun);

    if (visible) {
      current.push({ time: date, elevationDeg, azimuthDeg: radiansToDegrees(satLook.azimuth) });
    } else if (current.length > 1) {
      passes.push(finalizePass(current));
      current = [];
    } else {
      current = [];
    }
  }
  if (current.length > 1 && passes.length < MAX_PASSES) passes.push(finalizePass(current));

  return passes;
}

function finalizePass(points: { time: Date; elevationDeg: number; azimuthDeg: number }[]): IssPass {
  let peak = points[0];
  for (const p of points) if (p.elevationDeg > peak.elevationDeg) peak = p;
  return {
    start: points[0].time,
    end: points[points.length - 1].time,
    maxElevationDeg: peak.elevationDeg,
    maxElevationTime: peak.time,
    startAzimuthDeg: points[0].azimuthDeg,
    endAzimuthDeg: points[points.length - 1].azimuthDeg,
  };
}

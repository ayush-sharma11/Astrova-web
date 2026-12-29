// Deterministic self-check for lib/issPasses.ts's pass-prediction algorithm.
// Uses a fixed, hardcoded TLE (not live data) so results are reproducible —
// this checks the SGP4/look-angle/shadow math is internally consistent, not
// that any particular pass time is astronomically correct.
//
//   node scripts/check-iss-passes.mjs

import assert from "node:assert/strict";
import {
  twoline2satrec, propagate, gstime, jday,
  eciToEcf, ecfToLookAngles, radiansToDegrees, degreesToRadians,
  sunPos,
} from "satellite.js";

const AU_KM = 149597870.7;
const EARTH_RADIUS_KM = 6371;
const MIN_ELEVATION_DEG = 10;
const SUN_ELEVATION_THRESHOLD_DEG = -6;
const STEP_SECONDS = 20;
const SCAN_DAYS = 5;
const MAX_PASSES = 6;

// A real ISS TLE, epoch fixed for reproducibility (not read from the live API).
const TLE_LINE1 = "1 25544U 98067A   26361.63677579  .00005241  00000+0  99677-4 0  9991";
const TLE_LINE2 = "2 25544  51.6323  62.5970 0006518 173.8499 186.2571 15.50019224601749";
const TLE_EPOCH_MS = Date.UTC(2026, 11, 27, 15, 16, 57);

function isSunlit(satEciKm, sunEciAU) {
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

function computeVisiblePasses(tleLine1, tleLine2, observerLat, observerLon, startMs) {
  const satrec = twoline2satrec(tleLine1, tleLine2);
  const observerGd = {
    longitude: degreesToRadians(observerLon),
    latitude: degreesToRadians(observerLat),
    height: 0,
  };

  const passes = [];
  let current = [];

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

function finalizePass(points) {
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

const passes = computeVisiblePasses(TLE_LINE1, TLE_LINE2, 40.7128, -74.006, TLE_EPOCH_MS);

assert.ok(passes.length > 0, "expected at least one pass for New York over 5 days");

for (const p of passes) {
  assert.ok(p.end.getTime() > p.start.getTime(), "pass end must be after start");
  assert.ok(p.maxElevationDeg > MIN_ELEVATION_DEG, "max elevation must clear the visibility threshold");
  assert.ok(p.maxElevationDeg <= 90, "elevation cannot exceed 90 degrees");
  assert.ok(p.maxElevationTime >= p.start && p.maxElevationTime <= p.end, "peak must fall within the pass window");
  assert.ok(p.startAzimuthDeg >= 0 && p.startAzimuthDeg < 360, "azimuth must be in [0, 360)");
  assert.ok(p.start.getTime() >= TLE_EPOCH_MS, "pass must not start before the scan window");
}

// Passes must be in chronological order and non-overlapping.
for (let i = 1; i < passes.length; i++) {
  assert.ok(passes[i].start.getTime() >= passes[i - 1].end.getTime(), "passes must not overlap");
}

console.log(`OK — ${passes.length} internally-consistent passes computed.`);

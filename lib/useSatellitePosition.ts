"use client";

import { useEffect, useRef, useState } from "react";
import { twoline2satrec, propagate, gstime, eciToGeodetic, radiansToDegrees, type SatRec } from "satellite.js";
import { fetchSatelliteTle } from "@/lib/api";

const POLL_MS = 3000;

export interface SatellitePosition {
  lat: number;
  lon: number;
  altitude: number;
}

/** Live position for a notable satellite, propagated client-side via SGP4 from its current TLE. */
export function useSatellitePosition(satelliteId: string, enabled: boolean): SatellitePosition | null {
  const [position, setPosition] = useState<SatellitePosition | null>(null);
  const satrecRef = useRef<SatRec | null>(null);

  useEffect(() => {
    if (!enabled) {
      setPosition(null);
      return;
    }
    let cancelled = false;
    let intervalId: ReturnType<typeof setInterval> | undefined;

    function tick() {
      const satrec = satrecRef.current;
      if (!satrec) return;
      const date = new Date();
      const pv = propagate(satrec, date);
      if (!pv || !pv.position) return;
      const geo = eciToGeodetic(pv.position, gstime(date));
      setPosition({
        lat: radiansToDegrees(geo.latitude),
        lon: radiansToDegrees(geo.longitude),
        altitude: geo.height,
      });
    }

    fetchSatelliteTle(satelliteId)
      .then(({ line1, line2 }) => {
        if (cancelled) return;
        satrecRef.current = twoline2satrec(line1, line2);
        tick();
        intervalId = setInterval(tick, POLL_MS);
      })
      .catch(() => {
        // leave position null; caller just won't show this satellite
      });

    return () => {
      cancelled = true;
      if (intervalId) clearInterval(intervalId);
    };
  }, [satelliteId, enabled]);

  return position;
}

"use client";

import { useCallback, useEffect, useState } from "react";
import { fetchIssPosition } from "@/lib/api";

export interface IssPosition {
  lat: number;
  lon: number;
  altitude: number;
  velocity: number;
  visibility: "daylight" | "eclipsed";
  footprint: number;
  solarLat: number;
  solarLon: number;
}

const REFRESH_INTERVAL = 5000;
const TRAIL_LENGTH = 60;

export function useIssPosition() {
  const [position, setPosition] = useState<IssPosition | null>(null);
  const [trail, setTrail] = useState<{ lat: number; lon: number }[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const poll = useCallback(async () => {
    try {
      const data = await fetchIssPosition();
      setError(null);
      setLoading(false);
      const next: IssPosition = {
        lat: data.latitude,
        lon: data.longitude,
        altitude: data.altitude,
        velocity: data.velocity,
        visibility: data.visibility,
        footprint: data.footprint,
        solarLat: data.solar_lat,
        solarLon: data.solar_lon,
      };
      setPosition(next);
      setTrail((t) => [...t, { lat: next.lat, lon: next.lon }].slice(-TRAIL_LENGTH));
    } catch (e) {
      setLoading(false);
      setError(e instanceof Error ? e.message : "Could not fetch the ISS position.");
    }
  }, []);

  useEffect(() => {
    let intervalId: ReturnType<typeof setInterval> | undefined;

    function start() {
      poll();
      intervalId = setInterval(poll, REFRESH_INTERVAL);
    }
    function stop() {
      if (intervalId) clearInterval(intervalId);
    }
    function handleVisibility() {
      if (document.hidden) stop();
      else start();
    }

    start();
    document.addEventListener("visibilitychange", handleVisibility);
    return () => {
      stop();
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [poll]);

  return { position, trail, loading, error, poll };
}

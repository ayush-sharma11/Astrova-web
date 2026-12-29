"use client";

import { useState } from "react";
import { LocateFixed, Satellite } from "lucide-react";
import { fetchIssTle } from "@/lib/api";
import { computeVisiblePasses, azimuthToCompass, type IssPass } from "@/lib/issPasses";
import PillButton from "@/components/ui/PillButton";

type Status = "idle" | "locating" | "computing" | "ready" | "error";
const SCAN_DAYS = 5;

function formatPassTime(date: Date): string {
  return date.toLocaleString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function formatDuration(start: Date, end: Date): string {
  const totalSec = Math.round((end.getTime() - start.getTime()) / 1000);
  const min = Math.floor(totalSec / 60);
  const sec = totalSec % 60;
  return min > 0 ? `${min}m ${sec}s` : `${sec}s`;
}

function formatCoord(lat: number, lon: number): string {
  return `${Math.abs(lat).toFixed(1)}°${lat >= 0 ? "N" : "S"}, ${Math.abs(lon).toFixed(1)}°${lon >= 0 ? "E" : "W"}`;
}

function PassArc({ maxElevationDeg }: { maxElevationDeg: number }) {
  const width = 72;
  const height = 36;
  const t = Math.min(1, maxElevationDeg / 90);
  const peakY = height - 4 - t * (height - 10);
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} aria-hidden="true" className="shrink-0">
      <line x1={4} y1={height - 4} x2={width - 4} y2={height - 4} stroke="rgba(255,255,255,0.15)" strokeWidth={1} />
      <path
        d={`M 4 ${height - 4} Q ${width / 2} ${peakY} ${width - 4} ${height - 4}`}
        fill="none"
        stroke="rgba(139,92,246,0.4)"
        strokeWidth={1.5}
      />
      <circle cx={width / 2} cy={peakY} r={3} fill="#8b5cf6" />
    </svg>
  );
}

export default function VisiblePasses() {
  const [status, setStatus] = useState<Status>("idle");
  const [passes, setPasses] = useState<IssPass[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [locationLabel, setLocationLabel] = useState<string | null>(null);

  function handleFindPasses() {
    if (!("geolocation" in navigator)) {
      setStatus("error");
      setError("Your browser doesn't support location access.");
      return;
    }
    setStatus("locating");
    setError(null);

    navigator.geolocation.getCurrentPosition(
      (geoPosition) => {
        const { latitude, longitude } = geoPosition.coords;
        setStatus("computing");
        setLocationLabel(formatCoord(latitude, longitude));

        // Let the "Calculating…" state paint before the synchronous SGP4 scan.
        setTimeout(async () => {
          try {
            const tle = await fetchIssTle();
            const result = computeVisiblePasses(tle.line1, tle.line2, latitude, longitude);
            setPasses(result);
            setStatus("ready");
          } catch (e) {
            setError(e instanceof Error ? e.message : "Could not calculate passes.");
            setStatus("error");
          }
        }, 30);
      },
      (geoError) => {
        setStatus("error");
        setError(
          geoError.code === geoError.PERMISSION_DENIED
            ? "Location access was denied. Enable it in your browser settings to see passes."
            : "Could not determine your location."
        );
      },
      { timeout: 10000, maximumAge: 300000 }
    );
  }

  return (
    <div className="rounded-2xl border-[0.5px] border-border bg-card p-5">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-text-secondary">
          <Satellite size={16} aria-hidden="true" />
          <span className="text-xs font-medium tracking-wide uppercase">Visible Passes</span>
        </div>
        {status === "ready" && (
          <PillButton variant="secondary" onClick={handleFindPasses}>
            <LocateFixed size={14} aria-hidden="true" /> Refresh
          </PillButton>
        )}
      </div>

      {status === "idle" && (
        <div className="mt-3">
          <p className="text-sm text-text-secondary">
            Find out when the ISS will next be visible overhead from your location.
          </p>
          <PillButton className="mt-3" onClick={handleFindPasses}>
            <LocateFixed size={16} aria-hidden="true" /> Find passes near me
          </PillButton>
        </div>
      )}

      {(status === "locating" || status === "computing") && (
        <div className="mt-3 flex items-center gap-2 text-sm text-text-secondary">
          <span
            className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-accent border-t-transparent"
            aria-hidden="true"
          />
          {status === "locating" ? "Getting your location…" : "Calculating upcoming passes…"}
        </div>
      )}

      {status === "error" && (
        <div className="mt-3">
          <p className="text-sm text-text-secondary">{error}</p>
          <PillButton className="mt-3" variant="secondary" onClick={handleFindPasses}>
            Try again
          </PillButton>
        </div>
      )}

      {status === "ready" && (
        <>
          {locationLabel && (
            <p className="mt-1 font-mono text-xs tabular-nums text-text-tertiary">Near {locationLabel}</p>
          )}
          {passes.length === 0 ? (
            <p className="mt-3 text-sm text-text-secondary">
              No visible passes in the next {SCAN_DAYS} days from here — check back later.
            </p>
          ) : (
            <ul className="mt-3 space-y-2">
              {passes.map((pass) => (
                <li
                  key={pass.start.toISOString()}
                  className="flex items-center justify-between gap-3 rounded-xl border-[0.5px] border-border bg-elevated p-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-text">{formatPassTime(pass.start)}</p>
                    <p className="mt-0.5 font-mono text-xs tabular-nums text-text-secondary">
                      {formatDuration(pass.start, pass.end)} · up to {Math.round(pass.maxElevationDeg)}° ·{" "}
                      {azimuthToCompass(pass.startAzimuthDeg)} → {azimuthToCompass(pass.endAzimuthDeg)}
                    </p>
                  </div>
                  <PassArc maxElevationDeg={pass.maxElevationDeg} />
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </div>
  );
}

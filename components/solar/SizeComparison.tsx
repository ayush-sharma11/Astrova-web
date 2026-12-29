"use client";

import { useState } from "react";
import { PLANETS, getPlanet } from "@/lib/planets";
import PlanetThumb from "./PlanetThumb";

const MAX_SIZE = 200;
const MIN_SIZE = 20;
const BASKETBALL_RADIUS_M = 0.12;

function formatScaledDistance(meters: number): string {
  if (meters >= 1000) {
    return `${(meters / 1000).toLocaleString(undefined, { maximumFractionDigits: 2 })} km`;
  }
  if (meters >= 1) {
    return `${meters.toLocaleString(undefined, { maximumFractionDigits: 1 })} m`;
  }
  return `${(meters * 100).toFixed(1)} cm`;
}

function PlanetPicker({
  value,
  onChange,
  label,
}: {
  value: string;
  onChange: (slug: string) => void;
  label: string;
}) {
  return (
    <div>
      <p className="mb-2 text-xs font-medium tracking-wide text-text-secondary uppercase">{label}</p>
      <div className="flex flex-wrap gap-1.5">
        {PLANETS.map((p) => (
          <button
            key={p.slug}
            type="button"
            onClick={() => onChange(p.slug)}
            aria-pressed={value === p.slug}
            className={`rounded-full border-[0.5px] px-3 py-1.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
              value === p.slug
                ? "border-accent-border bg-accent-dim text-accent"
                : "border-border bg-elevated text-text-secondary hover:text-text"
            }`}
          >
            {p.name}
          </button>
        ))}
      </div>
    </div>
  );
}

export default function SizeComparison() {
  const [aSlug, setASlug] = useState("earth");
  const [bSlug, setBSlug] = useState("jupiter");

  const planetA = getPlanet(aSlug)!;
  const planetB = getPlanet(bSlug)!;
  const biggerPlanet = planetA.radiusKm >= planetB.radiusKm ? planetA : planetB;
  const smallerPlanet = biggerPlanet === planetA ? planetB : planetA;
  const biggerRadius = biggerPlanet.radiusKm;
  const sizeA = Math.max(MIN_SIZE, (planetA.radiusKm / biggerRadius) * MAX_SIZE);
  const sizeB = Math.max(MIN_SIZE, (planetB.radiusKm / biggerRadius) * MAX_SIZE);
  const ratio = biggerRadius / smallerPlanet.radiusKm;

  // Scale model: shrink the bigger planet to the size of a basketball, then
  // apply that same scale to the real gap between their orbits around the Sun.
  const scaleMetersPerKm = BASKETBALL_RADIUS_M / biggerRadius;
  const distanceDiffKm = Math.abs(planetA.distanceFromSunMkm - planetB.distanceFromSunMkm) * 1_000_000;
  const scaledDistanceM = distanceDiffKm * scaleMetersPerKm;

  return (
    <div className="space-y-6">
      <div className="grid gap-5 sm:grid-cols-2">
        <PlanetPicker value={aSlug} onChange={setASlug} label="Planet A" />
        <PlanetPicker value={bSlug} onChange={setBSlug} label="Planet B" />
      </div>

      <div className="rounded-2xl border-[0.5px] border-border bg-card px-6 py-10">
        <div className="flex items-end justify-center gap-12" style={{ minHeight: MAX_SIZE }}>
          <div className="flex flex-col items-center gap-3">
            <PlanetThumb planet={planetA} size={sizeA} />
            <div className="text-center">
              <p className="text-sm font-medium text-text">{planetA.name}</p>
              <p className="font-mono text-xs tabular-nums text-text-secondary">
                {planetA.radiusKm.toLocaleString()} km
              </p>
            </div>
          </div>
          <div className="flex flex-col items-center gap-3">
            <PlanetThumb planet={planetB} size={sizeB} />
            <div className="text-center">
              <p className="text-sm font-medium text-text">{planetB.name}</p>
              <p className="font-mono text-xs tabular-nums text-text-secondary">
                {planetB.radiusKm.toLocaleString()} km
              </p>
            </div>
          </div>
        </div>

        <p className="mt-8 text-center text-sm font-medium text-accent">
          {aSlug === bSlug ? "Same planet" : `${ratio.toFixed(1)}× larger`}
        </p>

        {aSlug !== bSlug && (
          <p className="mx-auto mt-3 max-w-sm text-center text-xs text-text-secondary">
            Scale model: if {biggerPlanet.name} were the size of a basketball (24 cm), their real
            distance from the Sun means {smallerPlanet.name} would be{" "}
            <span className="font-mono tabular-nums text-text">{formatScaledDistance(scaledDistanceM)}</span> away.
          </p>
        )}
      </div>
    </div>
  );
}

"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, Sparkles } from "lucide-react";
import type { Planet } from "@/types";
import { formatOrbitPeriod, formatRotationPeriod } from "@/lib/planets";

function hexToRgba(hex: string, alpha: number): string {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function DataRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between border-b-[0.5px] border-border py-2.5 text-sm last:border-none">
      <dt className="text-text-secondary">{label}</dt>
      <dd className="font-mono font-medium tabular-nums text-text">{value}</dd>
    </div>
  );
}

const MOONS_PREVIEW_COUNT = 4;

export default function PlanetDetail({ planet }: { planet: Planet }) {
  const [imgFailed, setImgFailed] = useState(false);
  const [moonsExpanded, setMoonsExpanded] = useState(false);
  const shownMoons = moonsExpanded
    ? planet.notableMoons
    : planet.notableMoons.slice(0, MOONS_PREVIEW_COUNT);
  const hiddenNamed = planet.notableMoons.length - shownMoons.length;
  const unnamedOthers = planet.moonCount - planet.notableMoons.length;

  return (
    <div className="mx-auto max-w-[1100px] px-4 py-8 lg:py-12">
      <Link
        href="/solar"
        className="mb-6 inline-flex items-center gap-1.5 text-sm text-text-secondary hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
      >
        <ArrowLeft size={16} aria-hidden="true" /> Solar System
      </Link>

      <div className="grid gap-8 lg:grid-cols-[320px_1fr]">
        <div className="flex flex-col items-center">
          <div
            className="relative h-56 w-56 shrink-0 overflow-hidden rounded-full"
            style={{ boxShadow: `0 0 90px 24px ${hexToRgba(planet.color, 0.35)}` }}
          >
            {imgFailed ? (
              <div
                className="h-full w-full"
                style={{ backgroundColor: planet.color }}
                aria-hidden="true"
              />
            ) : (
              <Image
                src={`/planets/${planet.slug}.jpg`}
                alt={planet.name}
                fill
                sizes="224px"
                className="object-cover"
                onError={() => setImgFailed(true)}
                priority
              />
            )}
          </div>
          <h1 className="mt-6 text-2xl font-semibold tracking-tight text-text">{planet.name}</h1>
          <p className="mt-3 text-center text-sm leading-relaxed text-text-secondary">
            {planet.description}
          </p>
        </div>

        <div className="space-y-4">
          <div className="rounded-2xl border-[0.5px] border-border bg-card p-5">
            <h2 className="text-xs font-medium tracking-wide text-text-secondary uppercase">
              Physical Data
            </h2>
            <dl className="mt-2">
              <DataRow label="Radius" value={`${planet.radiusKm.toLocaleString()} km`} />
              <DataRow label="Mass" value={`${planet.massEarths}× Earth`} />
              <DataRow label="Gravity" value={`${planet.gravity} m/s²`} />
              <DataRow
                label="Avg. temperature"
                value={`${planet.avgTempK} K / ${Math.round(planet.avgTempK - 273.15)}°C`}
              />
            </dl>
          </div>

          <div className="rounded-2xl border-[0.5px] border-border bg-card p-5">
            <h2 className="text-xs font-medium tracking-wide text-text-secondary uppercase">
              Orbital Data
            </h2>
            <dl className="mt-2">
              <DataRow label="Orbit period" value={formatOrbitPeriod(planet.orbitDays)} />
              <DataRow label="Rotation period" value={formatRotationPeriod(planet.rotationHours)} />
              <DataRow
                label="Distance from Sun"
                value={`${planet.distanceFromSunMkm.toLocaleString()} million km`}
              />
              {planet.discoveredYear && (
                <DataRow label="Discovered" value={String(planet.discoveredYear)} />
              )}
            </dl>
          </div>

          <div className="rounded-2xl border-[0.5px] border-border bg-card p-5">
            <h2 className="text-xs font-medium tracking-wide text-text-secondary uppercase">
              Notable Moons
            </h2>
            {shownMoons.length === 0 && unnamedOthers <= 0 ? (
              <p className="mt-2 text-sm text-text-secondary">No known moons.</p>
            ) : (
              <div className="mt-3 flex flex-wrap gap-1.5">
                {shownMoons.map((m) => (
                  <span
                    key={m}
                    className="rounded-full border-[0.5px] border-border bg-elevated px-3 py-1 text-xs text-text"
                  >
                    {m}
                  </span>
                ))}
                {!moonsExpanded && hiddenNamed > 0 && (
                  <button
                    type="button"
                    onClick={() => setMoonsExpanded(true)}
                    className="rounded-full border-[0.5px] border-accent-border bg-accent-dim px-3 py-1 text-xs font-medium text-accent transition-colors hover:bg-accent/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                  >
                    +{hiddenNamed} more
                  </button>
                )}
                {moonsExpanded && (
                  <>
                    {unnamedOthers > 0 && (
                      <span className="rounded-full border-[0.5px] border-border px-3 py-1 text-xs text-text-tertiary">
                        +{unnamedOthers} more unnamed
                      </span>
                    )}
                    {planet.notableMoons.length > MOONS_PREVIEW_COUNT && (
                      <button
                        type="button"
                        onClick={() => setMoonsExpanded(false)}
                        className="rounded-full border-[0.5px] border-border bg-elevated px-3 py-1 text-xs font-medium text-text-secondary transition-colors hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                      >
                        Show less
                      </button>
                    )}
                  </>
                )}
              </div>
            )}
          </div>

          <div className="rounded-2xl border-[0.5px] border-accent-border bg-accent-dim p-5">
            <div className="flex items-center gap-2 text-accent">
              <Sparkles size={16} aria-hidden="true" />
              <span className="text-xs font-medium tracking-wide uppercase">Fun Fact</span>
            </div>
            <p className="mt-2 text-sm text-text">{planet.funFact}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

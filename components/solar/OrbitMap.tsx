"use client";

import { useEffect, useRef, useState } from "react";
import { PLANETS, getPlanet, formatOrbitPeriod } from "@/lib/planets";

const SIZE = 400;
const CENTER = SIZE / 2;
const MIN_ORBIT_R = 40;
const MAX_ORBIT_R = 180;
const MIN_DOT_R = 4;
const MAX_DOT_R = 14;

type ScaleMode = "log" | "linear";

const distances = PLANETS.map((p) => p.distanceFromSunMkm);
const logDistMin = Math.log(Math.min(...distances));
const logDistMax = Math.log(Math.max(...distances));
const linDistMin = Math.min(...distances);
const linDistMax = Math.max(...distances);

const radii = PLANETS.map((p) => p.radiusKm);
const minRadius = Math.min(...radii);
const maxRadius = Math.max(...radii);

const orbitDaysArr = PLANETS.map((p) => p.orbitDays);
const logOrbitMin = Math.log(Math.min(...orbitDaysArr));
const logOrbitMax = Math.log(Math.max(...orbitDaysArr));

function orbitRadiusFor(distanceMkm: number, mode: ScaleMode): number {
  const t =
    mode === "log"
      ? (Math.log(distanceMkm) - logDistMin) / (logDistMax - logDistMin)
      : (distanceMkm - linDistMin) / (linDistMax - linDistMin);
  return MIN_ORBIT_R + t * (MAX_ORBIT_R - MIN_ORBIT_R);
}

function dotRadiusFor(radiusKm: number): number {
  const t = (radiusKm - minRadius) / (maxRadius - minRadius);
  return MIN_DOT_R + t * (MAX_DOT_R - MIN_DOT_R);
}

function speedFor(orbitDays: number): number {
  const t = (Math.log(orbitDays) - logOrbitMin) / (logOrbitMax - logOrbitMin);
  return 0.5 - t * 0.44;
}

export default function OrbitMap() {
  const [selected, setSelected] = useState<string | null>(null);
  const [tick, setTick] = useState(0);
  const [scaleMode, setScaleMode] = useState<ScaleMode>("log");
  const reducedMotionRef = useRef(false);

  useEffect(() => {
    reducedMotionRef.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotionRef.current) return;
    const id = setInterval(() => setTick((t) => t + 1), 50);
    return () => clearInterval(id);
  }, []);

  const selectedPlanet = selected ? getPlanet(selected) : undefined;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs text-text-secondary">Distance from Sun scale</p>
        <div className="flex gap-1 rounded-full border-[0.5px] border-border bg-elevated p-1">
          {(["log", "linear"] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setScaleMode(mode)}
              aria-pressed={scaleMode === mode}
              className={`rounded-full px-3 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                scaleMode === mode ? "bg-accent-dim text-accent" : "text-text-secondary hover:text-text"
              }`}
            >
              {mode === "log" ? "Log scale" : "True scale"}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border-[0.5px] border-border bg-card p-4">
        <svg
          viewBox={`0 0 ${SIZE} ${SIZE}`}
          className="mx-auto h-auto w-full max-w-md"
          role="img"
          aria-label={`Top-down map of the solar system with planets positioned by a ${scaleMode === "log" ? "log scale" : "true linear scale"} of their distance from the Sun`}
        >
          <defs>
            <radialGradient id="sunGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#fde68a" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#fde68a" stopOpacity="0" />
            </radialGradient>
          </defs>

          {PLANETS.map((p) => (
            <circle
              key={`ring-${p.slug}`}
              cx={CENTER}
              cy={CENTER}
              r={orbitRadiusFor(p.distanceFromSunMkm, scaleMode)}
              fill="none"
              stroke="rgba(255,255,255,0.08)"
              strokeWidth={1}
            />
          ))}

          <circle cx={CENTER} cy={CENTER} r={26} fill="url(#sunGlow)" />
          <circle cx={CENTER} cy={CENTER} r={10} fill="#fde68a" />

          {PLANETS.map((p, i) => {
            const orbitR = orbitRadiusFor(p.distanceFromSunMkm, scaleMode);
            const baseAngle = i * (360 / PLANETS.length) - 90;
            const angleDeg = baseAngle + tick * speedFor(p.orbitDays);
            const angleRad = (angleDeg * Math.PI) / 180;
            const cx = CENTER + orbitR * Math.cos(angleRad);
            const cy = CENTER + orbitR * Math.sin(angleRad);
            const isSelected = selected === p.slug;

            return (
              <g key={p.slug}>
                <circle
                  cx={cx}
                  cy={cy}
                  r={dotRadiusFor(p.radiusKm) + (isSelected ? 3 : 0)}
                  fill={p.color}
                  stroke={isSelected ? "#8b5cf6" : "transparent"}
                  strokeWidth={2}
                  className="cursor-pointer outline-none focus-visible:stroke-accent"
                  tabIndex={0}
                  role="button"
                  aria-label={`${p.name}: show orbit details`}
                  aria-pressed={isSelected}
                  onClick={() => setSelected(p.slug)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setSelected(p.slug);
                    }
                  }}
                >
                  <title>{p.name}</title>
                </circle>
              </g>
            );
          })}
        </svg>
      </div>

      {selectedPlanet && (
        <div className="rounded-2xl border-[0.5px] border-accent-border bg-accent-dim p-4">
          <p className="font-medium text-text">{selectedPlanet.name}</p>
          <div className="mt-1.5 flex flex-wrap gap-x-6 gap-y-1 text-sm text-text-secondary">
            <span>
              Distance from Sun:{" "}
              <span className="font-mono tabular-nums text-text">
                {selectedPlanet.distanceFromSunMkm.toLocaleString()} million km
              </span>
            </span>
            <span>
              Orbit period:{" "}
              <span className="font-mono tabular-nums text-text">
                {formatOrbitPeriod(selectedPlanet.orbitDays)}
              </span>
            </span>
          </div>
        </div>
      )}

      <div className="flex flex-wrap gap-x-4 gap-y-2">
        {PLANETS.map((p) => (
          <button
            key={p.slug}
            type="button"
            onClick={() => setSelected(p.slug)}
            className="flex items-center gap-1.5 rounded-full px-1.5 py-1 text-xs text-text-secondary transition-colors hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <span
              className="h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: p.color }}
              aria-hidden="true"
            />
            {p.name}
          </button>
        ))}
      </div>
    </div>
  );
}

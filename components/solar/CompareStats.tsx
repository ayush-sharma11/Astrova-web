"use client";

import { useState } from "react";
import { PLANETS } from "@/lib/planets";
import type { Planet } from "@/types";

type StatId = "gravity" | "avgTempK" | "dayLength" | "moonCount";

const STATS: { id: StatId; label: string; unit: string; value: (p: Planet) => number }[] = [
  { id: "gravity", label: "Gravity", unit: "m/s²", value: (p) => p.gravity },
  { id: "avgTempK", label: "Avg. Temp", unit: "K", value: (p) => p.avgTempK },
  { id: "dayLength", label: "Day Length", unit: "h", value: (p) => Math.abs(p.rotationHours) },
  { id: "moonCount", label: "Moons", unit: "", value: (p) => p.moonCount },
];

export default function CompareStats() {
  const [statId, setStatId] = useState<StatId>("gravity");
  const stat = STATS.find((s) => s.id === statId)!;

  const rows = PLANETS.map((p) => ({ planet: p, value: stat.value(p) })).sort(
    (a, b) => b.value - a.value
  );
  const maxValue = Math.max(...rows.map((r) => r.value));

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-1.5">
        {STATS.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => setStatId(s.id)}
            aria-pressed={statId === s.id}
            className={`rounded-full border-[0.5px] px-3 py-1.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
              statId === s.id
                ? "border-accent-border bg-accent-dim text-accent"
                : "border-border bg-elevated text-text-secondary hover:text-text"
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>

      <div className="rounded-2xl border-[0.5px] border-border bg-card p-5">
        <ul className="space-y-3">
          {rows.map(({ planet, value }) => (
            <li key={planet.slug} className="flex items-center gap-3">
              <span className="w-20 shrink-0 text-sm text-text-secondary">{planet.name}</span>
              <div className="h-5 flex-1 overflow-hidden rounded-full bg-elevated">
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${maxValue > 0 ? (value / maxValue) * 100 : 0}%`,
                    backgroundColor: planet.color,
                  }}
                />
              </div>
              <span className="w-20 shrink-0 text-right font-mono text-xs tabular-nums text-text">
                {value.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                {stat.unit && ` ${stat.unit}`}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

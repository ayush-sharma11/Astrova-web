"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { PLANETS } from "@/lib/planets";
import PageHeader from "@/components/ui/PageHeader";
import PlanetThumb from "./PlanetThumb";
import SizeComparison from "./SizeComparison";
import OrbitMap from "./OrbitMap";
import MoonsList from "./MoonsList";
import CompareStats from "./CompareStats";
import DwarfPlanetsList from "./DwarfPlanetsList";
import MissionTimeline from "./MissionTimeline";
import AsteroidBelt from "./AsteroidBelt";
import CometsKuiperBelt from "./CometsKuiperBelt";

const TABS = [
  { id: "list", label: "Planets" },
  { id: "moons", label: "Moons" },
  { id: "dwarf", label: "Dwarf Planets" },
  { id: "asteroids", label: "Asteroid Belt" },
  { id: "comets", label: "Comets & Kuiper Belt" },
  { id: "size", label: "Compare Sizes" },
  { id: "stats", label: "Compare Stats" },
  { id: "orbit", label: "Orbit Map" },
  { id: "timeline", label: "Timeline" },
] as const;

type TabId = (typeof TABS)[number]["id"];

export default function SolarPage() {
  const [tab, setTab] = useState<TabId>("list");

  return (
    <div className="mx-auto max-w-[1100px] px-4 py-8 lg:py-12">
      <PageHeader label="Explore" title="Solar System" />

      <div className="mb-6 inline-flex max-w-full gap-1 overflow-x-auto rounded-full border-[0.5px] border-border bg-elevated p-1">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            aria-pressed={tab === t.id}
            className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
              tab === t.id ? "bg-accent-dim text-accent" : "text-text-secondary hover:text-text"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "list" && (
        <ul className="space-y-2">
          {PLANETS.map((p) => (
            <li key={p.slug}>
              <Link
                href={`/solar/${p.slug}`}
                className="flex items-center gap-4 rounded-2xl border-[0.5px] border-border bg-card p-3 transition-colors hover:border-accent-border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <span className="w-5 shrink-0 font-mono text-xs tabular-nums text-text-tertiary">
                  {String(p.order).padStart(2, "0")}
                </span>
                <PlanetThumb planet={p} size={48} />
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-text">{p.name}</p>
                  <div className="mt-0.5 flex flex-wrap gap-x-4 font-mono text-xs tabular-nums text-text-secondary">
                    <span>
                      {p.moonCount} moon{p.moonCount !== 1 ? "s" : ""}
                    </span>
                    <span>{p.orbitDays.toLocaleString()}d orbit</span>
                    <span>{p.radiusKm.toLocaleString()} km</span>
                  </div>
                </div>
                <ChevronRight size={18} className="shrink-0 text-text-tertiary" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      )}

      {tab === "moons" && <MoonsList />}
      {tab === "dwarf" && <DwarfPlanetsList />}
      {tab === "asteroids" && <AsteroidBelt />}
      {tab === "comets" && <CometsKuiperBelt />}
      {tab === "size" && <SizeComparison />}
      {tab === "stats" && <CompareStats />}
      {tab === "orbit" && <OrbitMap />}
      {tab === "timeline" && <MissionTimeline />}
    </div>
  );
}

"use client";

import { useRef, useState } from "react";
import dynamic from "next/dynamic";
import { ZoomIn, ZoomOut, RotateCcw, Satellite, Rocket, Mountain } from "lucide-react";
import { useIssPosition } from "@/lib/useIssPosition";
import { useSatellitePosition } from "@/lib/useSatellitePosition";
import { FEATURED_LOCATIONS } from "@/lib/featuredLocations";
import { NOTABLE_SATELLITES } from "@/lib/satellites";
import PageHeader from "@/components/ui/PageHeader";
import PillButton from "@/components/ui/PillButton";
import Skeleton from "@/components/ui/Skeleton";
import CornerFrame from "@/components/ui/CornerFrame";
import type { ExploreGlobeHandle } from "./ExploreGlobe";

const ExploreGlobe = dynamic(() => import("./ExploreGlobe"), {
  ssr: false,
  loading: () => <Skeleton className="h-full w-full" />,
});

function formatCoord(lat: number, lon: number): string {
  const ns = lat >= 0 ? "N" : "S";
  const ew = lon >= 0 ? "E" : "W";
  return `${Math.abs(lat).toFixed(2)}° ${ns} / ${Math.abs(lon).toFixed(2)}° ${ew}`;
}

export default function ExplorePage() {
  const { position, trail } = useIssPosition();
  const [showIss, setShowIss] = useState(false);
  const [satToggles, setSatToggles] = useState<Record<string, boolean>>({});
  const [viewCenter, setViewCenter] = useState<{ lat: number; lon: number } | null>(null);
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);
  const globeRef = useRef<ExploreGlobeHandle>(null);

  // NOTABLE_SATELLITES is a fixed, static list — hooks can't run in a loop
  // over a dynamic-length array, so each entry gets its own hook call.
  const hubblePos = useSatellitePosition(NOTABLE_SATELLITES[0].id, !!satToggles[NOTABLE_SATELLITES[0].id]);
  const tiangongPos = useSatellitePosition(NOTABLE_SATELLITES[1].id, !!satToggles[NOTABLE_SATELLITES[1].id]);
  const satellitePositions = {
    [NOTABLE_SATELLITES[0].id]: hubblePos,
    [NOTABLE_SATELLITES[1].id]: tiangongPos,
  };

  function handleToggleSatellite(id: string) {
    setSatToggles((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  const selectedLocation = selectedSlug
    ? FEATURED_LOCATIONS.find((l) => l.slug === selectedSlug)
    : undefined;

  function handleSelectLocation(slug: string) {
    const loc = FEATURED_LOCATIONS.find((l) => l.slug === slug);
    if (!loc) return;
    setSelectedSlug(slug);
    globeRef.current?.focusOn(loc.lat, loc.lon);
  }

  function handleToggleIss() {
    const next = !showIss;
    setShowIss(next);
    if (next && position) globeRef.current?.focusOn(position.lat, position.lon);
  }

  function handleReset() {
    setSelectedSlug(null);
    globeRef.current?.reset();
  }

  return (
    <div className="mx-auto max-w-[1100px] px-4 py-8 lg:py-12">
      <PageHeader
        label="Interactive Atlas"
        title="Globe Explorer"
        action={
          <PillButton
            variant={showIss ? "primary" : "secondary"}
            onClick={handleToggleIss}
            aria-pressed={showIss}
          >
            <Satellite size={16} aria-hidden="true" />
            {showIss ? "Hide ISS" : "Show ISS"}
          </PillButton>
        }
      />
      <p className="-mt-4 mb-4 text-sm text-text-secondary">
        Drag to rotate · Select a marker to focus
      </p>

      <div className="mb-6 flex flex-wrap gap-2">
        {NOTABLE_SATELLITES.map((sat) => (
          <PillButton
            key={sat.id}
            variant={satToggles[sat.id] ? "primary" : "secondary"}
            aria-pressed={!!satToggles[sat.id]}
            onClick={() => handleToggleSatellite(sat.id)}
          >
            <Satellite size={16} aria-hidden="true" />
            {sat.shortName}
          </PillButton>
        ))}
      </div>

      <div className="relative mb-6 h-[460px] overflow-hidden rounded-2xl border-[0.5px] border-border bg-[radial-gradient(ellipse_at_center,_#0d1016_0%,_#000000_72%)] md:h-[640px]">
        <ExploreGlobe
          ref={globeRef}
          issPosition={position ? { lat: position.lat, lon: position.lon, altitude: position.altitude } : null}
          issTrail={trail}
          showIss={showIss}
          solar={position ? { lat: position.solarLat, lon: position.solarLon } : null}
          selectedSlug={selectedSlug}
          onSelectLocation={handleSelectLocation}
          onViewCenterChange={setViewCenter}
          satellitePositions={satellitePositions}
        />

        <CornerFrame />

        {viewCenter && (
          <div className="pointer-events-none absolute bottom-3 left-3 rounded-lg bg-black/60 px-2.5 py-1.5 backdrop-blur-sm">
            <p className="text-[10px] tracking-wide text-text-secondary uppercase">View center</p>
            <p className="font-mono text-xs tabular-nums text-text">
              {formatCoord(viewCenter.lat, viewCenter.lon)}
            </p>
          </div>
        )}

        <div className="absolute bottom-3 right-3 flex gap-1.5">
          <PillButton aria-label="Zoom out" onClick={() => globeRef.current?.zoomOut()}>
            <ZoomOut size={16} aria-hidden="true" />
          </PillButton>
          <PillButton aria-label="Zoom in" onClick={() => globeRef.current?.zoomIn()}>
            <ZoomIn size={16} aria-hidden="true" />
          </PillButton>
          <PillButton aria-label="Reset view" onClick={handleReset}>
            <RotateCcw size={16} aria-hidden="true" />
          </PillButton>
        </div>
      </div>

      {selectedLocation && (
        <div className="mb-6 rounded-2xl border-[0.5px] border-accent-border bg-accent-dim p-5">
          <div className="flex items-center gap-2 text-accent">
            {selectedLocation.category === "spaceflight" ? (
              <Rocket size={16} aria-hidden="true" />
            ) : (
              <Mountain size={16} aria-hidden="true" />
            )}
            <p className="font-medium text-text">{selectedLocation.name}</p>
          </div>
          <p className="mt-1 text-xs text-text-secondary">{selectedLocation.region}</p>
          <p className="mt-2 text-sm text-text-secondary">{selectedLocation.description}</p>
        </div>
      )}

      <h2 className="text-lg font-semibold tracking-tight text-text">Featured locations</h2>
      <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
        {FEATURED_LOCATIONS.map((loc) => (
          <button
            key={loc.slug}
            type="button"
            onClick={() => handleSelectLocation(loc.slug)}
            aria-pressed={selectedSlug === loc.slug}
            className={`flex items-start gap-3 rounded-2xl border-[0.5px] bg-card p-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
              selectedSlug === loc.slug
                ? "border-accent-border bg-accent-dim"
                : "border-border hover:border-accent-border"
            }`}
          >
            <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-elevated text-accent">
              {loc.category === "spaceflight" ? (
                <Rocket size={15} aria-hidden="true" />
              ) : (
                <Mountain size={15} aria-hidden="true" />
              )}
            </span>
            <div className="min-w-0">
              <p className="text-sm font-medium text-text">{loc.name}</p>
              <p className="text-xs text-text-secondary">{loc.region}</p>
            </div>
          </button>
        ))}
      </div>

      <p className="mt-6 text-center text-xs text-text-tertiary">
        Earth imagery and terrain data from NASA, via three.js example assets
      </p>
    </div>
  );
}

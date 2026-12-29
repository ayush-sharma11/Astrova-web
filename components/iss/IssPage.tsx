"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import {
  Gauge,
  Zap,
  Sun,
  Moon,
  MapPin,
  Orbit,
  LocateFixed,
  Map as MapIcon,
  Globe as GlobeIcon,
  ZoomIn,
  ZoomOut,
  Rocket,
  Mountain,
} from "lucide-react";
import { fetchGeocode } from "@/lib/api";
import { useIssPosition } from "@/lib/useIssPosition";
import { FEATURED_LOCATIONS } from "@/lib/featuredLocations";
import PageHeader from "@/components/ui/PageHeader";
import ErrorState from "@/components/ui/ErrorState";
import Skeleton from "@/components/ui/Skeleton";
import PillButton from "@/components/ui/PillButton";
import CornerFrame from "@/components/ui/CornerFrame";
import VisiblePasses from "./VisiblePasses";
import TonightSky from "./TonightSky";
import IssFunFact from "./IssFunFact";
import type { IssMapHandle } from "./IssMapInner";
import type { Globe3DHandle } from "./Globe3D";

const IssMapInner = dynamic(() => import("./IssMapInner"), {
  ssr: false,
  loading: () => <Skeleton className="h-full w-full" />,
});

const Globe3D = dynamic(() => import("./Globe3D"), {
  ssr: false,
  loading: () => <Skeleton className="h-full w-full" />,
});

type ViewMode = "2d" | "3d";

function StatCard({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ElementType;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-2xl border-[0.5px] border-border bg-card p-4">
      <Icon size={18} className="text-accent" aria-hidden="true" />
      <p className="mt-3 font-mono text-lg font-semibold tabular-nums text-text">{value}</p>
      <p className="text-xs text-text-secondary">{label}</p>
    </div>
  );
}

function formatCoord(lat: number, lon: number): string {
  const ns = lat >= 0 ? "N" : "S";
  const ew = lon >= 0 ? "E" : "W";
  return `${Math.abs(lat).toFixed(3)}°${ns} ${Math.abs(lon).toFixed(3)}°${ew}`;
}

export default function IssPage() {
  const { position, trail, loading, error, poll } = useIssPosition();
  const [following, setFollowing] = useState(true);
  const [location, setLocation] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>("2d");
  const [viewCenter, setViewCenter] = useState<{ lat: number; lon: number } | null>(null);
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);

  const lastGeocodeAtRef = useRef(0);
  const resumeTimerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const mapHandleRef = useRef<IssMapHandle>(null);
  const globeHandleRef = useRef<Globe3DHandle>(null);

  useEffect(() => {
    if (!position) return;
    const now = Date.now();
    if (now - lastGeocodeAtRef.current < 30000) return;
    lastGeocodeAtRef.current = now;
    let cancelled = false;
    fetchGeocode(position.lat, position.lon)
      .then((r) => {
        if (!cancelled) setLocation(r.location);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [position]);

  useEffect(() => {
    return () => {
      if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
    };
  }, []);

  function handleDragStart() {
    setFollowing(false);
    if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
  }

  function handleDragEnd() {
    if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
    resumeTimerRef.current = setTimeout(() => setFollowing(true), 10000);
  }

  function handleRecenter() {
    if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
    setFollowing(true);
    setSelectedSlug(null);
    mapHandleRef.current?.recenter();
    globeHandleRef.current?.recenter();
  }

  function handleSelectLocation(slug: string) {
    const loc = FEATURED_LOCATIONS.find((l) => l.slug === slug);
    if (!loc) return;
    setSelectedSlug(slug);
    handleDragStart();
    handleDragEnd();
    globeHandleRef.current?.focusOn(loc.lat, loc.lon);
  }

  if (error && !position) {
    return (
      <div className="mx-auto max-w-[1100px] px-4 py-8 lg:py-12">
        <PageHeader label="Live Tracker" title="ISS Position" />
        <ErrorState message={error} onRetry={poll} />
      </div>
    );
  }

  const selectedLocation = selectedSlug
    ? FEATURED_LOCATIONS.find((l) => l.slug === selectedSlug)
    : undefined;

  return (
    <div className="mx-auto max-w-[1100px] px-4 py-8 lg:py-12">
      <PageHeader
        label="Live Tracker"
        title="ISS Position"
        action={
          <div className="flex gap-1 rounded-full border-[0.5px] border-border bg-elevated p-1">
            <button
              type="button"
              onClick={() => setViewMode("2d")}
              aria-pressed={viewMode === "2d"}
              aria-label="2D map view"
              className={`flex h-8 w-8 items-center justify-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                viewMode === "2d" ? "bg-accent-dim text-accent" : "text-text-secondary hover:text-text"
              }`}
            >
              <MapIcon size={16} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode("3d")}
              aria-pressed={viewMode === "3d"}
              aria-label="3D globe view"
              className={`flex h-8 w-8 items-center justify-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                viewMode === "3d" ? "bg-accent-dim text-accent" : "text-text-secondary hover:text-text"
              }`}
            >
              <GlobeIcon size={16} aria-hidden="true" />
            </button>
          </div>
        }
      />

      <div className="relative mb-6 h-[380px] overflow-hidden rounded-2xl border-[0.5px] border-border bg-card md:h-[520px]">
        {loading ? (
          <Skeleton className="h-full w-full" />
        ) : viewMode === "2d" ? (
          <IssMapInner
            ref={mapHandleRef}
            position={position ? { lat: position.lat, lon: position.lon } : null}
            trail={trail}
            solar={position ? { lat: position.solarLat, lon: position.solarLon } : null}
            follow={following}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
          />
        ) : (
          <Globe3D
            ref={globeHandleRef}
            position={position ? { lat: position.lat, lon: position.lon, altitude: position.altitude } : null}
            trail={trail}
            solar={position ? { lat: position.solarLat, lon: position.solarLon } : null}
            follow={following}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
            onViewCenterChange={setViewCenter}
          />
        )}

        <CornerFrame />

        {viewMode === "2d" && position && (
          <div className="pointer-events-none absolute bottom-3 left-3 rounded-lg bg-black/60 px-2.5 py-1.5 font-mono text-xs tabular-nums text-text backdrop-blur-sm">
            {formatCoord(position.lat, position.lon)}
          </div>
        )}

        {viewMode === "3d" && viewCenter && (
          <div className="pointer-events-none absolute bottom-3 left-3 rounded-lg bg-black/60 px-2.5 py-1.5 backdrop-blur-sm">
            <p className="text-[10px] tracking-wide text-text-secondary uppercase">View center</p>
            <p className="font-mono text-xs tabular-nums text-text">
              {formatCoord(viewCenter.lat, viewCenter.lon)}
            </p>
          </div>
        )}

        {viewMode === "2d" ? (
          <div className="absolute bottom-3 right-3">
            <PillButton
              variant={following ? "primary" : "secondary"}
              onClick={handleRecenter}
              aria-label="Recenter on ISS"
            >
              <LocateFixed size={16} aria-hidden="true" />
            </PillButton>
          </div>
        ) : (
          <div className="absolute bottom-3 right-3 flex gap-1.5">
            <PillButton aria-label="Zoom out" onClick={() => globeHandleRef.current?.zoomOut()}>
              <ZoomOut size={16} aria-hidden="true" />
            </PillButton>
            <PillButton aria-label="Zoom in" onClick={() => globeHandleRef.current?.zoomIn()}>
              <ZoomIn size={16} aria-hidden="true" />
            </PillButton>
            <PillButton
              variant={following ? "primary" : "secondary"}
              onClick={handleRecenter}
              aria-label="Recenter on ISS"
            >
              <LocateFixed size={16} aria-hidden="true" />
            </PillButton>
          </div>
        )}
      </div>

      {viewMode === "3d" && selectedLocation && (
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

      {position && (
        <>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <StatCard icon={Gauge} label="Altitude (km)" value={position.altitude.toFixed(1)} />
            <StatCard icon={Zap} label="Velocity (km/h)" value={position.velocity.toFixed(0)} />
            <StatCard
              icon={position.visibility === "daylight" ? Sun : Moon}
              label="Visibility"
              value={position.visibility === "daylight" ? "Day" : "Night"}
            />
          </div>

          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <div className="rounded-2xl border-[0.5px] border-border bg-card p-5">
              <div className="flex items-center gap-2 text-text-secondary">
                <MapPin size={16} aria-hidden="true" />
                <span className="text-xs font-medium tracking-wide uppercase">Location</span>
              </div>
              <p className="mt-2 text-base text-text">{location ?? "Locating…"}</p>
            </div>

            <div className="rounded-2xl border-[0.5px] border-border bg-card p-5">
              <div className="flex items-center gap-2 text-text-secondary">
                <Orbit size={16} aria-hidden="true" />
                <span className="text-xs font-medium tracking-wide uppercase">Orbital Data</span>
              </div>
              <dl className="mt-3 space-y-1.5 text-sm">
                <div className="flex justify-between">
                  <dt className="text-text-secondary">Coverage footprint</dt>
                  <dd className="font-mono tabular-nums text-text">{position.footprint.toFixed(0)} km</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-text-secondary">Solar latitude</dt>
                  <dd className="font-mono tabular-nums text-text">{position.solarLat.toFixed(2)}°</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-text-secondary">Solar longitude</dt>
                  <dd className="font-mono tabular-nums text-text">{position.solarLon.toFixed(2)}°</dd>
                </div>
              </dl>
            </div>
          </div>

          <div className="mt-4">
            <IssFunFact />
          </div>

          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <VisiblePasses />
            <TonightSky />
          </div>
        </>
      )}

      {viewMode === "3d" && (
        <div className="mt-6">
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
        </div>
      )}

      <p className="mt-6 text-center text-xs text-text-tertiary">
        {viewMode === "2d"
          ? "Dashed line marks the day/night terminator · Land outlines © Natural Earth, via world-atlas"
          : "Land outlines © Natural Earth, via world-atlas"}
      </p>
    </div>
  );
}

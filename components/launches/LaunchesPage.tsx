"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { RotateCw, Rocket, MapPin } from "lucide-react";
import type { LaunchEvent } from "@/types";
import { fetchLaunches } from "@/lib/api";
import { getCachedJSON, setCachedJSON } from "@/lib/storage";
import { countdownTo, formatDisplayDate } from "@/lib/dates";
import PageHeader from "@/components/ui/PageHeader";
import PillButton from "@/components/ui/PillButton";
import ErrorState from "@/components/ui/ErrorState";
import EmptyState from "@/components/ui/EmptyState";
import Skeleton from "@/components/ui/Skeleton";

const CACHE_KEY = "astrova_launches_cache";
const CACHE_TTL_MS = 15 * 60 * 1000;

function statusTone(statusName: string): string {
  const s = statusName.toLowerCase();
  if (s.includes("go") || s.includes("success")) return "text-accent border-accent-border bg-accent-dim";
  if (s.includes("hold") || s.includes("tbd") || s.includes("tbc")) return "text-text-secondary border-border bg-elevated";
  if (s.includes("fail") || s.includes("abort")) return "text-red-400 border-red-900/50 bg-red-950/30";
  return "text-text-secondary border-border bg-elevated";
}

function NextLaunchHero({ launch, now }: { launch: LaunchEvent; now: number }) {
  return (
    <div className="mb-6 rounded-2xl border-[0.5px] border-accent-border bg-accent-dim p-6">
      <div className="flex items-center gap-2 text-accent">
        <Rocket size={16} aria-hidden="true" />
        <span className="text-xs font-medium tracking-wide uppercase">Next launch</span>
      </div>
      <p className="mt-2 text-xl font-semibold tracking-tight text-text">{launch.name}</p>
      <p className="mt-1 text-sm text-text-secondary">
        {launch.rocketName} · {launch.provider}
      </p>
      <p className="mt-4 font-mono text-3xl font-semibold tabular-nums text-accent">
        T&minus; {countdownTo(launch.net, now)}
      </p>
      <p className="mt-1 text-xs text-text-tertiary">{formatDisplayDate(launch.net.slice(0, 10))}</p>
    </div>
  );
}

function LaunchCard({ launch, now }: { launch: LaunchEvent; now: number }) {
  const [imgError, setImgError] = useState(false);

  return (
    <div className="flex gap-3 rounded-2xl border-[0.5px] border-border bg-card p-4">
      <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-elevated">
        {typeof launch.image === "string" && launch.image.length > 0 && !imgError ? (
          <Image
            src={launch.image}
            alt=""
            fill
            sizes="56px"
            className="object-cover"
            onError={() => setImgError(true)}
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <Rocket size={20} className="text-text-tertiary" aria-hidden="true" />
          </div>
        )}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <p className="min-w-0 truncate text-sm font-medium text-text">{launch.name}</p>
          <span
            className={`shrink-0 rounded-full border-[0.5px] px-2 py-0.5 text-[10px] font-medium whitespace-nowrap ${statusTone(launch.statusName)}`}
          >
            {launch.statusName}
          </span>
        </div>
        <p className="mt-0.5 text-xs text-text-secondary">{launch.rocketName}</p>
        <div className="mt-1.5 flex items-center gap-1 text-xs text-text-tertiary">
          <MapPin size={11} className="shrink-0" aria-hidden="true" />
          <span className="truncate">{launch.padName}, {launch.locationName}</span>
        </div>
        <p className="mt-1.5 font-mono text-xs tabular-nums text-text-secondary">
          T&minus; {countdownTo(launch.net, now)}
        </p>
      </div>
    </div>
  );
}

export default function LaunchesPage() {
  const [launches, setLaunches] = useState<LaunchEvent[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [now, setNow] = useState(() => Date.now());

  const load = useCallback(async (bypassCache = false) => {
    if (!bypassCache) {
      const cached = getCachedJSON<LaunchEvent[]>(CACHE_KEY, CACHE_TTL_MS);
      if (cached) {
        setLaunches(cached);
        setLoading(false);
        return;
      }
    }
    setLoading(true);
    setError(null);
    try {
      const data = await fetchLaunches();
      setCachedJSON(CACHE_KEY, data);
      setLaunches(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load the launch schedule.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    const interval = setInterval(() => setNow(Date.now()), 60000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="mx-auto max-w-[1100px] px-4 py-8 lg:py-12">
      <PageHeader
        label="Upcoming"
        title="Launch Schedule"
        action={
          <PillButton aria-label="Refresh launches" onClick={() => load(true)} disabled={loading}>
            <RotateCw size={16} aria-hidden="true" className={loading ? "animate-spin" : ""} />
          </PillButton>
        }
      />

      {error && !launches && <ErrorState message={error} onRetry={() => load(true)} />}

      {loading && !launches && (
        <div className="space-y-3">
          <Skeleton className="h-40 w-full" />
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-[88px] w-full" />
          ))}
        </div>
      )}

      {!loading && !error && launches && launches.length === 0 && (
        <EmptyState icon={Rocket} message="No upcoming launches found." />
      )}

      {launches && launches.length > 0 && (
        <>
          <NextLaunchHero launch={launches[0]} now={now} />
          <div className="space-y-3">
            {launches.slice(1).map((l) => (
              <LaunchCard key={l.id} launch={l} now={now} />
            ))}
          </div>
        </>
      )}

      <p className="mt-6 text-center text-xs text-text-tertiary">
        Launch data via The Space Devs&apos; Launch Library
      </p>
    </div>
  );
}

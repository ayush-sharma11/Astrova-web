"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Rocket, ChevronRight } from "lucide-react";
import type { LaunchEvent } from "@/types";
import { fetchLaunches } from "@/lib/api";
import { getCachedJSON, setCachedJSON } from "@/lib/storage";
import { countdownTo } from "@/lib/dates";

const CACHE_KEY = "astrova_launches_cache";
const CACHE_TTL_MS = 15 * 60 * 1000;

export default function NextLaunchCard() {
  const [launch, setLaunch] = useState<LaunchEvent | null | undefined>(undefined);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const cached = getCachedJSON<LaunchEvent[]>(CACHE_KEY, CACHE_TTL_MS);
    if (cached) {
      setLaunch(cached[0] ?? null);
      return;
    }
    fetchLaunches()
      .then((data) => {
        setCachedJSON(CACHE_KEY, data);
        setLaunch(data[0] ?? null);
      })
      .catch(() => setLaunch(null));
  }, []);

  useEffect(() => {
    const interval = setInterval(() => setNow(Date.now()), 60000);
    return () => clearInterval(interval);
  }, []);

  if (!launch) return null;

  return (
    <Link
      href="/launches"
      className="mt-6 flex items-center gap-3 rounded-2xl border-[0.5px] border-border bg-card p-4 transition-colors hover:border-accent-border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
    >
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent-dim text-accent">
        <Rocket size={16} aria-hidden="true" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-xs font-medium tracking-wide text-text-secondary uppercase">Next launch</p>
        <p className="truncate text-sm font-medium text-text">{launch.name}</p>
      </div>
      <p className="shrink-0 font-mono text-sm font-semibold tabular-nums text-accent">
        T&minus; {countdownTo(launch.net, now)}
      </p>
      <ChevronRight size={16} className="shrink-0 text-text-tertiary" aria-hidden="true" />
    </Link>
  );
}

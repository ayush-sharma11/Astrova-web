"use client";

import { useState } from "react";
import { Moon, Sparkle } from "lucide-react";
import { getMoonPhase } from "@/lib/moonPhase";
import { getActiveMeteorShowers, getNextMeteorShower } from "@/lib/meteorShowers";

function formatMonthDay(monthDay: string): string {
  const [month, day] = monthDay.split("-").map(Number);
  return new Date(Date.UTC(2000, month - 1, day)).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}

export default function TonightSky() {
  const [now] = useState(() => new Date());
  const moon = getMoonPhase(now);
  const activeShowers = getActiveMeteorShowers(now);

  return (
    <div className="rounded-2xl border-[0.5px] border-border bg-card p-5">
      <div className="flex items-center gap-2 text-text-secondary">
        <Moon size={16} aria-hidden="true" />
        <span className="text-xs font-medium tracking-wide uppercase">Tonight&apos;s Sky</span>
      </div>

      <div className="mt-3 flex items-center gap-3">
        <span className="text-3xl" aria-hidden="true">{moon.emoji}</span>
        <div>
          <p className="text-sm font-medium text-text">{moon.name}</p>
          <p className="font-mono text-xs tabular-nums text-text-secondary">
            {moon.illuminationPercent}% illuminated
          </p>
        </div>
      </div>

      <div className="mt-4 border-t-[0.5px] border-border pt-4">
        {activeShowers.length > 0 ? (
          activeShowers.map((shower) => (
            <div key={shower.name} className="flex items-start gap-2">
              <Sparkle size={15} className="mt-0.5 shrink-0 text-accent" aria-hidden="true" />
              <p className="text-sm text-text-secondary">
                <span className="font-medium text-text">{shower.name}</span> are active now, peaking{" "}
                {formatMonthDay(shower.peak)} — up to {shower.zhr}/hr from the {shower.radiant} direction
                under dark skies.
              </p>
            </div>
          ))
        ) : (
          (() => {
            const { shower, daysUntil } = getNextMeteorShower(now);
            return (
              <div className="flex items-start gap-2">
                <Sparkle size={15} className="mt-0.5 shrink-0 text-text-tertiary" aria-hidden="true" />
                <p className="text-sm text-text-secondary">
                  No meteor shower active tonight. Next up: <span className="font-medium text-text">{shower.name}</span>{" "}
                  in {daysUntil} day{daysUntil !== 1 ? "s" : ""}, peaking {formatMonthDay(shower.peak)}.
                </p>
              </div>
            );
          })()
        )}
      </div>
    </div>
  );
}

"use client";

import { useState } from "react";
import { History } from "lucide-react";
import { SPACE_HISTORY, getSpaceHistoryForDate } from "@/lib/spaceHistory";

function dayOfYear(date: Date): number {
  const start = Date.UTC(date.getUTCFullYear(), 0, 1);
  return Math.floor((date.getTime() - start) / 86400000);
}

function formatMonthDay(monthDay: string): string {
  const [month, day] = monthDay.split("-").map(Number);
  return new Date(Date.UTC(2000, month - 1, day)).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });
}

export default function SpaceHistoryCard() {
  const [now] = useState(() => new Date());
  const todaysEvents = getSpaceHistoryForDate(now);
  const isToday = todaysEvents.length > 0;
  const event = isToday ? todaysEvents[0] : SPACE_HISTORY[dayOfYear(now) % SPACE_HISTORY.length];

  return (
    <div className="rounded-2xl border-[0.5px] border-border bg-card p-5">
      <div className="flex items-center gap-2 text-text-secondary">
        <History size={16} aria-hidden="true" />
        <span className="text-xs font-medium tracking-wide uppercase">
          {isToday ? "On this day" : "Space history"}
        </span>
      </div>
      <p className="mt-2 text-sm font-medium text-text">
        {event.title} <span className="font-mono text-text-secondary">· {event.year}</span>
      </p>
      {!isToday && (
        <p className="mt-0.5 text-xs text-text-tertiary">{formatMonthDay(event.monthDay)}</p>
      )}
      <p className="mt-2 text-sm text-text-secondary">{event.description}</p>
    </div>
  );
}

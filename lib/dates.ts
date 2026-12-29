export const APOD_MIN_DATE = "1995-06-16";

function toUTCDate(dateStr: string): Date {
  return new Date(`${dateStr}T12:00:00Z`);
}

function toDateStr(d: Date): string {
  return d.toISOString().slice(0, 10);
}

export function todayUTC(): string {
  return toDateStr(new Date());
}

export function yesterdayUTC(): string {
  return addDaysUTC(todayUTC(), -1);
}

export function addDaysUTC(dateStr: string, delta: number): string {
  const d = toUTCDate(dateStr);
  d.setUTCDate(d.getUTCDate() + delta);
  return toDateStr(d);
}

export function isValidApodDate(dateStr: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(dateStr) && !Number.isNaN(toUTCDate(dateStr).getTime());
}

export function clampApodDate(dateStr: string): string {
  if (!isValidApodDate(dateStr)) return todayUTC();
  if (dateStr < APOD_MIN_DATE) return APOD_MIN_DATE;
  if (dateStr > todayUTC()) return todayUTC();
  return dateStr;
}

export function randomApodDate(): string {
  const min = toUTCDate(APOD_MIN_DATE).getTime();
  const max = toUTCDate(yesterdayUTC()).getTime();
  const randomTime = min + Math.random() * (max - min);
  return toDateStr(new Date(randomTime));
}

export function formatDisplayDate(dateStr: string): string {
  return toUTCDate(dateStr).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });
}

/** "3d 4h", "2h 15m", "45m", or "Now" for a future ISO timestamp relative to now. Negative/past returns "Now". */
export function countdownTo(iso: string, now: number = Date.now()): string {
  const diffMs = new Date(iso).getTime() - now;
  if (diffMs <= 0) return "Now";
  const totalMin = Math.floor(diffMs / 60000);
  const days = Math.floor(totalMin / 1440);
  const hours = Math.floor((totalMin % 1440) / 60);
  const minutes = totalMin % 60;
  if (days > 0) return `${days}d ${hours}h`;
  if (hours > 0) return `${hours}h ${minutes}m`;
  return `${minutes}m`;
}

export function relativeTime(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const diffSec = Math.round(diffMs / 1000);
  if (diffSec < 60) return "just now";
  const diffMin = Math.round(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.round(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.round(diffHr / 24);
  if (diffDay < 30) return `${diffDay}d ago`;
  const diffMonth = Math.round(diffDay / 30);
  if (diffMonth < 12) return `${diffMonth}mo ago`;
  return `${Math.round(diffMonth / 12)}y ago`;
}

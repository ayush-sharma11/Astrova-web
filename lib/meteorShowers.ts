export interface MeteorShower {
  name: string;
  /** "MM-DD", approximate and recurring yearly (none of these wrap across Dec 31 -> Jan 1). */
  activeStart: string;
  activeEnd: string;
  peak: string;
  zhr: number;
  radiant: string;
}

export const METEOR_SHOWERS: MeteorShower[] = [
  { name: "Quadrantids", activeStart: "01-01", activeEnd: "01-05", peak: "01-03", zhr: 110, radiant: "Boötes" },
  { name: "Lyrids", activeStart: "04-16", activeEnd: "04-25", peak: "04-22", zhr: 18, radiant: "Lyra" },
  { name: "Eta Aquariids", activeStart: "04-19", activeEnd: "05-28", peak: "05-05", zhr: 50, radiant: "Aquarius" },
  { name: "Perseids", activeStart: "07-17", activeEnd: "08-24", peak: "08-12", zhr: 100, radiant: "Perseus" },
  { name: "Orionids", activeStart: "10-02", activeEnd: "11-07", peak: "10-21", zhr: 20, radiant: "Orion" },
  { name: "Leonids", activeStart: "11-06", activeEnd: "11-30", peak: "11-17", zhr: 15, radiant: "Leo" },
  { name: "Geminids", activeStart: "12-04", activeEnd: "12-17", peak: "12-14", zhr: 150, radiant: "Gemini" },
  { name: "Ursids", activeStart: "12-17", activeEnd: "12-26", peak: "12-22", zhr: 10, radiant: "Ursa Minor" },
];

function monthDay(date: Date): string {
  return `${String(date.getUTCMonth() + 1).padStart(2, "0")}-${String(date.getUTCDate()).padStart(2, "0")}`;
}

/** Showers currently within their active window. */
export function getActiveMeteorShowers(date: Date = new Date()): MeteorShower[] {
  const md = monthDay(date);
  return METEOR_SHOWERS.filter((s) => md >= s.activeStart && md <= s.activeEnd);
}

/** The next shower to start, wrapping to next year if none remain in this one. */
export function getNextMeteorShower(date: Date = new Date()): { shower: MeteorShower; daysUntil: number } {
  const startOfYear = Date.UTC(date.getUTCFullYear(), 0, 1);
  const dayOfYear = Math.floor((date.getTime() - startOfYear) / 86400000);

  function dayOfYearFor(md: string): number {
    const [m, d] = md.split("-").map(Number);
    return Math.floor((Date.UTC(2001, m - 1, d) - Date.UTC(2001, 0, 1)) / 86400000);
  }

  let best: { shower: MeteorShower; daysUntil: number } | null = null;
  for (const shower of METEOR_SHOWERS) {
    const startDoy = dayOfYearFor(shower.activeStart);
    let daysUntil = startDoy - dayOfYear;
    if (daysUntil < 0) daysUntil += 365;
    if (!best || daysUntil < best.daysUntil) best = { shower, daysUntil };
  }
  return best!;
}

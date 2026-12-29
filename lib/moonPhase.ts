// Known new moon reference epoch and the synodic (new-moon-to-new-moon) period.
const KNOWN_NEW_MOON_MS = Date.UTC(2000, 0, 6, 18, 14);
const SYNODIC_MONTH_DAYS = 29.530588853;

export interface MoonPhase {
  name: string;
  emoji: string;
  illuminationPercent: number;
}

const PHASES: { max: number; name: string; emoji: string }[] = [
  { max: 0.02, name: "New Moon", emoji: "\u{1F311}" },
  { max: 0.24, name: "Waxing Crescent", emoji: "\u{1F312}" },
  { max: 0.26, name: "First Quarter", emoji: "\u{1F313}" },
  { max: 0.49, name: "Waxing Gibbous", emoji: "\u{1F314}" },
  { max: 0.51, name: "Full Moon", emoji: "\u{1F315}" },
  { max: 0.74, name: "Waning Gibbous", emoji: "\u{1F316}" },
  { max: 0.76, name: "Last Quarter", emoji: "\u{1F317}" },
  { max: 0.98, name: "Waning Crescent", emoji: "\u{1F318}" },
  { max: 1.01, name: "New Moon", emoji: "\u{1F311}" },
];

export function getMoonPhase(date: Date = new Date()): MoonPhase {
  const daysSinceNew = (date.getTime() - KNOWN_NEW_MOON_MS) / 86400000;
  const fraction = ((daysSinceNew % SYNODIC_MONTH_DAYS) + SYNODIC_MONTH_DAYS) / SYNODIC_MONTH_DAYS % 1;
  const { name, emoji } = PHASES.find((p) => fraction <= p.max) ?? PHASES[PHASES.length - 1];
  const illuminationPercent = Math.round((1 - Math.cos(2 * Math.PI * fraction)) / 2 * 100);
  return { name, emoji, illuminationPercent };
}

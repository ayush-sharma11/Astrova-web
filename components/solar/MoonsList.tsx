import { MOONS } from "@/lib/moons";

const PLANET_ORDER = ["earth", "mars", "jupiter", "saturn", "uranus", "neptune"];

function formatDiscovered(year: number): string {
  if (year < 0) return "Known since antiquity";
  return `Discovered ${year}`;
}

function formatOrbit(orbitDays: number): string {
  const abs = Math.abs(orbitDays);
  const text = abs < 1 ? `${(abs * 24).toFixed(1)}h` : `${abs.toFixed(abs < 10 ? 2 : 0)}d`;
  return orbitDays < 0 ? `${text} orbit (retrograde)` : `${text} orbit`;
}

export default function MoonsList() {
  const groups = PLANET_ORDER.map((slug) => ({
    parentName: MOONS.find((m) => m.parentSlug === slug)?.parentName ?? slug,
    moons: MOONS.filter((m) => m.parentSlug === slug),
  })).filter((g) => g.moons.length > 0);

  return (
    <div className="space-y-6">
      {groups.map((group) => (
        <div key={group.parentName}>
          <h2 className="text-xs font-medium tracking-wide text-accent uppercase">
            Moons of {group.parentName}
          </h2>
          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {group.moons.map((moon) => (
              <div
                key={moon.slug}
                className="flex gap-3 rounded-2xl border-[0.5px] border-border bg-card p-4"
              >
                <span
                  className="mt-0.5 h-10 w-10 shrink-0 rounded-full"
                  style={{ backgroundColor: moon.color }}
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <p className="font-medium text-text">{moon.name}</p>
                  <p className="mt-0.5 font-mono text-xs tabular-nums text-text-secondary">
                    {moon.radiusKm.toLocaleString()} km radius · {formatOrbit(moon.orbitDays)}
                  </p>
                  <p className="mt-1 text-xs text-text-tertiary">{formatDiscovered(moon.discoveredYear)}</p>
                  <p className="mt-2 text-sm text-text-secondary">{moon.fact}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

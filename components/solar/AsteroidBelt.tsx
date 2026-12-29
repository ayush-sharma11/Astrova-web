import { ASTEROIDS } from "@/lib/asteroids";

export default function AsteroidBelt() {
  return (
    <div className="space-y-4">
      <p className="text-sm text-text-secondary">
        A ring of rocky debris between Mars and Jupiter, roughly 2.2 to 3.2 AU from the Sun.
        It holds millions of objects, but their combined mass is still less than the Moon&apos;s.
        Ceres, the belt&apos;s only dwarf planet, has its own tab.
      </p>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {ASTEROIDS.map((a) => (
          <div key={a.slug} className="flex gap-3 rounded-2xl border-[0.5px] border-border bg-card p-4">
            <span
              className="mt-0.5 h-10 w-10 shrink-0 rounded-full"
              style={{ backgroundColor: a.color }}
              aria-hidden="true"
            />
            <div className="min-w-0">
              <p className="font-medium text-text">{a.name}</p>
              <p className="mt-0.5 font-mono text-xs tabular-nums text-text-secondary">
                {a.radiusKm.toLocaleString()} km radius · {a.distanceAU} AU · {a.orbitYears}y orbit
              </p>
              <p className="mt-1 text-xs text-text-tertiary">Discovered {a.discoveredYear}</p>
              <p className="mt-2 text-sm text-text-secondary">{a.fact}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

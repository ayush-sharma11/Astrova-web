import { COMETS } from "@/lib/comets";

function formatDiscovered(year: number): string {
  return year < 0 ? `known since ${Math.abs(year)} BC` : `discovered ${year}`;
}

export default function CometsKuiperBelt() {
  return (
    <div className="space-y-4">
      <p className="text-sm text-text-secondary">
        Icy leftovers from the solar system&apos;s formation. Comets swing in from the far
        reaches on long elliptical orbits, while Kuiper Belt objects drift in a cold ring
        beyond Neptune, past 30 AU.
      </p>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {COMETS.map((c) => (
          <div key={c.slug} className="flex gap-3 rounded-2xl border-[0.5px] border-border bg-card p-4">
            <span
              className="mt-0.5 h-10 w-10 shrink-0 rounded-full"
              style={{ backgroundColor: c.color }}
              aria-hidden="true"
            />
            <div className="min-w-0">
              <p className="font-medium text-text">{c.name}</p>
              <p className="mt-0.5 text-xs text-text-tertiary">{c.category}</p>
              <p className="mt-1 font-mono text-xs tabular-nums text-text-secondary">
                {c.radiusKm.toLocaleString()} km radius · {c.distanceLabel} · {c.orbitYears.toLocaleString()}y orbit
              </p>
              <p className="mt-1 text-xs text-text-tertiary">{formatDiscovered(c.discoveredYear)}</p>
              <p className="mt-2 text-sm text-text-secondary">{c.fact}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

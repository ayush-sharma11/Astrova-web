import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { DWARF_PLANETS } from "@/lib/dwarfPlanets";
import PlanetThumb from "./PlanetThumb";

export default function DwarfPlanetsList() {
  return (
    <div className="space-y-3">
      <p className="text-sm text-text-secondary">
        Smaller bodies massive enough to be round, but that haven&apos;t cleared their orbital
        neighborhood — so they don&apos;t count as full planets.
      </p>
      <ul className="space-y-2">
        {DWARF_PLANETS.map((p) => (
          <li key={p.slug}>
            <Link
              href={`/solar/${p.slug}`}
              className="flex items-center gap-4 rounded-2xl border-[0.5px] border-border bg-card p-3 transition-colors hover:border-accent-border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <span className="w-5 shrink-0 font-mono text-xs tabular-nums text-text-tertiary">
                {String(p.order).padStart(2, "0")}
              </span>
              <PlanetThumb planet={p} size={48} />
              <div className="min-w-0 flex-1">
                <p className="font-medium text-text">{p.name}</p>
                <div className="mt-0.5 flex flex-wrap gap-x-4 font-mono text-xs tabular-nums text-text-secondary">
                  <span>
                    {p.moonCount} moon{p.moonCount !== 1 ? "s" : ""}
                  </span>
                  <span>discovered {p.discoveredYear}</span>
                  <span>{p.radiusKm.toLocaleString()} km</span>
                </div>
              </div>
              <ChevronRight size={18} className="shrink-0 text-text-tertiary" aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

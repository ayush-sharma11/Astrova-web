import { MISSIONS } from "@/lib/missions";

export default function MissionTimeline() {
  return (
    <div className="rounded-2xl border-[0.5px] border-border bg-card p-5">
      <ol>
        {MISSIONS.map((m, i) => (
          <li key={`${m.year}-${m.name}`} className="flex gap-4">
            <div className="flex flex-col items-center">
              <span
                className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: m.color }}
                aria-hidden="true"
              />
              {i < MISSIONS.length - 1 && <span className="w-px flex-1 bg-border" aria-hidden="true" />}
            </div>
            <div className="pb-6">
              <p className="font-mono text-xs tabular-nums text-accent">{m.year}</p>
              <p className="mt-0.5 font-medium text-text">
                {m.name} <span className="font-normal text-text-secondary">→ {m.targetName}</span>
              </p>
              <p className="mt-1 text-sm text-text-secondary">{m.note}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}

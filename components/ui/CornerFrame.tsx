const CORNERS = [
  "left-2.5 top-2.5 border-l border-t",
  "right-2.5 top-2.5 border-r border-t",
  "left-2.5 bottom-2.5 border-l border-b",
  "right-2.5 bottom-2.5 border-r border-b",
] as const;

export default function CornerFrame() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-10">
      {CORNERS.map((pos) => (
        <span
          key={pos}
          className={`absolute h-3.5 w-3.5 border-accent/60 ${pos}`}
        />
      ))}
    </div>
  );
}

export default function Skeleton({ className = "" }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`shimmer relative overflow-hidden rounded-xl bg-elevated ${className}`}
    />
  );
}

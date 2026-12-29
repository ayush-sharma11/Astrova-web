import type { LucideIcon } from "lucide-react";

export default function EmptyState({
  icon: Icon,
  message,
}: {
  icon: LucideIcon;
  message: string;
}) {
  return (
    <div className="flex flex-col items-center gap-4 rounded-2xl border-[0.5px] border-border bg-card px-6 py-16 text-center">
      <Icon size={28} className="text-text-tertiary" aria-hidden="true" />
      <p className="text-sm text-text-secondary">{message}</p>
    </div>
  );
}

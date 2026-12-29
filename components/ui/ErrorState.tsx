import { AlertTriangle } from "lucide-react";
import PillButton from "./PillButton";

export default function ErrorState({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div className="flex flex-col items-center gap-4 rounded-2xl border-[0.5px] border-border bg-card px-6 py-12 text-center">
      <AlertTriangle size={28} className="text-accent" aria-hidden="true" />
      <p className="max-w-sm text-sm text-text-secondary">{message}</p>
      {onRetry && (
        <PillButton variant="secondary" onClick={onRetry}>
          Retry
        </PillButton>
      )}
    </div>
  );
}

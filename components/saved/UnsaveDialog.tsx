"use client";

import { useEffect, useRef } from "react";
import { Bookmark } from "lucide-react";
import PillButton from "@/components/ui/PillButton";

export default function UnsaveDialog({
  title,
  onCancel,
  onConfirm,
}: {
  title: string;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  const cancelRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    cancelRef.current?.focus();
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onCancel();
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [onCancel]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Remove saved item"
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 px-4"
      onClick={onCancel}
    >
      <div
        className="w-full max-w-sm rounded-2xl border-[0.5px] border-border bg-elevated p-6 text-center"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-accent-dim">
          <Bookmark size={22} className="text-accent" aria-hidden="true" />
        </div>
        <h2 className="mt-4 text-base font-semibold text-text">Remove from Saved?</h2>
        <p className="mt-1.5 text-sm text-text-secondary">{title}</p>
        <div className="mt-6 flex justify-center gap-2">
          <PillButton ref={cancelRef} variant="secondary" onClick={onCancel}>
            Cancel
          </PillButton>
          <PillButton variant="primary" onClick={onConfirm}>
            Remove
          </PillButton>
        </div>
      </div>
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { X, Maximize2, Share2, BookmarkX, ImageOff } from "lucide-react";
import type { SavedAPOD } from "@/types";
import { formatDisplayDate } from "@/lib/dates";
import { toEmbedUrl } from "@/lib/embed";
import PillButton from "@/components/ui/PillButton";
import UnsaveDialog from "./UnsaveDialog";

export default function SavedDetailModal({
  apod,
  onClose,
  onUnsave,
}: {
  apod: SavedAPOD;
  onClose: () => void;
  onUnsave: (date: string) => void;
}) {
  const [copied, setCopied] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" && !confirming) onClose();
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [onClose, confirming]);

  async function handleShare() {
    const shareUrl = `${window.location.origin}/?date=${apod.date}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: apod.title, url: shareUrl });
      } catch {
        // user dismissed the share sheet
      }
      return;
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // clipboard unavailable
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={apod.title}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border-[0.5px] border-border bg-card"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b-[0.5px] border-border p-4">
          <p className="text-sm text-text-secondary">Saved {formatDisplayDate(new Date(apod.savedAt).toISOString().slice(0, 10))}</p>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-full p-1.5 text-text-secondary hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <div className="p-5">
          {apod.media_type === "video" ? (
            <div className="aspect-video w-full overflow-hidden rounded-xl bg-elevated">
              <iframe
                src={toEmbedUrl(apod.url)}
                title={apod.title}
                className="h-full w-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          ) : (
            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl bg-elevated">
              {imgError ? (
                <div className="flex h-full w-full items-center justify-center">
                  <ImageOff size={28} className="text-text-tertiary" aria-hidden="true" />
                </div>
              ) : (
                <Image
                  src={apod.url}
                  alt={apod.title}
                  fill
                  sizes="640px"
                  className="object-cover"
                  onError={() => setImgError(true)}
                />
              )}
            </div>
          )}

          <h2 className="mt-4 text-xl font-semibold tracking-tight text-text">{apod.title}</h2>
          <p className="mt-1 text-sm text-text-secondary">
            {formatDisplayDate(apod.date)}
            {apod.copyright && ` · © ${apod.copyright.trim()}`}
          </p>
          <p className="mt-4 text-sm leading-relaxed text-text-secondary">{apod.explanation}</p>

          <div className="mt-6 flex flex-wrap gap-2">
            {apod.hdurl && (
              <PillButton onClick={() => window.open(apod.hdurl!, "_blank", "noopener,noreferrer")}>
                <Maximize2 size={16} aria-hidden="true" /> View HD
              </PillButton>
            )}
            <PillButton onClick={handleShare}>
              <Share2 size={16} aria-hidden="true" /> {copied ? "Copied!" : "Share"}
            </PillButton>
            <PillButton variant="secondary" onClick={() => setConfirming(true)}>
              <BookmarkX size={16} aria-hidden="true" /> Remove
            </PillButton>
          </div>
        </div>
      </div>

      {confirming && (
        <UnsaveDialog
          title={apod.title}
          onCancel={() => setConfirming(false)}
          onConfirm={() => {
            setConfirming(false);
            onUnsave(apod.date);
          }}
        />
      )}
    </div>
  );
}

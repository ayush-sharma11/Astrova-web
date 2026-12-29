"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Bookmark, Play, ImageOff } from "lucide-react";
import type { SavedAPOD } from "@/types";
import { getSavedApods, unsaveApod, SAVED_APODS_STORAGE_KEY } from "@/lib/storage";
import { formatDisplayDate } from "@/lib/dates";
import PageHeader from "@/components/ui/PageHeader";
import EmptyState from "@/components/ui/EmptyState";
import SavedDetailModal from "./SavedDetailModal";

function SavedThumb({ apod }: { apod: SavedAPOD }) {
  const [imgError, setImgError] = useState(false);

  if (apod.media_type === "video") {
    return (
      <div className="flex h-full w-full items-center justify-center">
        <Play size={28} className="text-text-tertiary" aria-hidden="true" />
      </div>
    );
  }

  if (imgError) {
    return (
      <div className="flex h-full w-full items-center justify-center">
        <ImageOff size={28} className="text-text-tertiary" aria-hidden="true" />
      </div>
    );
  }

  return (
    <Image
      src={apod.url}
      alt={apod.title}
      fill
      sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
      className="object-cover"
      onError={() => setImgError(true)}
    />
  );
}

export default function SavedPage() {
  const [saved, setSaved] = useState<SavedAPOD[]>([]);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  useEffect(() => {
    setSaved(getSavedApods());
    function onStorage(e: StorageEvent) {
      if (e.key === SAVED_APODS_STORAGE_KEY || e.key === null) setSaved(getSavedApods());
    }
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  function handleUnsave(date: string) {
    setSaved(unsaveApod(date));
    setSelectedDate(null);
  }

  const selected = saved.find((a) => a.date === selectedDate) ?? null;

  return (
    <div className="mx-auto max-w-[1100px] px-4 py-8 lg:py-12">
      <PageHeader label="Your Collection" title="Saved" />

      {saved.length === 0 ? (
        <EmptyState icon={Bookmark} message="Nothing saved yet." />
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {saved.map((apod) => (
            <button
              key={apod.date}
              type="button"
              onClick={() => setSelectedDate(apod.date)}
              className="flex flex-col overflow-hidden rounded-2xl border-[0.5px] border-border bg-card text-left transition-colors hover:border-accent-border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <div className="relative aspect-[16/9] w-full bg-elevated">
                <SavedThumb apod={apod} />
              </div>
              <div className="p-4">
                <p className="text-xs text-text-tertiary">{formatDisplayDate(apod.date)}</p>
                <h2 className="mt-1 line-clamp-2 text-sm font-semibold tracking-tight text-text">
                  {apod.title}
                </h2>
                <p className="mt-2 text-xs text-text-secondary">
                  Saved {formatDisplayDate(new Date(apod.savedAt).toISOString().slice(0, 10))}
                </p>
              </div>
            </button>
          ))}
        </div>
      )}

      {selected && (
        <SavedDetailModal
          apod={selected}
          onClose={() => setSelectedDate(null)}
          onUnsave={handleUnsave}
        />
      )}
    </div>
  );
}

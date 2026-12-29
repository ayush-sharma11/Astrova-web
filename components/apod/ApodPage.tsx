"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import {
  ChevronLeft,
  ChevronRight,
  Shuffle,
  Maximize2,
  Share2,
  Bookmark,
  BookmarkCheck,
  ImageOff,
} from "lucide-react";
import type { APOD } from "@/types";
import {
  APOD_MIN_DATE,
  addDaysUTC,
  formatDisplayDate,
  randomApodDate,
  todayUTC,
} from "@/lib/dates";
import { fetchApod, fetchSpaceImageFallback } from "@/lib/api";
import { getCachedApod, setCachedApod, isApodSaved, saveApod, unsaveApod } from "@/lib/storage";
import { toEmbedUrl } from "@/lib/embed";
import PageHeader from "@/components/ui/PageHeader";
import PillButton from "@/components/ui/PillButton";
import Skeleton from "@/components/ui/Skeleton";
import CornerFrame from "@/components/ui/CornerFrame";
import SpaceHistoryCard from "@/components/home/SpaceHistoryCard";
import NextLaunchCard from "@/components/home/NextLaunchCard";

const EXPLANATION_PREVIEW_LEN = 240;

export default function ApodPage({ initialDate }: { initialDate: string }) {
  const router = useRouter();
  const [date, setDate] = useState(initialDate);
  const [apod, setApod] = useState<APOD | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expanded, setExpanded] = useState(false);
  const [saved, setSaved] = useState(false);
  const [copied, setCopied] = useState(false);
  const [isFallback, setIsFallback] = useState(false);
  const latestDateRef = useRef(date);
  latestDateRef.current = date;

  const loadDate = useCallback(async (d: string, background = false) => {
    const cached = getCachedApod(d);
    if (cached) {
      if (!background) {
        setApod(cached);
        setLoading(false);
        setError(null);
        setIsFallback(false);
        setSaved(isApodSaved(d));
      }
      return;
    }
    if (!background) {
      setLoading(true);
      setError(null);
    }
    try {
      const data = await fetchApod(d);
      setCachedApod(d, data);
      // Ignore stale responses: if the user has since navigated to another
      // date, a slower earlier request could otherwise overwrite newer data.
      if (!background && d === latestDateRef.current) {
        setApod(data);
        setLoading(false);
        setIsFallback(false);
        setSaved(isApodSaved(d));
      }
    } catch (e) {
      if (background || d !== latestDateRef.current) return;
      // NASA's APOD endpoint is down — fall back to its separate, keyless
      // Image Library host rather than leaving the page dead-ended. Not
      // cached: if APOD recovers, we want the real picture next time.
      try {
        const fallback = await fetchSpaceImageFallback(d);
        if (d !== latestDateRef.current) return;
        setApod({ ...fallback, media_type: "image" });
        setLoading(false);
        setError(null);
        setIsFallback(true);
        setSaved(isApodSaved(d));
      } catch {
        setApod(null);
        setLoading(false);
        setIsFallback(false);
        setError(e instanceof Error ? e.message : "Something went wrong.");
      }
    }
  }, []);

  useEffect(() => {
    setExpanded(false);
    loadDate(date);
  }, [date, loadDate]);

  useEffect(() => {
    router.replace(`/?date=${date}`, { scroll: false });
  }, [date, router]);

  useEffect(() => {
    if (loading || error) return;
    const prefetch = () => {
      const prev = addDaysUTC(date, -1);
      const next = addDaysUTC(date, 1);
      if (prev >= APOD_MIN_DATE) loadDate(prev, true);
      if (next <= todayUTC()) loadDate(next, true);
    };
    const win = window as Window & { requestIdleCallback?: (cb: () => void) => number };
    if (typeof win.requestIdleCallback === "function") {
      win.requestIdleCallback(prefetch);
    } else {
      const id = setTimeout(prefetch, 300);
      return () => clearTimeout(id);
    }
  }, [date, loading, error, loadDate]);

  const prevDisabled = loading || date <= APOD_MIN_DATE;
  const nextDisabled = loading || date >= todayUTC();
  const todayDisabled = loading || date === todayUTC();

  async function handleShare() {
    const shareUrl = `${window.location.origin}/?date=${date}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: apod?.title ?? "Astrova", url: shareUrl });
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
      // clipboard unavailable, nothing more we can do
    }
  }

  function handleToggleSave() {
    if (!apod) return;
    if (saved) {
      unsaveApod(date);
      setSaved(false);
    } else {
      saveApod(apod);
      setSaved(true);
    }
  }

  const navControls = (
    <div className="mb-6 flex items-center justify-between gap-2">
      <PillButton
        aria-label="Previous day"
        onClick={() => setDate((d) => addDaysUTC(d, -1))}
        disabled={prevDisabled}
      >
        <ChevronLeft size={16} aria-hidden="true" />
      </PillButton>
      <span className="text-sm text-text-secondary">{formatDisplayDate(date)}</span>
      <div className="flex items-center gap-2">
        <PillButton aria-label="Random date" onClick={() => setDate(randomApodDate())} disabled={loading}>
          <Shuffle size={16} aria-hidden="true" />
        </PillButton>
        <PillButton onClick={() => setDate(todayUTC())} disabled={todayDisabled}>
          Today
        </PillButton>
        <PillButton
          aria-label="Next day"
          onClick={() => setDate((d) => addDaysUTC(d, 1))}
          disabled={nextDisabled}
        >
          <ChevronRight size={16} aria-hidden="true" />
        </PillButton>
      </div>
    </div>
  );

  return (
    <div className="mx-auto max-w-[1100px] px-4 py-8 lg:py-12">
      <PageHeader label="Astronomy Picture of the Day" title="Astrova" />
      {navControls}

      {error && (
        <div className="flex flex-col items-center gap-3 rounded-2xl border-[0.5px] border-border bg-card px-6 py-16 text-center">
          <ImageOff size={28} className="text-text-tertiary" aria-hidden="true" />
          <p className="text-text">No image for {formatDisplayDate(date)}</p>
          <p className="max-w-sm text-sm text-text-secondary">{error}</p>
        </div>
      )}

      {!error && loading && (
        <div className="grid gap-8 lg:grid-cols-2 lg:items-start">
          <Skeleton className="aspect-[16/10] w-full" />
          <div className="space-y-3">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-2/3" />
          </div>
        </div>
      )}

      {!error && !loading && apod && isFallback && (
        <div className="mb-4 flex items-center gap-2 rounded-2xl border-[0.5px] border-border bg-card px-4 py-3 text-sm text-text-secondary">
          <ImageOff size={16} className="shrink-0 text-accent" aria-hidden="true" />
          NASA&apos;s Astronomy Picture of the Day is temporarily unavailable — showing an image
          from NASA&apos;s image library instead.
        </div>
      )}

      {!error && !loading && apod && (
        <div className="grid gap-8 lg:grid-cols-2 lg:items-start">
          <div key={apod.date}>
            {apod.media_type === "video" ? (
              <>
                <div className="relative aspect-video w-full overflow-hidden rounded-2xl border-[0.5px] border-border bg-card">
                  <iframe
                    src={toEmbedUrl(apod.url)}
                    title={apod.title}
                    className="h-full w-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                  <CornerFrame />
                </div>
                <div className="mt-4">
                  <h2 className="text-xl font-semibold tracking-tight text-text">{apod.title}</h2>
                  <p className="mt-1 text-sm text-text-secondary">
                    {formatDisplayDate(apod.date)}
                    {apod.copyright && ` · © ${apod.copyright.trim()}`}
                  </p>
                </div>
              </>
            ) : (
              <div className="scan-reveal relative aspect-[16/10] w-full overflow-hidden rounded-2xl border-[0.5px] border-border bg-card lg:aspect-square">
                <Image
                  src={apod.url}
                  alt={apod.title}
                  fill
                  sizes="(min-width: 1024px) 50vw, 100vw"
                  className="object-cover"
                  priority
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/10 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-5">
                  <h2 className="text-xl font-semibold tracking-tight text-white">{apod.title}</h2>
                  <p className="mt-1 text-sm text-white/70">
                    {formatDisplayDate(apod.date)}
                    {apod.copyright && ` · © ${apod.copyright.trim()}`}
                  </p>
                </div>
                <CornerFrame />
              </div>
            )}
          </div>

          <div>
            <p className="text-sm leading-relaxed text-text-secondary">
              {expanded || apod.explanation.length <= EXPLANATION_PREVIEW_LEN
                ? apod.explanation
                : `${apod.explanation.slice(0, EXPLANATION_PREVIEW_LEN).trimEnd()}…`}
            </p>
            {apod.explanation.length > EXPLANATION_PREVIEW_LEN && (
              <button
                type="button"
                onClick={() => setExpanded((v) => !v)}
                className="mt-2 text-sm font-medium text-accent hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                {expanded ? "Show less" : "Continue reading"}
              </button>
            )}

            <div className="mt-6 flex flex-wrap gap-2">
              {apod.hdurl && (
                <PillButton onClick={() => window.open(apod.hdurl!, "_blank", "noopener,noreferrer")}>
                  <Maximize2 size={16} aria-hidden="true" /> View HD
                </PillButton>
              )}
              <PillButton onClick={handleShare}>
                <Share2 size={16} aria-hidden="true" /> {copied ? "Copied!" : "Share"}
              </PillButton>
              <PillButton
                variant={saved ? "primary" : "secondary"}
                aria-pressed={saved}
                onClick={handleToggleSave}
              >
                {saved ? (
                  <BookmarkCheck size={16} aria-hidden="true" />
                ) : (
                  <Bookmark size={16} aria-hidden="true" />
                )}
                {saved ? "Saved" : "Save"}
              </PillButton>
            </div>
          </div>
        </div>
      )}

      <NextLaunchCard />

      <div className="mt-6">
        <SpaceHistoryCard />
      </div>
    </div>
  );
}

"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { RotateCw, Newspaper, ImageOff, AlertTriangle, ArrowUpRight } from "lucide-react";
import type { NewsArticle } from "@/types";
import { fetchNews } from "@/lib/api";
import { getCachedJSON, setCachedJSON } from "@/lib/storage";
import { relativeTime } from "@/lib/dates";
import PageHeader from "@/components/ui/PageHeader";
import PillButton from "@/components/ui/PillButton";
import ErrorState from "@/components/ui/ErrorState";
import EmptyState from "@/components/ui/EmptyState";
import Skeleton from "@/components/ui/Skeleton";

const CACHE_KEY = "astrova_news_cache";
const CACHE_TTL_MS = 15 * 60 * 1000;

function NewsCard({ article }: { article: NewsArticle }) {
  const [imgError, setImgError] = useState(false);

  return (
    <Link
      href={`/news/read?url=${encodeURIComponent(article.url)}`}
      aria-label={`Read: ${article.title}`}
      className="group flex flex-col overflow-hidden rounded-2xl border-[0.5px] border-border bg-card transition-colors duration-200 hover:border-accent-border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
    >
      <div className="relative aspect-[16/9] w-full overflow-hidden bg-elevated">
        {article.image_url && !imgError ? (
          <Image
            src={article.image_url}
            alt={article.title}
            fill
            sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
            className="object-cover transition-transform duration-300 group-hover:scale-105"
            onError={() => setImgError(true)}
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <ImageOff size={28} className="text-text-tertiary" aria-hidden="true" />
          </div>
        )}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/70 to-transparent" />
        <span className="absolute bottom-2.5 left-2.5 rounded-full border-[0.5px] border-accent-border bg-black/50 px-2.5 py-0.5 text-xs font-medium text-accent backdrop-blur-sm">
          {article.news_site}
        </span>
        <span className="absolute top-2.5 right-2.5 flex h-7 w-7 translate-y-1 items-center justify-center rounded-full bg-black/50 text-text opacity-0 backdrop-blur-sm transition-all duration-200 group-hover:translate-y-0 group-hover:opacity-100">
          <ArrowUpRight size={14} aria-hidden="true" />
        </span>
      </div>
      <div className="flex flex-1 flex-col p-4">
        <p className="text-xs text-text-tertiary">{relativeTime(article.published_at)}</p>
        <h2 className="mt-1.5 line-clamp-2 text-sm font-semibold tracking-tight text-text">
          {article.title}
        </h2>
        <p className="mt-1.5 line-clamp-2 text-sm text-text-secondary">{article.summary}</p>
      </div>
    </Link>
  );
}

export default function NewsPage() {
  const [articles, setArticles] = useState<NewsArticle[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (bypassCache = false) => {
    if (!bypassCache) {
      const cached = getCachedJSON<NewsArticle[]>(CACHE_KEY, CACHE_TTL_MS);
      if (cached) {
        setArticles(cached);
        setLoading(false);
        return;
      }
    }
    setLoading(true);
    setError(null);
    try {
      const data = await fetchNews();
      setCachedJSON(CACHE_KEY, data);
      setArticles(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load space news.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="mx-auto max-w-[1100px] px-4 py-8 lg:py-12">
      <PageHeader
        label="Latest"
        title="Space News"
        action={
          <PillButton aria-label="Refresh news" onClick={() => load(true)} disabled={loading}>
            <RotateCw size={16} aria-hidden="true" className={loading ? "animate-spin" : ""} />
          </PillButton>
        }
      />

      {error && !articles && <ErrorState message={error} onRetry={() => load(true)} />}

      {error && articles && (
        <div className="mb-5 flex items-center justify-between gap-3 rounded-2xl border-[0.5px] border-border bg-card px-4 py-3">
          <div className="flex items-center gap-2 text-sm text-text-secondary">
            <AlertTriangle size={16} className="shrink-0 text-accent" aria-hidden="true" />
            Couldn&apos;t refresh — showing the last loaded articles.
          </div>
          <PillButton variant="secondary" onClick={() => load(true)}>
            Retry
          </PillButton>
        </div>
      )}

      {loading && !articles && (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="aspect-[4/5] w-full" />
          ))}
        </div>
      )}

      {!loading && !error && articles && articles.length === 0 && (
        <EmptyState icon={Newspaper} message="No articles right now." />
      )}

      {articles && articles.length > 0 && (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {articles.map((a) => (
            <NewsCard key={a.id} article={a} />
          ))}
        </div>
      )}
    </div>
  );
}

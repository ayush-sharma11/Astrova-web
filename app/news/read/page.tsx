import Link from "next/link";
import { ArrowLeft, ExternalLink, ImageOff } from "lucide-react";
import { extractArticle } from "@/lib/articleReader";
import ArticleBody from "@/components/news/ArticleBody";

export default async function ReadArticlePage({
  searchParams,
}: {
  searchParams: Promise<{ url?: string }>;
}) {
  const { url } = await searchParams;

  const topBar = (
    <div className="mb-6 flex items-center justify-between gap-3">
      <Link
        href="/news"
        className="inline-flex items-center gap-1.5 text-sm text-text-secondary hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
      >
        <ArrowLeft size={16} aria-hidden="true" /> Space News
      </Link>
      {url && (
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-full border-[0.5px] border-border bg-elevated px-4 py-2 text-sm font-medium text-text-secondary transition-colors hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          View original <ExternalLink size={14} aria-hidden="true" />
        </a>
      )}
    </div>
  );

  if (!url) {
    return (
      <div className="mx-auto max-w-[700px] px-4 py-8 lg:py-12">
        {topBar}
        <div className="flex flex-col items-center gap-3 rounded-2xl border-[0.5px] border-border bg-card px-6 py-16 text-center">
          <ImageOff size={28} className="text-text-tertiary" aria-hidden="true" />
          <p className="text-text">No article link given.</p>
        </div>
      </div>
    );
  }

  const result = await extractArticle(url);

  if ("error" in result) {
    return (
      <div className="mx-auto max-w-[700px] px-4 py-8 lg:py-12">
        {topBar}
        <div className="flex flex-col items-center gap-3 rounded-2xl border-[0.5px] border-border bg-card px-6 py-16 text-center">
          <ImageOff size={28} className="text-text-tertiary" aria-hidden="true" />
          <p className="text-text">Couldn&apos;t open this article in Astrova.</p>
          <p className="max-w-sm text-sm text-text-secondary">{result.error}</p>
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-accent px-4 py-2 text-sm font-medium text-white hover:bg-accent/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            Read on the original site <ExternalLink size={14} aria-hidden="true" />
          </a>
        </div>
      </div>
    );
  }

  const { article } = result;

  return (
    <div className="mx-auto max-w-[700px] px-4 py-8 lg:py-12">
      {topBar}

      <p className="text-xs font-medium tracking-[0.2em] text-accent uppercase">
        {article.siteName}
      </p>
      <h1 className="mt-1 text-2xl font-semibold tracking-tight text-text lg:text-3xl">
        {article.title}
      </h1>
      {article.byline && <p className="mt-2 text-sm text-text-secondary">{article.byline}</p>}

      <ArticleBody html={article.content} />
    </div>
  );
}

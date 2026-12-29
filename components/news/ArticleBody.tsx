"use client";

import { useEffect, useRef } from "react";

export default function ArticleBody({ html }: { html: string }) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    function removeBrokenImage(img: HTMLImageElement) {
      (img.closest("figure") ?? img).remove();
    }

    const images = Array.from(container.querySelectorAll("img"));
    const cleanups: (() => void)[] = [];
    for (const img of images) {
      if (img.complete && img.naturalWidth === 0) {
        removeBrokenImage(img);
        continue;
      }
      const onError = () => removeBrokenImage(img);
      img.addEventListener("error", onError);
      cleanups.push(() => img.removeEventListener("error", onError));
    }
    return () => cleanups.forEach((fn) => fn());
  }, [html]);

  return <div ref={containerRef} className="article-content mt-8" dangerouslySetInnerHTML={{ __html: html }} />;
}

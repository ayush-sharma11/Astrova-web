"use client";

import { useEffect, useState } from "react";
import { Sparkles } from "lucide-react";
import { ISS_FACTS } from "@/lib/issFacts";

const ROTATE_MS = 8000;
const FADE_MS = 300;

export default function IssFunFact() {
  const [index, setIndex] = useState(0);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const interval = setInterval(() => {
      setVisible(false);
      setTimeout(() => {
        setIndex((i) => (i + 1) % ISS_FACTS.length);
        setVisible(true);
      }, FADE_MS);
    }, ROTATE_MS);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="rounded-2xl border-[0.5px] border-accent-border bg-accent-dim p-5">
      <div className="flex items-center gap-2 text-accent">
        <Sparkles size={16} aria-hidden="true" />
        <span className="text-xs font-medium tracking-wide uppercase">Fun Fact</span>
      </div>
      <p
        className="mt-2 text-sm text-text transition-opacity"
        style={{ opacity: visible ? 1 : 0, transitionDuration: `${FADE_MS}ms` }}
      >
        {ISS_FACTS[index]}
      </p>
    </div>
  );
}

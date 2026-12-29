"use client";

import { useState } from "react";
import Image from "next/image";
import type { Planet } from "@/types";

export default function PlanetThumb({ planet, size }: { planet: Planet; size: number }) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className="shrink-0 rounded-full"
        style={{ width: size, height: size, backgroundColor: planet.color }}
        aria-hidden="true"
      />
    );
  }

  return (
    <div
      className="relative shrink-0 overflow-hidden rounded-full bg-elevated"
      style={{ width: size, height: size }}
    >
      <Image
        src={`/planets/${planet.slug}.jpg`}
        alt={planet.name}
        fill
        sizes={`${size}px`}
        className="object-cover"
        onError={() => setFailed(true)}
      />
    </div>
  );
}

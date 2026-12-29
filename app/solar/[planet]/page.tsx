import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PlanetDetail from "@/components/solar/PlanetDetail";
import { PLANETS, getPlanet } from "@/lib/planets";
import { DWARF_PLANETS, getDwarfPlanet } from "@/lib/dwarfPlanets";

export function generateStaticParams() {
  return [...PLANETS, ...DWARF_PLANETS].map((p) => ({ planet: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ planet: string }>;
}): Promise<Metadata> {
  const { planet: slug } = await params;
  const planet = getPlanet(slug) ?? getDwarfPlanet(slug);
  return {
    description: planet?.description,
  };
}

export default async function Page({ params }: { params: Promise<{ planet: string }> }) {
  const { planet: slug } = await params;
  const planet = getPlanet(slug) ?? getDwarfPlanet(slug);
  if (!planet) notFound();
  return <PlanetDetail planet={planet} />;
}

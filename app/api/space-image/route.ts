import { NextResponse } from "next/server";

// Used as a fallback when NASA's APOD endpoint (api.nasa.gov) is down — this
// hits images-api.nasa.gov, a completely separate host with its own
// infrastructure and no API key requirement, so an outage on one doesn't
// take down the other.
const TERMS = [
  "galaxy", "nebula", "earth from space", "astronaut spacewalk",
  "supernova remnant", "aurora", "star cluster", "solar flare",
];

function hashString(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
}

interface NasaImageItem {
  data: { title: string; description?: string }[];
  links?: { href: string }[];
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const seed = searchParams.get("seed") ?? new Date().toISOString().slice(0, 10);
  const term = TERMS[hashString(seed) % TERMS.length];

  let res: Response;
  try {
    res = await fetch(
      `https://images-api.nasa.gov/search?q=${encodeURIComponent(term)}&media_type=image`,
      { next: { revalidate: 86400 } }
    );
  } catch {
    return NextResponse.json({ error: "Could not reach NASA's image library." }, { status: 502 });
  }

  if (!res.ok) {
    return NextResponse.json(
      { error: "NASA's image library is unavailable right now." },
      { status: res.status }
    );
  }

  const body = await res.json();
  const items: NasaImageItem[] = body.collection?.items ?? [];
  const candidates = items
    .map((item) => ({
      title: item.data[0].title,
      explanation: item.data[0].description || "A space image from NASA's Image and Video Library.",
      // The search API's link is always the small ~thumb variant; ~orig is
      // the one size guaranteed to exist for every asset.
      url: item.links?.[0]?.href?.replace(/~thumb\.jpg$/, "~orig.jpg"),
    }))
    .filter((c): c is { title: string; explanation: string; url: string } => Boolean(c.url));

  if (candidates.length === 0) {
    return NextResponse.json({ error: "No fallback images found." }, { status: 404 });
  }

  const chosen = candidates[hashString(seed + term) % candidates.length];

  return NextResponse.json({ ...chosen, date: seed });
}

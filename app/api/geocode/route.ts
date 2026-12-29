import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const lat = Number(searchParams.get("lat"));
  const lon = Number(searchParams.get("lon"));

  if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
    return NextResponse.json({ error: "lat and lon query params are required." }, { status: 400 });
  }

  // Round so nearby requests share a cache entry, keeping us well under
  // Nominatim's 1 req/sec usage policy.
  const roundedLat = lat.toFixed(1);
  const roundedLon = lon.toFixed(1);

  const url = new URL("https://nominatim.openstreetmap.org/reverse");
  url.searchParams.set("lat", roundedLat);
  url.searchParams.set("lon", roundedLon);
  url.searchParams.set("zoom", "5");
  url.searchParams.set("format", "jsonv2");

  let res: Response;
  try {
    res = await fetch(url, {
      headers: { "User-Agent": "AstrovaWeb/1.0" },
      next: { revalidate: 30 },
    });
  } catch {
    return NextResponse.json({ location: "Over the ocean" });
  }

  const body = await res.json().catch(() => null);

  if (!res.ok || !body || body.error || !body.address) {
    return NextResponse.json({ location: "Over the ocean" });
  }

  const { city, town, village, state, country } = body.address as Record<string, string>;
  const place = city ?? town ?? village;
  const parts = [place, state, country].filter(Boolean);

  return NextResponse.json({ location: parts.length ? parts.join(", ") : "Over the ocean" });
}

import { NextResponse } from "next/server";
import { NOTABLE_SATELLITES } from "@/lib/satellites";

export async function GET(request: Request) {
  const id = new URL(request.url).searchParams.get("id");
  if (!id || !NOTABLE_SATELLITES.some((s) => s.id === id)) {
    return NextResponse.json({ error: "Unknown satellite id." }, { status: 400 });
  }

  let res: Response;
  try {
    res = await fetch(`https://celestrak.org/NORAD/elements/gp.php?CATNR=${id}&FORMAT=TLE`, {
      headers: { "User-Agent": "AstrovaWeb/1.0" },
      next: { revalidate: 21600 },
    });
  } catch {
    return NextResponse.json({ error: "Could not reach the satellite tracking service." }, { status: 502 });
  }

  if (!res.ok) {
    return NextResponse.json({ error: "Satellite tracking service is unavailable right now." }, { status: res.status });
  }

  const text = (await res.text()).trim();
  const lines = text.split("\n").map((l) => l.trim());
  // Celestrak's TLE format returns [name, line1, line2]; line1/line2 always start with "1 "/"2 ".
  const line1 = lines.find((l) => l.startsWith("1 "));
  const line2 = lines.find((l) => l.startsWith("2 "));
  if (!line1 || !line2) {
    return NextResponse.json({ error: "No orbital data available for this satellite." }, { status: 502 });
  }

  return NextResponse.json({ line1, line2 });
}

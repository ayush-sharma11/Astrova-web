import { NextResponse } from "next/server";
import { getNasaApiKey } from "@/lib/env";
import { isValidApodDate, todayUTC } from "@/lib/dates";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const dateParam = searchParams.get("date");
  const date = dateParam && isValidApodDate(dateParam) ? dateParam : todayUTC();
  const isToday = date === todayUTC();

  const url = new URL("https://api.nasa.gov/planetary/apod");
  url.searchParams.set("api_key", getNasaApiKey());
  url.searchParams.set("date", date);

  let res: Response;
  try {
    res = await fetch(url, {
      next: { revalidate: isToday ? 3600 : 86400 },
    });
  } catch {
    return NextResponse.json(
      { error: "Could not reach NASA's APOD service. Check your connection and retry." },
      { status: 502 }
    );
  }

  const body = await res.json().catch(() => null);

  if (res.status === 429) {
    return NextResponse.json(
      { error: "NASA's API is rate limited right now. Try again in a few minutes." },
      { status: 429 }
    );
  }

  if (!res.ok || !body || body.error || body.code) {
    const message =
      body?.error?.message ?? body?.msg ?? `No image available for ${date}.`;
    return NextResponse.json({ error: message }, { status: res.ok ? 404 : res.status });
  }

  return NextResponse.json(body);
}

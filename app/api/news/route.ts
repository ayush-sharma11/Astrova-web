import { NextResponse } from "next/server";

export async function GET() {
  let res: Response;
  try {
    res = await fetch(
      "https://api.spaceflightnewsapi.net/v4/articles?limit=20&ordering=-published_at",
      { next: { revalidate: 900 } }
    );
  } catch {
    return NextResponse.json(
      { error: "Could not reach the space news service." },
      { status: 502 }
    );
  }

  if (!res.ok) {
    return NextResponse.json(
      { error: "Space news service is unavailable right now." },
      { status: res.status }
    );
  }

  const body = await res.json();
  return NextResponse.json(body.results ?? []);
}

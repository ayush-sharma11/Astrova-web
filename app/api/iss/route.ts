import { NextResponse } from "next/server";

const ISS_URL = "https://api.wheretheiss.at/v1/satellites/25544";

export async function GET() {
  let res: Response;
  try {
    res = await fetch(ISS_URL, {
      next: { revalidate: 0 },
    });
  } catch {
    return NextResponse.json(
      { error: "Could not reach the ISS tracking service." },
      { status: 502 }
    );
  }

  if (!res.ok) {
    return NextResponse.json(
      { error: "ISS tracking service is unavailable right now." },
      { status: res.status }
    );
  }

  const body = await res.json();
  return NextResponse.json(body, { headers: { "Cache-Control": "no-store" } });
}

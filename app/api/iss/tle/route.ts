import { NextResponse } from "next/server";

const TLE_URL = "https://api.wheretheiss.at/v1/satellites/25544/tles";

export async function GET() {
  let res: Response;
  try {
    res = await fetch(TLE_URL, { next: { revalidate: 3600 } });
  } catch {
    return NextResponse.json({ error: "Could not reach the ISS tracking service." }, { status: 502 });
  }

  if (!res.ok) {
    return NextResponse.json(
      { error: "ISS tracking service is unavailable right now." },
      { status: res.status }
    );
  }

  const body = await res.json();
  if (!body.line1 || !body.line2) {
    return NextResponse.json({ error: "No orbital data available right now." }, { status: 502 });
  }

  return NextResponse.json({ line1: body.line1, line2: body.line2 });
}
